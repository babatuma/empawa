import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  Truck, 
  MapPin, 
  Clock, 
  Phone, 
  Package, 
  DollarSign, 
  Star, 
  Car,
  Bike,
  User,
  Plus,
  CheckCircle,
  AlertCircle,
  Navigation
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";

// Form schemas
const deliveryRequestSchema = z.object({
  pickupAddress: z.string().min(5, "Pickup address is required"),
  pickupContact: z.string().min(10, "Valid phone number required"),
  deliveryAddress: z.string().min(5, "Delivery address is required"), 
  deliveryContact: z.string().min(10, "Valid phone number required"),
  packageDescription: z.string().min(3, "Package description required"),
  packageValue: z.number().min(1, "Package value must be greater than 0").optional(),
});

const courierRegistrationSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  phone: z.string().min(10, "Valid phone number required"),
  vehicleType: z.enum(["motorbike", "bicycle", "car", "tricycle", "walking"]),
  vehicleDetails: z.string().min(3, "Vehicle details required"),
});

type DeliveryRequestForm = z.infer<typeof deliveryRequestSchema>;
type CourierRegistrationForm = z.infer<typeof courierRegistrationSchema>;

interface Courier {
  id: number;
  courierCode: string;
  fullName: string;
  phone: string;
  vehicleType: string;
  vehicleDetails: string;
  currentLocation: { lat: number; lng: number; address: string };
  status: string;
  isVerified: boolean;
  rating: number;
  totalDeliveries: number;
  totalEarnings: number;
}

interface DeliveryRequest {
  id: number;
  requestCode: string;
  customerId: number;
  pickupAddress: string;
  deliveryAddress: string;
  packageDescription: string;
  packageValue?: number;
  deliveryFee: number;
  distance?: number;
  status: string;
  assignedCourierId?: number;
  createdAt: string;
}

interface DeliveryTracking {
  id: number;
  deliveryRequestId: number;
  courierId?: number;
  currentLocation: { lat: number; lng: number; address?: string };
  status: string;
  statusMessage?: string;
  timestamp: string;
}

const statusColors = {
  requested: "bg-yellow-100 text-yellow-800",
  assigned: "bg-blue-100 text-blue-800", 
  picked_up: "bg-purple-100 text-purple-800",
  in_transit: "bg-orange-100 text-orange-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const vehicleIcons = {
  motorbike: Truck,
  car: Car,
  bicycle: Bike,
  tricycle: Truck,
  walking: User,
};

