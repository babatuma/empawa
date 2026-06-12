import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { 
  MapPin, 
  Package, 
  Phone, 
  DollarSign,
  Clock,
  Truck,
  ArrowRight
} from "lucide-react";

interface DeliveryRequestForm {
  pickupAddress: string;
  pickupDigitalAddress: string;
  pickupContact: string;
  deliveryAddress: string;
  deliveryDigitalAddress: string;
  deliveryContact: string;
  packageDescription: string;
  packageValue: string;
}

const ACCRA_LOCATIONS = [
  { name: 'Circle', lat: 5.570, lng: -0.197 },
  { name: 'Osu', lat: 5.556, lng: -0.180 },
  { name: 'Spintex', lat: 5.605, lng: -0.125 },
  { name: 'East Legon', lat: 5.614, lng: -0.151 },
  { name: 'Adabraka', lat: 5.572, lng: -0.205 },
  { name: 'Tema', lat: 5.670, lng: -0.017 },
];

export default function RequestDelivery() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  
  const [formData, setFormData] = useState<DeliveryRequestForm>({
    pickupAddress: '',
    pickupDigitalAddress: '',
    pickupContact: user?.phone || '',
    deliveryAddress: '',
    deliveryDigitalAddress: '',
    deliveryContact: '',
    packageDescription: '',
    packageValue: ''
  });

  const [estimatedFee, setEstimatedFee] = useState<number | null>(null);

  const requestDeliveryMutation = useMutation({
    mutationFn: (data: any) => 
      apiRequest('/api/deliveries', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: (delivery) => {
      toast({
        title: "Delivery Requested! 🚚",
        description: `Your delivery request ${delivery.requestCode} has been submitted. Looking for nearby couriers...`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/deliveries'] });
      navigate('/deliveries');
    },
    onError: (error: any) => {
      toast({
        title: "Request Failed",
        description: error.message || "Failed to create delivery request. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Get random locations for demo (in real app, would use GPS/address geocoding)
    const pickupLocation = ACCRA_LOCATIONS[Math.floor(Math.random() * ACCRA_LOCATIONS.length)];
    const deliveryLocation = ACCRA_LOCATIONS[Math.floor(Math.random() * ACCRA_LOCATIONS.length)];

    // Validate Ghana digital addresses
    const digitalAddressRegex = /^[A-Z]{2}-[0-9]{3}-[0-9]{4}$/;
    
    if (!digitalAddressRegex.test(formData.pickupDigitalAddress)) {
      toast({
        title: "Invalid Pickup Address",
        description: "Please enter a valid Ghana digital address format (e.g., GA-123-4567)",
        variant: "destructive",
      });
      return;
    }
    
    if (!digitalAddressRegex.test(formData.deliveryDigitalAddress)) {
      toast({
        title: "Invalid Delivery Address", 
        description: "Please enter a valid Ghana digital address format (e.g., GA-987-6543)",
        variant: "destructive",
      });
      return;
    }

    const requestData = {
      customerId: user?.id,
      pickupAddress: formData.pickupAddress,
      pickupDigitalAddress: formData.pickupDigitalAddress,
      pickupLocation: { lat: pickupLocation.lat, lng: pickupLocation.lng },
      pickupContact: formData.pickupContact,
      deliveryAddress: formData.deliveryAddress,
      deliveryDigitalAddress: formData.deliveryDigitalAddress,
      deliveryLocation: { lat: deliveryLocation.lat, lng: deliveryLocation.lng },
      deliveryContact: formData.deliveryContact,
      packageDescription: formData.packageDescription,
      packageValue: parseFloat(formData.packageValue) || 0,
    };

    requestDeliveryMutation.mutate(requestData);
  };

  const estimateDeliveryFee = () => {
    // Simple estimation for demo (real app would calculate actual distance)
    const baseDistance = Math.random() * 15 + 2; // 2-17km
    const baseFee = 5.0;
    const perKmRate = 2.0;
    const packageValue = parseFloat(formData.packageValue) || 0;
    const insuranceFee = packageValue > 100 ? packageValue * 0.01 : 0;
    
    const estimated = Math.round((baseFee + (baseDistance * perKmRate) + insuranceFee) * 100) / 100;
    setEstimatedFee(estimated);
  };

  return (
    <div className="container mx-auto px-4 py-8 pb-32 max-w-2xl">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          Request Delivery 📦
        </h1>
        <p className="text-gray-600 dark:text-gray-300 text-lg">
          Send packages anywhere in Accra with community couriers
        </p>
      </div>

      {/* How It Works */}
      <Card className="mb-8 bg-blue-50 dark:bg-blue-900/20 border-blue-200">
        <CardHeader>
          <CardTitle className="text-lg">How Community Delivery Works</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2 text-blue-600">
              <div className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-bold">1</div>
              <span>Request</span>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-400" />
            <div className="flex items-center gap-2 text-green-600">
              <div className="w-6 h-6 rounded-full bg-green-600 text-white text-xs flex items-center justify-center font-bold">2</div>
              <span>Match Courier</span>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-400" />
            <div className="flex items-center gap-2 text-purple-600">
              <div className="w-6 h-6 rounded-full bg-purple-600 text-white text-xs flex items-center justify-center font-bold">3</div>
              <span>Track & Deliver</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Delivery Request Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Delivery Details
          </CardTitle>
          <CardDescription>
            Fill in pickup and delivery information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Pickup Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-green-600" />
                Pickup Details
              </h3>
              
              <div>
                <Label htmlFor="pickupDigitalAddress">Ghana Digital Address (GhanaPostGPS) *</Label>
                <Input
                  id="pickupDigitalAddress"
                  value={formData.pickupDigitalAddress}
                  onChange={(e) => setFormData(prev => ({ ...prev, pickupDigitalAddress: e.target.value.toUpperCase() }))}
                  placeholder="GA-123-4567 or AK-345-6789"
                  required
                  pattern="[A-Z]{2}-[0-9]{3}-[0-9]{4}"
                  data-testid="input-pickup-digital-address"
                  className="font-mono"
                />
                <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  Find your digital address at ghanapostgps.com
                </p>
              </div>

              <div>
                <Label htmlFor="pickupAddress">Additional Pickup Details</Label>
                <Textarea
                  id="pickupAddress"
                  value={formData.pickupAddress}
                  onChange={(e) => setFormData(prev => ({ ...prev, pickupAddress: e.target.value }))}
                  placeholder="e.g., Shop 5, Circle Mall, near GT Bank (additional landmarks)"
                  rows={2}
                  data-testid="input-pickup-address"
                />
              </div>

              <div>
                <Label htmlFor="pickupContact">Pickup Contact Number *</Label>
                <Input
                  id="pickupContact"
                  value={formData.pickupContact}
                  onChange={(e) => setFormData(prev => ({ ...prev, pickupContact: e.target.value }))}
                  placeholder="+233 50 123 4567"
                  required
                  data-testid="input-pickup-contact"
                />
              </div>
            </div>

            {/* Delivery Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-600" />
                Delivery Details
              </h3>
              
              <div>
                <Label htmlFor="deliveryDigitalAddress">Ghana Digital Address (GhanaPostGPS) *</Label>
                <Input
                  id="deliveryDigitalAddress"
                  value={formData.deliveryDigitalAddress}
                  onChange={(e) => setFormData(prev => ({ ...prev, deliveryDigitalAddress: e.target.value.toUpperCase() }))}
                  placeholder="GA-987-6543 or AK-654-3210"
                  required
                  pattern="[A-Z]{2}-[0-9]{3}-[0-9]{4}"
                  data-testid="input-delivery-digital-address"
                  className="font-mono"
                />
                <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  Find your digital address at ghanapostgps.com
                </p>
              </div>

              <div>
                <Label htmlFor="deliveryAddress">Additional Delivery Details</Label>
                <Textarea
                  id="deliveryAddress"
                  value={formData.deliveryAddress}
                  onChange={(e) => setFormData(prev => ({ ...prev, deliveryAddress: e.target.value }))}
                  placeholder="e.g., House No. 25, opposite Danquah Circle (additional landmarks)"
                  rows={2}
                  data-testid="input-delivery-address"
                />
              </div>

              <div>
                <Label htmlFor="deliveryContact">Delivery Contact Number *</Label>
                <Input
                  id="deliveryContact"
                  value={formData.deliveryContact}
                  onChange={(e) => setFormData(prev => ({ ...prev, deliveryContact: e.target.value }))}
                  placeholder="+233 24 567 8901"
                  required
                  data-testid="input-delivery-contact"
                />
              </div>
            </div>

            {/* Package Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Package className="w-4 h-4 text-blue-600" />
                Package Details
              </h3>
              
              <div>
                <Label htmlFor="packageDescription">Package Description *</Label>
                <Textarea
                  id="packageDescription"
                  value={formData.packageDescription}
                  onChange={(e) => setFormData(prev => ({ ...prev, packageDescription: e.target.value }))}
                  placeholder="e.g., Bag of rice (10kg), Electronics (laptop), Documents, Clothing"
                  required
                  rows={2}
                  data-testid="input-package-description"
                />
              </div>

              <div>
                <Label htmlFor="packageValue">Estimated Package Value (GHS)</Label>
                <Input
                  id="packageValue"
                  type="number"
                  value={formData.packageValue}
                  onChange={(e) => setFormData(prev => ({ ...prev, packageValue: e.target.value }))}
                  placeholder="50"
                  min="0"
                  step="0.01"
                  data-testid="input-package-value"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Used for insurance calculation (packages over GHS 100 get 1% insurance fee)
                </p>
              </div>

              {/* Fee Estimation */}
              <div className="flex gap-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={estimateDeliveryFee}
                  className="flex-1"
                  data-testid="button-estimate-fee"
                >
                  <DollarSign className="w-4 h-4 mr-2" />
                  Estimate Fee
                </Button>
                {estimatedFee && (
                  <div className="flex-1 flex items-center justify-center bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200">
                    <span className="font-bold text-green-700 dark:text-green-400">
                      GHS {estimatedFee.toFixed(2)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={requestDeliveryMutation.isPending}
              className="w-full bg-blue-600 hover:bg-blue-700"
              data-testid="button-request-delivery"
            >
              {requestDeliveryMutation.isPending ? (
                <>
                  <Clock className="w-4 h-4 mr-2 animate-spin" />
                  Finding Courier...
                </>
              ) : (
                <>
                  <Truck className="w-4 h-4 mr-2" />
                  Request Delivery
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Benefits Section */}
      <div className="grid md:grid-cols-2 gap-4 mt-8">
        <Card className="bg-green-50 dark:bg-green-900/20 border-green-200">
          <CardContent className="p-6 text-center">
            <Clock className="w-8 h-8 text-green-600 mx-auto mb-3" />
            <h3 className="font-bold text-gray-900 dark:text-white">Quick Delivery</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">Usually within 2-4 hours</p>
          </CardContent>
        </Card>
        
        <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200">
          <CardContent className="p-6 text-center">
            <MapPin className="w-8 h-8 text-blue-600 mx-auto mb-3" />
            <h3 className="font-bold text-gray-900 dark:text-white">Real-time Tracking</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">Follow your package live</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}