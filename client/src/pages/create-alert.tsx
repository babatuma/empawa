import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

export default function CreateAlert() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    product: '',
    targetPrice: '',
    city: 'Accra'
  });

  const cities = ['Accra', 'Kumasi', 'Tamale', 'Cape Coast', 'Takoradi'];
  const popularProducts = ['Gari', 'Rice (Local)', 'Tomato', 'Onion', 'Plantain', 'Yam'];

  const createAlertMutation = useMutation({
    mutationFn: (alertData: any) => 
      apiRequest('/api/price-alerts', 'POST', alertData),
    onSuccess: () => {
      toast({
        title: "Alert Created!",
        description: "We'll notify you when the price drops to your target.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/price-alerts'] });
      navigate('/me/alerts');
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create alert. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.product || !formData.targetPrice) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }

    const targetPrice = parseFloat(formData.targetPrice);
    if (isNaN(targetPrice) || targetPrice <= 0) {
      toast({
        title: "Invalid Price",
        description: "Please enter a valid price.",
        variant: "destructive",
      });
      return;
    }

    createAlertMutation.mutate({
      product: formData.product,
      targetPrice,
      city: formData.city
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Header */}
        <div className="bg-white dark:bg-gray-900 border-b p-4">
          <div className="flex items-center space-x-3">
            <Link href="/me/alerts">
              <Button variant="ghost" size="sm" className="p-2">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold">Create Price Alert</h1>
              <p className="text-sm text-muted-foreground">Get notified when prices drop</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="p-4">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center text-lg">
                <Bell className="w-5 h-5 mr-2 text-orange-500" />
                Alert Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Product Selection */}
                <div className="space-y-2">
                  <Label htmlFor="product">What product?</Label>
                  <Input
                    id="product"
                    value={formData.product}
                    onChange={(e) => setFormData(prev => ({ ...prev, product: e.target.value }))}
                    placeholder="e.g., Gari, Rice, Tomato"
                    className="text-base"
                  />
                  <div className="flex flex-wrap gap-2 mt-2">
                    {popularProducts.map((product) => (
                      <Button
                        key={product}
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-xs"
                        onClick={() => setFormData(prev => ({ ...prev, product }))}
                      >
                        {product}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Target Price */}
                <div className="space-y-2">
                  <Label htmlFor="targetPrice">Alert me when price drops to:</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                      GH₵
                    </span>
                    <Input
                      id="targetPrice"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.targetPrice}
                      onChange={(e) => setFormData(prev => ({ ...prev, targetPrice: e.target.value }))}
                      placeholder="0.00"
                      className="pl-12 text-base"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Enter the maximum price you're willing to pay per kg
                  </p>
                </div>

                {/* City Selection */}
                <div className="space-y-2">
                  <Label htmlFor="city">In which city?</Label>
                  <select
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-md text-base bg-white dark:bg-gray-800"
                  >
                    {cities.map((city) => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>

                {/* Preview */}
                {formData.product && formData.targetPrice && (
                  <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg mt-4">
                    <h4 className="font-medium text-sm mb-1">Alert Preview:</h4>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      Notify me when <strong>{formData.product}</strong> costs{' '}
                      <strong>{formatCurrency(parseFloat(formData.targetPrice) || 0)}</strong> or less in{' '}
                      <strong>{formData.city}</strong>
                    </p>
                  </div>
                )}

                {/* Submit Button */}
                <Button 
                  type="submit" 
                  className="w-full bg-green-500 hover:bg-green-600 text-base py-6"
                  disabled={createAlertMutation.isPending}
                >
                  {createAlertMutation.isPending ? 'Creating Alert...' : 'Create Alert'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}