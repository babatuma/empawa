import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  Phone, 
  Star, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  ShoppingBag, 
  Zap, 
  Timer,
  Crown,
  DollarSign
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface ReservationItem {
  productName: string;
  quantity: number;
  pricePerUnit: string;
  productImage?: string;
  voiceDescription?: string;
}

interface ReservationWithDetails {
  id: number;
  buyerId: number;
  sellerId: number;
  cartItems: ReservationItem[];
  totalAmount: string;
  reservationFee: string;
  reservationTier: 'basic' | 'express';
  guaranteeDeadline?: string;
  ambassadorCommission: string;
  scheduledPickupTime: string;
  pickupLocation: string;
  marketStallNumber?: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'picked_up' | 'no_show' | 'cancelled';
  isExpressTier: boolean;
  guaranteeMet?: boolean;
  momoPaymentRequired: boolean;
  createdAt: string;
  buyer: {
    id: number;
    name: string;
    phone: string;
  };
  seller: {
    id: number;
    name: string;
    phone: string;
  };
  sellerProfile?: {
    handle: string;
    location: string;
  };
}

// Ghana bundle psychology: Two-tier pricing tiers
const ReservationTierCard = ({ 
  tier, 
  price, 
  title, 
  description, 
  features, 
  isSelected, 
  onSelect, 
  recommended = false 
}: {
  tier: 'basic' | 'express';
  price: string;
  title: string;
  description: string;
  features: string[];
  isSelected: boolean;
  onSelect: () => void;
  recommended?: boolean;
}) => (
  <Card 
    className={`cursor-pointer transition-all ${
      isSelected 
        ? 'ring-2 ring-green-500 border-green-500 bg-green-50 dark:bg-green-950' 
        : 'border-gray-200 hover:border-green-300'
    } ${recommended ? 'shadow-lg' : ''}`}
    onClick={onSelect}
    data-testid={`tier-card-${tier}`}
  >
    <CardHeader className="pb-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {tier === 'express' && <Crown className="w-5 h-5 text-yellow-500" />}
          {tier === 'basic' && <ShoppingBag className="w-5 h-5 text-blue-500" />}
          <CardTitle className="text-lg">{title}</CardTitle>
          {recommended && (
            <Badge className="bg-green-600 text-white">Popular</Badge>
          )}
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-green-600">GH₵{price}</div>
          <div className="text-sm text-gray-500">reservation fee</div>
        </div>
      </div>
      <CardDescription className="text-sm">{description}</CardDescription>
    </CardHeader>
    <CardContent>
      <ul className="space-y-2">
        {features.map((feature, idx) => (
          <li key={idx} className="flex items-center gap-2 text-sm">
            <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </CardContent>
  </Card>
);

function getStatusColor(status: string) {
  switch (status) {
    case 'confirmed':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
    case 'preparing':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
    case 'ready':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
    case 'cancelled':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
    case 'picked_up':
      return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200';
    case 'no_show':
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case 'confirmed':
      return <CheckCircle className="w-4 h-4" />;
    case 'preparing':
      return <Timer className="w-4 h-4" />;
    case 'ready':
      return <Zap className="w-4 h-4" />;
    case 'pending':
      return <AlertCircle className="w-4 h-4" />;
    case 'cancelled':
    case 'no_show':
      return <XCircle className="w-4 h-4" />;
    case 'picked_up':
      return <CheckCircle className="w-4 h-4" />;
    default:
      return <AlertCircle className="w-4 h-4" />;
  }
}

export default function ReservationsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('browse');
  const [selectedTier, setSelectedTier] = useState<'basic' | 'express'>('basic');

  const { data: reservations, isLoading } = useQuery<ReservationWithDetails[]>({
    queryKey: ['/api/reservations'],
    enabled: !!user
  });

  const cancelMutation = useMutation({
    mutationFn: async (reservationId: number) => {
      return apiRequest(`/api/reservations/${reservationId}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'User cancellation' })
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reservations'] });
      toast({
        title: "Reservation Cancelled",
        description: "Your reservation has been cancelled and fee will be refunded"
      });
    }
  });

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6">
            <ShoppingBag className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Product Reservations</h3>
            <p className="text-gray-600 mb-4">
              Hold items from your favorite sellers with our two-tier service
            </p>
            <Button className="w-full" data-testid="button-login">
              Login to Reserve Products
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 pb-20">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-2">Product Reservations</h1>
          <p className="text-gray-600">
            Reserve items from sellers with our two-tier service system
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="browse" data-testid="tab-browse">
              Browse Service Tiers
            </TabsTrigger>
            <TabsTrigger value="my-reservations" data-testid="tab-my-reservations">
              My Reservations {reservations?.length ? `(${reservations.length})` : ''}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-xl font-semibold mb-2">Choose Your Service Level</h2>
              <p className="text-gray-600">
                Select the reservation service that fits your budget and timing needs
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <ReservationTierCard
                tier="basic"
                price="2"
                title="Basic Hold"
                description="Hold your items, best effort timing"
                features={[
                  "Item reserved for up to 2 hours",
                  "Seller confirmation required",
                  "Standard preparation timing", 
                  "GH₵2 fully refundable if cancelled",
                  "WhatsApp notifications"
                ]}
                isSelected={selectedTier === 'basic'}
                onSelect={() => setSelectedTier('basic')}
                recommended={true}
              />
              
              <ReservationTierCard
                tier="express"
                price="5"
                title="Express Ready"
                description="15-minute guarantee or money back"
                features={[
                  "✨ 15-minute ready guarantee",
                  "Priority preparation",
                  "Instant seller confirmation",
                  "GH₵5 fee (GH₵2 refund if guarantee missed)",
                  "Real-time status updates",
                  "Ambassador priority support"
                ]}
                isSelected={selectedTier === 'express'}
                onSelect={() => setSelectedTier('express')}
              />
            </div>

            <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <DollarSign className="w-6 h-6 text-blue-600 mt-1" />
                  <div>
                    <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                      Ghana Bundle Psychology Pricing
                    </h3>
                    <div className="text-sm text-blue-800 dark:text-blue-200 space-y-2">
                      <p><strong>Basic (GH₵2):</strong> Like your WhatsApp bundle - daily affordable, essential service</p>
                      <p><strong>Express (GH₵5):</strong> Like full data bundle - premium experience when speed matters</p>
                      <p className="mt-3 font-medium">Ambassadors earn 20% commission helping you choose the right tier</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>How Product Reservations Work</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-2">
                      <ShoppingBag className="w-6 h-6 text-green-600" />
                    </div>
                    <h4 className="font-semibold mb-1">1. Select Products</h4>
                    <p className="text-sm text-gray-600">Choose items from seller's inventory</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Clock className="w-6 h-6 text-blue-600" />
                    </div>
                    <h4 className="font-semibold mb-1">2. Choose Service</h4>
                    <p className="text-sm text-gray-600">Basic hold or Express 15-min guarantee</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mx-auto mb-2">
                      <CheckCircle className="w-6 h-6 text-purple-600" />
                    </div>
                    <h4 className="font-semibold mb-1">3. Pick Up</h4>
                    <p className="text-sm text-gray-600">Collect your reserved items on time</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="my-reservations">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : reservations && reservations.length > 0 ? (
              <div className="space-y-6">
                {reservations.map((reservation) => (
                  <Card key={reservation.id} className="overflow-hidden" data-testid={`reservation-card-${reservation.id}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className={getStatusColor(reservation.status)}>
                              {getStatusIcon(reservation.status)}
                              {reservation.status.replace('_', ' ')}
                            </Badge>
                            {reservation.isExpressTier && (
                              <Badge className="bg-yellow-500 text-white">
                                <Crown className="w-3 h-3 mr-1" />
                                Express
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="text-right text-sm text-gray-600">
                          #{reservation.id}
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      {/* Product Items */}
                      <div className="space-y-3">
                        <h4 className="font-medium text-gray-900 dark:text-gray-100">Reserved Products</h4>
                        {reservation.cartItems.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                                <ShoppingBag className="w-5 h-5 text-gray-500" />
                              </div>
                              <div>
                                <div className="font-medium">{item.productName}</div>
                                <div className="text-sm text-gray-600">Qty: {item.quantity} × GH₵{item.pricePerUnit}</div>
                              </div>
                            </div>
                            <div className="font-medium">
                              GH₵{(parseFloat(item.pricePerUnit) * item.quantity).toFixed(2)}
                            </div>
                          </div>
                        ))}
                      </div>

                      <Separator />

                      {/* Pricing Breakdown */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Product Total:</span>
                          <span>GH₵{reservation.totalAmount}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>{reservation.isExpressTier ? 'Express' : 'Basic'} Reservation Fee:</span>
                          <span>GH₵{reservation.reservationFee}</span>
                        </div>
                        <div className="flex justify-between text-sm text-gray-600">
                          <span>Ambassador Commission:</span>
                          <span>GH₵{reservation.ambassadorCommission}</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between font-medium">
                          <span>Total to Pay:</span>
                          <span>GH₵{(parseFloat(reservation.totalAmount) + parseFloat(reservation.reservationFee)).toFixed(2)}</span>
                        </div>
                      </div>

                      {/* Timing & Location */}
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-sm">
                            <Calendar className="w-4 h-4 text-gray-500" />
                            <span>Pickup: {format(new Date(reservation.scheduledPickupTime), 'MMM d, h:mm a')}</span>
                          </div>
                          {reservation.isExpressTier && reservation.guaranteeDeadline && (
                            <div className="flex items-center gap-2 text-sm">
                              <Zap className="w-4 h-4 text-yellow-500" />
                              <span className="font-medium text-yellow-700">
                                Ready by: {format(new Date(reservation.guaranteeDeadline), 'h:mm a')}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-sm">
                            <MapPin className="w-4 h-4 text-gray-500" />
                            <span>{reservation.pickupLocation}</span>
                          </div>
                          {reservation.marketStallNumber && (
                            <div className="flex items-center gap-2 text-sm">
                              <Store className="w-4 h-4 text-gray-500" />
                              <span>Stall: {reservation.marketStallNumber}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Seller Info */}
                      <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold">
                            {reservation.seller.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-medium">{reservation.seller.name}</div>
                            <div className="text-sm text-gray-600 flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {reservation.seller.phone}
                            </div>
                          </div>
                        </div>
                        {reservation.status === 'confirmed' && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            data-testid={`button-contact-seller-${reservation.id}`}
                          >
                            <MessageSquare className="w-4 h-4 mr-1" />
                            Contact
                          </Button>
                        )}
                      </div>

                      {/* Actions */}
                      {(reservation.status === 'pending' || reservation.status === 'confirmed') && (
                        <div className="flex gap-2 pt-2">
                          <Button
                            variant="outline"
                            onClick={() => cancelMutation.mutate(reservation.id)}
                            disabled={cancelMutation.isPending}
                            data-testid={`button-cancel-reservation-${reservation.id}`}
                          >
                            Cancel Reservation
                          </Button>
                          {reservation.status === 'ready' && (
                            <Button 
                              className="bg-green-600 hover:bg-green-700"
                              data-testid={`button-confirm-pickup-${reservation.id}`}
                            >
                              Confirm Pickup
                            </Button>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <ShoppingBag className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Reservations Yet</h3>
                  <p className="text-gray-600 mb-6">
                    Start reserving products from your favorite sellers
                  </p>
                  <Button 
                    onClick={() => setActiveTab('browse')}
                    data-testid="button-browse-tiers"
                  >
                    Browse Service Tiers
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}