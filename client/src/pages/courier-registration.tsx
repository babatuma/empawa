import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/hooks/use-auth";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { validateGhanaDigitalAddress, formatGhanaAddressDisplay } from "@/lib/ghana-address";
import { 
  Truck, 
  Bike, 
  Car, 
  MapPin, 
  Phone, 
  IdCard, 
  Star,
  CheckCircle,
  Clock,
  DollarSign,
  Users
} from "lucide-react";

interface CourierRegistrationForm {
  fullName: string;
  phone: string;
  baseAddress: string;
  digitalAddress: string;
  vehicleType: string;
  vehicleDetails: string;
  termsAccepted: boolean;
}

export default function CourierRegistration() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  
  const [formData, setFormData] = useState<CourierRegistrationForm>({
    fullName: user?.name || '',
    phone: user?.phone || '',
    baseAddress: '',
    digitalAddress: '',
    vehicleType: '',
    vehicleDetails: '',
    termsAccepted: false
  });

  // Check if user is already a courier
  const { data: existingCourier, isLoading: checkingCourier } = useQuery({
    queryKey: ['/api/courier/profile'],
    enabled: !!user,
  });

  const registerMutation = useMutation({
    mutationFn: (data: Omit<CourierRegistrationForm, 'termsAccepted'>) => 
      apiRequest('/api/courier/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      toast({
        title: "Registration Successful! 🎉",
        description: "Welcome to the Empawa Courier network. Your application is under review.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/courier'] });
      navigate('/deliveries');
    },
    onError: (error: any) => {
      toast({
        title: "Registration Failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.termsAccepted) {
      toast({
        title: "Terms Required",
        description: "Please accept the terms and conditions to continue.",
        variant: "destructive",
      });
      return;
    }

    // Validate digital address
    if (formData.digitalAddress && !validateGhanaDigitalAddress(formData.digitalAddress)) {
      toast({
        title: "Invalid Digital Address",
        description: "Please enter a valid Ghana digital address format (e.g., GA-123-4567)",
        variant: "destructive",
      });
      return;
    }

    const { termsAccepted, ...registrationData } = formData;
    registerMutation.mutate(registrationData);
  };

  const vehicleOptions = [
    { value: 'motorbike', label: '🏍️ Motorbike', icon: Bike, desc: 'Fast delivery, perfect for small packages' },
    { value: 'bicycle', label: '🚲 Bicycle', icon: Bike, desc: 'Eco-friendly, great for short distances' },
    { value: 'car', label: '🚗 Car', icon: Car, desc: 'Secure transport for valuable items' },
    { value: 'tricycle', label: '🛺 Tricycle', icon: Truck, desc: 'Good capacity for medium loads' },
  ];

  if (checkingCourier) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="text-center">
          <div className="text-4xl mb-4">🚚</div>
          <div className="text-lg">Checking your courier status...</div>
        </div>
      </div>
    );
  }

  if (existingCourier) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardHeader className="text-center">
            <div className="text-4xl mb-4">✅</div>
            <CardTitle className="text-xl">You're Already a Courier!</CardTitle>
            <CardDescription>
              You're registered as an Empawa courier. Check your deliveries and earnings.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/deliveries')} className="w-full">
              View My Deliveries
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 pb-32 max-w-2xl">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          Join Empawa Couriers 🚚
        </h1>
        <p className="text-gray-600 dark:text-gray-300 text-lg">
          Earn money delivering packages in your community
        </p>
      </div>

      {/* Benefits Section */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <Card className="bg-green-50 dark:bg-green-900/20 border-green-200">
          <CardContent className="p-6 text-center">
            <DollarSign className="w-8 h-8 text-green-600 mx-auto mb-3" />
            <h3 className="font-bold text-gray-900 dark:text-white">Earn Daily</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">GHS 50-200 per day</p>
          </CardContent>
        </Card>
        
        <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200">
          <CardContent className="p-6 text-center">
            <Clock className="w-8 h-8 text-blue-600 mx-auto mb-3" />
            <h3 className="font-bold text-gray-900 dark:text-white">Flexible Hours</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">Work when you want</p>
          </CardContent>
        </Card>
        
        <Card className="bg-purple-50 dark:bg-purple-900/20 border-purple-200">
          <CardContent className="p-6 text-center">
            <Users className="w-8 h-8 text-purple-600 mx-auto mb-3" />
            <h3 className="font-bold text-gray-900 dark:text-white">Local Community</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">Help your neighbors</p>
          </CardContent>
        </Card>
      </div>

      {/* Registration Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IdCard className="w-5 h-5" />
            Registration Details
          </CardTitle>
          <CardDescription>
            Fill in your information to start delivering with Empawa
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Information */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                  placeholder="Enter your full name"
                  required
                  data-testid="input-courier-name"
                />
              </div>

              <div>
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="e.g., +233 50 123 4567"
                  required
                  data-testid="input-courier-phone"
                />
              </div>

              <div>
                <Label htmlFor="digitalAddress">Your Ghana Digital Address</Label>
                <Input
                  id="digitalAddress"
                  value={formData.digitalAddress}
                  onChange={(e) => setFormData(prev => ({ ...prev, digitalAddress: e.target.value.toUpperCase() }))}
                  placeholder="GA-123-4567 (your base location)"
                  pattern="[A-Z]{2}-[0-9]{3}-[0-9]{4}"
                  className="font-mono"
                  data-testid="input-courier-digital-address"
                />
                <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  This helps us match you with nearby deliveries. Find yours at ghanapostgps.com
                </p>
              </div>

              <div>
                <Label htmlFor="baseAddress">Base Address Details</Label>
                <Textarea
                  id="baseAddress"
                  value={formData.baseAddress}
                  onChange={(e) => setFormData(prev => ({ ...prev, baseAddress: e.target.value }))}
                  placeholder="e.g., Near Circle VIP Station, behind GT Bank (additional landmarks)"
                  rows={2}
                  data-testid="input-courier-base-address"
                />
              </div>
            </div>

            {/* Vehicle Information */}
            <div className="space-y-4">
              <Label>Vehicle Type *</Label>
              <div className="grid grid-cols-1 gap-3">
                {vehicleOptions.map((option) => (
                  <div 
                    key={option.value}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      formData.vehicleType === option.value
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setFormData(prev => ({ ...prev, vehicleType: option.value }))}
                    data-testid={`vehicle-${option.value}`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">{option.label}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">{option.desc}</div>
                      </div>
                      {formData.vehicleType === option.value && (
                        <CheckCircle className="w-5 h-5 text-blue-500" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="vehicleDetails">Vehicle Details</Label>
              <Textarea
                id="vehicleDetails"
                value={formData.vehicleDetails}
                onChange={(e) => setFormData(prev => ({ ...prev, vehicleDetails: e.target.value }))}
                placeholder="e.g., Honda Wave 125cc, Black, Plate: GR 1234 X"
                rows={3}
                data-testid="input-vehicle-details"
              />
              <p className="text-sm text-gray-500 mt-1">
                Include make, model, color, and license plate if applicable
              </p>
            </div>

            {/* Terms and Conditions */}
            <div className="flex items-start space-x-3">
              <Checkbox
                id="terms"
                checked={formData.termsAccepted}
                onCheckedChange={(checked) => 
                  setFormData(prev => ({ ...prev, termsAccepted: !!checked }))
                }
                data-testid="checkbox-terms"
              />
              <div className="text-sm">
                <Label htmlFor="terms" className="cursor-pointer">
                  I agree to the Empawa Courier Terms & Conditions *
                </Label>
                <p className="text-gray-500 mt-1">
                  Including 15% commission on successful deliveries and community guidelines
                </p>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={registerMutation.isPending}
              className="w-full bg-blue-600 hover:bg-blue-700"
              data-testid="button-register-courier"
            >
              {registerMutation.isPending ? 'Registering...' : 'Register as Courier'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Next Steps Info */}
      <Card className="mt-6">
        <CardContent className="p-6">
          <h3 className="font-bold text-gray-900 dark:text-white mb-3">What happens next?</h3>
          <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>Your application will be reviewed (usually within 24 hours)</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-500" />
              <span>You'll receive SMS confirmation once approved</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-500" />
              <span>Start accepting delivery requests and earn money!</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}