import { useState } from "react";
import confetti from "canvas-confetti";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Bell, MapPin, Target, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { analytics } from "@/lib/analytics";

interface SetAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  productName?: string;
  currentPrice?: number;
  selectedLocation?: string;
}

interface CreateAlertRequest {
  productName: string;
  city: string;
  targetPriceGHS: number;
  notificationType: string;
  phoneNumber?: string;
  enableSMS: boolean;
  enablePush: boolean;
}

export function SetAlertModal({ 
  isOpen, 
  onClose, 
  productName = "", 
  currentPrice = 0,
  selectedLocation = "Accra"
}: SetAlertModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    productName: productName,
    city: selectedLocation,
    targetPriceGHS: currentPrice > 0 ? Math.max(0.5, currentPrice - 1) : 5.00,
    notificationType: "both", // sms, push, both
    phoneNumber: "",
    enableSMS: true,
    enablePush: true,
  });

  const createAlertMutation = useMutation({
    mutationFn: async (data: CreateAlertRequest) => {
      return apiRequest('/api/price-alerts', 'POST', {
        productSlug: data.productName.toLowerCase().replace(/\s+/g, '-'),
        productName: data.productName,
        city: data.city,
        targetPriceMinor: Math.round(data.targetPriceGHS * 100), // Convert to minor units
        alertType: data.notificationType,
        phoneNumber: data.phoneNumber || undefined,
        enableSMS: data.enableSMS,
        enablePush: data.enablePush,
      });
    },
    onSuccess: (data) => {
      // Fire confetti on first alert creation
      const existingAlerts = queryClient.getQueryData(['/api/price-alerts']) as any[] | undefined;
      const isFirstAlert = !existingAlerts || existingAlerts.length === 0;
      
      if (isFirstAlert) {
        // Confetti animation for first alert
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#FFD700', '#FF6B35', '#4ECDC4', '#45B7D1']
        });
        
        // Additional burst for celebration
        setTimeout(() => {
          confetti({
            particleCount: 50,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ['#FFD700', '#FF6B35']
          });
        }, 250);
        
        setTimeout(() => {
          confetti({
            particleCount: 50,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ['#4ECDC4', '#45B7D1']
          });
        }, 400);
      }
      
      // Track analytics
      analytics.track('price_alert_created', {
        productName: formData.productName,
        city: formData.city,
        targetPrice: formData.targetPriceGHS,
        alertType: formData.notificationType,
        isFirstAlert,
        currentPrice: currentPrice
      });
      
      // Success toast
      toast({
        title: isFirstAlert ? "🎉 First Alert Created!" : "Alert Created",
        description: `You'll be notified when ${formData.productName} drops to GH₵${formData.targetPriceGHS.toFixed(2)} in ${formData.city}`,
      });
      
      // Invalidate cache to refresh alerts
      queryClient.invalidateQueries({ queryKey: ['/api/price-alerts'] });
      
      // Close modal and reset form
      onClose();
      setFormData({
        productName: "",
        city: "Accra",
        targetPriceGHS: 5.00,
        notificationType: "both",
        phoneNumber: "",
        enableSMS: true,
        enablePush: true,
      });
    },
    onError: (error) => {
      console.error('Failed to create alert:', error);
      toast({
        title: "Failed to Create Alert",
        description: error instanceof Error ? error.message : "Could not create price alert. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.productName.trim()) {
      toast({
        title: "Product Required",
        description: "Please enter a product name",
        variant: "destructive",
      });
      return;
    }
    
    if (formData.targetPriceGHS <= 0) {
      toast({
        title: "Invalid Price",
        description: "Target price must be greater than 0",
        variant: "destructive",
      });
      return;
    }
    
    if (formData.enableSMS && !formData.phoneNumber.trim()) {
      toast({
        title: "Phone Number Required",
        description: "Please enter a phone number for SMS alerts",
        variant: "destructive",
      });
      return;
    }
    
    createAlertMutation.mutate(formData);
  };

  const locations = ["Accra", "Kumasi", "Tamale", "Cape Coast", "Ho", "Takoradi"];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]" data-testid="set-alert-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-ghana-gold" />
            Set Price Alert
          </DialogTitle>
          <DialogDescription>
            Get notified when prices drop below your target
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Product Name */}
          <div className="space-y-2">
            <Label htmlFor="product" className="flex items-center gap-2">
              <Target className="w-4 h-4" />
              Product
            </Label>
            <Input
              id="product"
              type="text"
              placeholder="e.g., Gari, Rice, Tomatoes"
              value={formData.productName}
              onChange={(e) => setFormData(prev => ({ ...prev, productName: e.target.value }))}
              className="w-full"
              data-testid="product-input"
            />
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Location
            </Label>
            <Select 
              value={formData.city} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, city: value }))}
            >
              <SelectTrigger data-testid="location-select">
                <SelectValue placeholder="Select city" />
              </SelectTrigger>
              <SelectContent>
                {locations.map((location) => (
                  <SelectItem key={location} value={location}>
                    {location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Target Price */}
          <div className="space-y-2">
            <Label htmlFor="price" className="flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Target Price (GH₵)
            </Label>
            <Input
              id="price"
              type="number"
              step="0.50"
              min="0.50"
              placeholder="5.00"
              value={formData.targetPriceGHS}
              onChange={(e) => setFormData(prev => ({ ...prev, targetPriceGHS: parseFloat(e.target.value) || 0 }))}
              className="w-full"
              data-testid="target-price-input"
            />
            {currentPrice > 0 && (
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Current price: GH₵{currentPrice.toFixed(2)}
              </p>
            )}
          </div>

          {/* Notification Preferences */}
          <div className="space-y-4">
            <Label className="text-base font-medium">Notification Preferences</Label>
            
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">SMS Alerts</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Get instant SMS when price drops
                </div>
              </div>
              <Switch
                checked={formData.enableSMS}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, enableSMS: checked }))}
                data-testid="sms-toggle"
              />
            </div>

            {formData.enableSMS && (
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+233 XX XXX XXXX"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, phoneNumber: e.target.value }))}
                  className="w-full"
                  data-testid="phone-input"
                />
              </div>
            )}

            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Push Notifications</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  In-app notifications
                </div>
              </div>
              <Switch
                checked={formData.enablePush}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, enablePush: checked }))}
                data-testid="push-toggle"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              data-testid="cancel-button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createAlertMutation.isPending}
              className="flex-1 bg-ghana-gold hover:bg-ghana-gold/90"
              data-testid="create-alert-button"
            >
              {createAlertMutation.isPending ? "Creating..." : "Create Alert"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}