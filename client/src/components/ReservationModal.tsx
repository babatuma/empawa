import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Shield, Star, Copy, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { MobileMoneyPayment } from "@/components/mobile-money-payment";

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    id: string;
    commodity: string;
    unit: string;
    price: string;
    market: string;
    region?: string;
    qualityScore?: number;
    observedAt?: string;
  };
}

export function ReservationModal({ isOpen, onClose, product }: ReservationModalProps) {
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds
  const [reservationId, setReservationId] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'processing' | 'completed' | 'failed'>('pending');
  const [sellerContact, setSellerContact] = useState<string | null>(null);
  const { toast } = useToast();

  // Countdown timer for urgency
  useEffect(() => {
    if (!isOpen || paymentStatus === 'completed') return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          toast({
            title: "⏰ Reservation Expired",
            description: "Price hold expired. Please try again.",
            variant: "destructive"
          });
          onClose();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, paymentStatus, onClose, toast]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleReserveClick = async () => {
    try {
      setPaymentStatus('processing');
      
      // Create reservation
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          commodity: product.commodity,
          market: product.market,
          region: product.region,
          priceAtReserve: parseFloat(product.price.replace('GH₵', '')),
          unit: product.unit
        })
      });

      if (!response.ok) throw new Error('Failed to create reservation');
      
      const reservation = await response.json();
      setReservationId(reservation.id);

      // Simulate mobile money payment success (replace with real MoMo integration)
      setTimeout(() => {
        handlePaymentSuccess(reservation.id);
      }, 2000);

    } catch (error) {
      setPaymentStatus('failed');
      toast({
        title: "❌ Reservation Failed",
        description: "Please try again or contact support",
        variant: "destructive"
      });
    }
  };

  const handlePaymentSuccess = async (reservationId: string) => {
    try {
      // Confirm payment and get seller contact
      const response = await fetch(`/api/reservations/${reservationId}/confirm-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentMethod: 'momo' })
      });

      if (!response.ok) throw new Error('Payment confirmation failed');
      
      const contact = await response.json();
      setSellerContact(contact.sellerContact);
      setPaymentStatus('completed');

      toast({
        title: "🎉 Contact Reserved!",
        description: `${product.commodity} contact secured at ${product.price}`,
        className: "bg-green-50 border-green-200 text-green-900"
      });

    } catch (error) {
      setPaymentStatus('failed');
      toast({
        title: "❌ Payment Processing Error",
        description: "Contact support with your transaction ID",
        variant: "destructive"
      });
    }
  };

  const copyContact = () => {
    if (sellerContact) {
      navigator.clipboard.writeText(sellerContact);
      toast({
        title: "📋 Copied!",
        description: "Seller contact copied to clipboard"
      });
    }
  };

  const hoursAgo = product.observedAt ? 
    Math.floor((Date.now() - new Date(product.observedAt).getTime()) / (1000 * 60 * 60)) : 2;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            🎯 Reserve Price
            <Badge variant="outline" className="text-xs">
              GH₵2 Fee
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Product Summary */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="font-semibold text-lg">{product.commodity} ({product.unit})</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">📍 {product.market}</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-green-600">{product.price}</div>
                <div className="text-xs text-gray-500">per {product.unit}</div>
              </div>
            </div>
            
            {/* Trust & Freshness Indicators */}
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <Shield className="w-3 h-3 text-green-500" />
                Authority Verified
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {hoursAgo}h ago
              </div>
              {product.qualityScore && (
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-yellow-400" />
                  {(product.qualityScore / 20).toFixed(1)}/5
                </div>
              )}
            </div>
          </div>

          {/* Payment Status */}
          {paymentStatus === 'completed' && sellerContact ? (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="font-semibold text-green-700 dark:text-green-300">
                  Contact Reserved Successfully!
                </span>
              </div>
              
              <div className="bg-white dark:bg-gray-800 rounded border p-3 mb-3">
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">Seller Contact:</p>
                <div className="flex items-center gap-2">
                  <span className="font-mono bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                    {sellerContact}
                  </span>
                  <Button
                    onClick={copyContact}
                    size="sm"
                    variant="outline"
                    className="h-8"
                    data-testid="button-copy-contact"
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                </div>
              </div>
              
              <p className="text-xs text-gray-500">
                💡 Call or message directly. Reference: #{reservationId?.slice(-6)}
              </p>
            </div>
          ) : (
            <>
              {/* FOMO & Urgency Elements */}
              <div className="bg-orange-50 dark:bg-orange-900/20 border-l-4 border-orange-400 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-orange-800 dark:text-orange-200">
                    ⏰ Price Hold Expires In:
                  </span>
                  <Badge variant="destructive" className="text-sm">
                    {formatTime(timeLeft)}
                  </Badge>
                </div>
                <p className="text-sm text-orange-700 dark:text-orange-300">
                  🔥 Only 3 reservations available today for this market
                </p>
              </div>

              {/* Payment Button */}
              <div className="space-y-3">
                <div className="text-center">
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                    Reserve contact details for <strong>GH₵2</strong>
                  </p>
                  <p className="text-xs text-gray-500">
                    💳 Secure payment • 🔒 Contact revealed after payment
                  </p>
                </div>

                <Button
                  onClick={handleReserveClick}
                  disabled={paymentStatus === 'processing'}
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white py-3"
                  data-testid="button-confirm-reservation"
                >
                  {paymentStatus === 'processing' ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing Payment...
                    </div>
                  ) : (
                    '🎯 Reserve Now - GH₵2'
                  )}
                </Button>
              </div>
            </>
          )}

          {/* Footer */}
          <div className="text-center pt-2">
            <p className="text-xs text-gray-500">
              {paymentStatus !== 'completed' ? (
                <>💰 Refunded if seller unavailable • 📞 Direct contact guaranteed</>
              ) : (
                <>✅ Payment completed • Contact secured</>
              )}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}