export default function DeliveriesPage() {
  const [activeTab, setActiveTab] = useState("request");
  const queryClient = useQueryClient();
  
  // Check for order data from purchase flow
  const urlParams = new URLSearchParams(window.location.search);
  const orderId = urlParams.get('order');
  const productName = urlParams.get('product');

  // Fetch data
  const { data: couriers = [], isLoading: couriersLoading } = useQuery({
    queryKey: ["/api/couriers/available"],
  });

  const { data: deliveries = [], isLoading: deliveriesLoading } = useQuery({
    queryKey: ["/api/deliveries"],
  });

  // Delivery request form
  const deliveryForm = useForm<DeliveryRequestForm>({
    resolver: zodResolver(deliveryRequestSchema),
    defaultValues: {
      pickupAddress: "",
      pickupContact: "",
      deliveryAddress: "",
      deliveryContact: "",
      packageDescription: "",
      packageValue: undefined,
    },
  });

  // Courier registration form
  const courierForm = useForm<CourierRegistrationForm>({
    resolver: zodResolver(courierRegistrationSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      vehicleType: "motorbike",
      vehicleDetails: "",
    },
  });

  // Mutations
  const createDeliveryMutation = useMutation({
    mutationFn: (data: DeliveryRequestForm) => apiRequest("/api/deliveries", {
      method: "POST",
      body: JSON.stringify({
        ...data,
        customerId: 1, // Replace with actual user ID
        pickupLocation: { lat: 5.6037, lng: -0.1870 }, // Mock location, replace with actual
        deliveryLocation: { lat: 5.6200, lng: -0.1700 }, // Mock location, replace with actual
      }),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/deliveries"] });
      deliveryForm.reset();
      toast({
        title: "Delivery Requested",
        description: "Your delivery request has been submitted successfully",
      });
      setActiveTab("track");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create delivery request",
        variant: "destructive",
      });
    },
  });

  const registerCourierMutation = useMutation({
    mutationFn: (data: CourierRegistrationForm) => apiRequest("/api/couriers/register", {
      method: "POST",
      body: JSON.stringify({
        ...data,
        userId: 1, // Replace with actual user ID
        currentLocation: { lat: 5.6037, lng: -0.1870, address: "Accra Central" }, // Mock location
      }),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/couriers/available"] });
      courierForm.reset();
      toast({
        title: "Registration Successful",
        description: "Welcome to the Empawa courier network!",
      });
    },
    onError: () => {
      toast({
        title: "Error", 
        description: "Failed to register as courier",
        variant: "destructive",
      });
    },
  });

  const onSubmitDelivery = (data: DeliveryRequestForm) => {
    createDeliveryMutation.mutate(data);
  };

  const onSubmitCourier = (data: CourierRegistrationForm) => {
    registerCourierMutation.mutate(data);
  };

  const formatCurrency = (amount: number) => `GHS ${amount.toFixed(2)}`;

  const getDeliveryStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'cancelled':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            🚚 Empawa Deliveries
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Fast, reliable delivery across Ghana
          </p>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="request" data-testid="tab-request">Request Delivery</TabsTrigger>
            <TabsTrigger value="track" data-testid="tab-track">Track Orders</TabsTrigger>
            <TabsTrigger value="couriers" data-testid="tab-couriers">Find Couriers</TabsTrigger>
            <TabsTrigger value="join" data-testid="tab-join">Join as Courier</TabsTrigger>
          </TabsList>

          {/* Request Delivery Tab */}
          <TabsContent value="request" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Request a Delivery
                </CardTitle>
                <CardDescription>
                  Get your items delivered quickly and safely
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...deliveryForm}>
                  <form onSubmit={deliveryForm.handleSubmit(onSubmitDelivery)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Pickup Details */}
                      <div className="space-y-4">
                        <h3 className="font-semibold text-lg">Pickup Details</h3>
                        <FormField
                          control={deliveryForm.control}
                          name="pickupAddress"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Pickup Address</FormLabel>
                              <FormControl>
                                <Textarea 
                                  placeholder="Enter pickup address..." 
                                  {...field}
                                  data-testid="input-pickup-address"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={deliveryForm.control}
                          name="pickupContact"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Pickup Contact</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="+233..." 
                                  {...field}
                                  data-testid="input-pickup-contact"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Delivery Details */}
                      <div className="space-y-4">
                        <h3 className="font-semibold text-lg">Delivery Details</h3>
                        <FormField
                          control={deliveryForm.control}
                          name="deliveryAddress"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Delivery Address</FormLabel>
                              <FormControl>
                                <Textarea 
                                  placeholder="Enter delivery address..." 
                                  {...field}
                                  data-testid="input-delivery-address"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={deliveryForm.control}
                          name="deliveryContact"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Delivery Contact</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="+233..." 
                                  {...field}
                                  data-testid="input-delivery-contact"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    {/* Package Details */}
                    <div className="space-y-4">
                      <h3 className="font-semibold text-lg">Package Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={deliveryForm.control}
                          name="packageDescription"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Package Description</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="What are you sending?" 
                                  {...field}
                                  data-testid="input-package-description"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={deliveryForm.control}
                          name="packageValue"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Package Value (GHS)</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number"
                                  placeholder="0.00"
                                  {...field}
                                  onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                  data-testid="input-package-value"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full"
                      disabled={createDeliveryMutation.isPending}
                      data-testid="button-submit-delivery"
                    >
                      {createDeliveryMutation.isPending ? "Requesting..." : "Request Delivery"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Track Orders Tab */}
          <TabsContent value="track" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Navigation className="h-5 w-5" />
                  Your Deliveries
                </CardTitle>
                <CardDescription>
                  Track your delivery orders in real-time
                </CardDescription>
              </CardHeader>
              <CardContent>
                {deliveriesLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
                      </div>
                    ))}
                  </div>
                ) : deliveries.length === 0 ? (
                  <div className="text-center py-8">
                    <Package className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <p className="text-gray-500 dark:text-gray-400">No deliveries yet</p>
                    <p className="text-sm text-gray-400 dark:text-gray-500">
                      Request your first delivery to get started
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {deliveries.map((delivery: DeliveryRequest) => (
                      <Card key={delivery.id} className="border-l-4 border-l-blue-500">
                        <CardContent className="pt-6">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="font-semibold">{delivery.requestCode}</h3>
                                <Badge className={statusColors[delivery.status as keyof typeof statusColors]}>
                                  {delivery.status.replace('_', ' ')}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {delivery.packageDescription}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold">{formatCurrency(delivery.deliveryFee)}</p>
                              {delivery.distance && (
                                <p className="text-sm text-gray-500">{delivery.distance.toFixed(1)} km</p>
                              )}
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-green-600" />
                              <span className="truncate">{delivery.pickupAddress}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-red-600" />
                              <span className="truncate">{delivery.deliveryAddress}</span>
                            </div>
                          </div>
                          
                          <div className="flex justify-between items-center mt-4 pt-4 border-t">
                            <div className="flex items-center gap-2">
                              {getDeliveryStatusIcon(delivery.status)}
                              <span className="text-sm">
                                {new Date(delivery.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <Button variant="outline" size="sm" data-testid={`button-track-${delivery.id}`}>
                              Track
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Find Couriers Tab */}
          <TabsContent value="couriers" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5" />
                  Available Couriers
                </CardTitle>
                <CardDescription>
                  Connect with verified delivery couriers in your area
                </CardDescription>
              </CardHeader>
              <CardContent>
                {couriersLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
                      </div>
                    ))}
                  </div>
                ) : couriers.length === 0 ? (
                  <div className="text-center py-8">
                    <Truck className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <p className="text-gray-500 dark:text-gray-400">No couriers available</p>
                    <p className="text-sm text-gray-400 dark:text-gray-500">
                      Check back later or join as a courier
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {couriers.map((courier: Courier) => {
                      const VehicleIcon = vehicleIcons[courier.vehicleType as keyof typeof vehicleIcons];
                      return (
                        <Card key={courier.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="pt-6">
                            <div className="flex items-center gap-3 mb-4">
                              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                                <VehicleIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                              </div>
                              <div className="flex-1">
                                <h3 className="font-semibold flex items-center gap-2">
                                  {courier.fullName}
                                  {courier.isVerified && (
                                    <CheckCircle className="h-4 w-4 text-green-600" />
                                  )}
                                </h3>
                                <p className="text-sm text-gray-500">{courier.courierCode}</p>
                              </div>
                            </div>
                            
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span>Vehicle:</span>
                                <span className="capitalize">{courier.vehicleType}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Rating:</span>
                                <div className="flex items-center gap-1">
                                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                  <span>{courier.rating.toFixed(1)}</span>
                                </div>
                              </div>
                              <div className="flex justify-between">
                                <span>Deliveries:</span>
                                <span>{courier.totalDeliveries}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Location:</span>
                                <span className="truncate">{courier.currentLocation.address}</span>
                              </div>
                            </div>
                            
                            <div className="mt-4 pt-4 border-t">
                              <Badge 
                                className={courier.status === 'available' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}
                              >
                                {courier.status}
                              </Badge>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Join as Courier Tab */}
          <TabsContent value="join" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Join as a Courier
                </CardTitle>
                <CardDescription>
                  Start earning by delivering packages in your area
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...courierForm}>
                  <form onSubmit={courierForm.handleSubmit(onSubmitCourier)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={courierForm.control}
                        name="fullName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Full Name</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Your full name" 
                                {...field}
                                data-testid="input-courier-name"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={courierForm.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="+233..." 
                                {...field}
                                data-testid="input-courier-phone"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={courierForm.control}
                        name="vehicleType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Vehicle Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-vehicle-type">
                                  <SelectValue placeholder="Select vehicle type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="motorbike">Motorbike</SelectItem>
                                <SelectItem value="bicycle">Bicycle</SelectItem>
                                <SelectItem value="car">Car</SelectItem>
                                <SelectItem value="tricycle">Tricycle</SelectItem>
                                <SelectItem value="walking">On Foot</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={courierForm.control}
                        name="vehicleDetails"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Vehicle Details</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="e.g., Honda CB125F - GR 1234-20" 
                                {...field}
                                data-testid="input-vehicle-details"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                      <h4 className="font-semibold mb-2">Courier Benefits</h4>
                      <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                        <li>• Earn up to GHS 500+ per week</li>
                        <li>• Flexible working hours</li>
                        <li>• 85% commission on all deliveries</li>
                        <li>• Instant payment after delivery</li>
                        <li>• Growth opportunities in logistics</li>
                      </ul>
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full"
                      disabled={registerCourierMutation.isPending}
                      data-testid="button-register-courier"
                    >
                      {registerCourierMutation.isPending ? "Registering..." : "Join as Courier"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}