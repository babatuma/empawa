import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Bell, Plus, Trash2, Search } from "lucide-react";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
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
}

const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

export default function BuyerAlertsSimple() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  
  // Demo alerts for MVP
  const demoAlerts: PriceAlert[] = [
    {
      id: 1,
      product: "Gari",
      targetPrice: 5.50,
      currentPrice: 6.45,
      city: "Accra",
      isActive: true,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 2,
      product: "Rice (Local)",
      targetPrice: 8.00,
      currentPrice: 7.25,
      city: "Kumasi", 
      isActive: true,
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    }
  ];

  const { data: alerts = demoAlerts } = useQuery<PriceAlert[]>({
    queryKey: ['/api/price-alerts'],
    queryFn: () => Promise.resolve(demoAlerts),
  });

  const toggleAlertMutation = useMutation({
    mutationFn: async ({ alertId, isActive }: { alertId: number; isActive: boolean }) => {
      return apiRequest(`/api/price-alerts/${alertId}/toggle`, 'PATCH', { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/price-alerts'] });
      toast({
        title: "Updated",
        description: "Alert status changed",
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
        title: "Deleted",
        description: "Alert removed",
      });
    },
  });

  const handleToggleAlert = (alertId: number, isActive: boolean) => {
    toggleAlertMutation.mutate({ alertId, isActive });
  };

  const handleDeleteAlert = (alertId: number) => {
    deleteAlertMutation.mutate(alertId);
  };

  const isTriggered = (alert: PriceAlert) => alert.currentPrice <= alert.targetPrice;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Clean Header - Like Uber */}
        <div className="bg-white dark:bg-gray-900 border-b p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link href="/">
                <Button variant="ghost" size="sm" className="p-2">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold">My Alerts</h1>
                <p className="text-sm text-muted-foreground">{alerts.filter(a => a.isActive).length} active</p>
              </div>
            </div>
            <Link href="/alerts/create">
              <Button size="sm" className="bg-green-500 hover:bg-green-600">
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </Link>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {alerts.length === 0 ? (
            <div className="text-center py-12">
              <Bell className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No Price Alerts</h3>
              <p className="text-muted-foreground mb-4">
                Set alerts to get notified when prices drop.
              </p>
              <Link href="/">
                <Button className="bg-green-500 hover:bg-green-600">
                  Create Your First Alert
                </Button>
              </Link>
            </div>
          ) : (
            alerts.map((alert) => (
              <Card key={alert.id} className={`border-2 ${
                isTriggered(alert) ? 'border-red-200 bg-red-50 dark:bg-red-900/20' : 'border-gray-200'
              }`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="font-semibold text-lg">{alert.product}</h3>
                        {isTriggered(alert) && (
                          <Badge variant="destructive" className="text-xs">
                            Price Drop!
                          </Badge>
                        )}
                      </div>
                      
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Target:</span>
                          <span className="font-medium text-green-600">{formatCurrency(alert.targetPrice)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Current:</span>
                          <span className={`font-medium ${
                            isTriggered(alert) ? 'text-red-600' : 'text-gray-900 dark:text-gray-100'
                          }`}>
                            {formatCurrency(alert.currentPrice)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Location:</span>
                          <span className="font-medium">{alert.city}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end space-y-2">
                      <Switch
                        checked={alert.isActive}
                        onCheckedChange={(checked) => handleToggleAlert(alert.id, checked)}
                        size="sm"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteAlert(alert.id)}
                        className="text-red-500 hover:text-red-700 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {isTriggered(alert) && (
                    <div className="mt-3 pt-3 border-t">
                      <Link href={`/?q=${encodeURIComponent(alert.product)}`}>
                        <Button size="sm" className="w-full bg-red-500 hover:bg-red-600">
                          <Search className="w-4 h-4 mr-1" />
                          Find Sellers Now
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}