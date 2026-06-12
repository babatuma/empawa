import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Smartphone, Loader2, CheckCircle, AlertCircle, CreditCard } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { formatGhanaPhoneNumber, formatCurrency } from "@/lib/auth-utils";

interface MobileMoneyPaymentProps {
  amount: number;
  orderId?: number;
  recipientInfo?: {
    name: string;
    phone: string;
  };
  onSuccess: (transactionId: string) => void;
  onCancel: () => void;
}

type PaymentProvider = 'mtn_momo' | 'vodafone_cash' | 'airteltigo_money';

interface ProviderInfo {
  name: string;
  icon: string;
  color: string;
  shortCode: string;
}

const providers: Record<PaymentProvider, ProviderInfo> = {
  mtn_momo: {
    name: 'MTN Mobile Money',
    icon: '📱',
    color: 'bg-yellow-500',
    shortCode: '*170#'
  },
  vodafone_cash: {
    name: 'Vodafone Cash',
    icon: '💰',
    color: 'bg-red-500',
    shortCode: '*110#'
  },
  airteltigo_money: {
    name: 'AirtelTigo Money',
    icon: '💸',
    color: 'bg-green-600',
    shortCode: '*110#'
  }
};

export function MobileMoneyPayment({ amount, orderId, recipientInfo, onSuccess, onCancel }: MobileMoneyPaymentProps) {
  const [selectedProvider, setSelectedProvider] = useState<PaymentProvider>('mtn_momo');
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState<'input' | 'processing' | 'confirm'>('input');
  const [transactionRef, setTransactionRef] = useState<string>("");
  const { toast } = useToast();

  const providerInfo = providers[selectedProvider];

  const handleInitiatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!phoneNumber.trim()) {
      toast({
        title: "Phone number required",
        description: "Please enter your mobile money phone number",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    try {
      const formattedPhone = formatGhanaPhoneNumber(phoneNumber);
      const response = await apiRequest('/api/payments/mobile-money/initiate', 'POST', {
        provider: selectedProvider,
        phoneNumber: formattedPhone,
        amount,
        orderId,
      });
      const data = await response.json();

      setTransactionRef(data.reference);
      setStep('processing');

      // Show USSD prompt
      toast({
        title: "Payment initiated",
        description: `Please dial ${providerInfo.shortCode} and authorize the payment on your phone`,
      });

      // Poll for payment status
      pollPaymentStatus(data.reference);
    } catch (error) {
      toast({
        title: "Payment failed",
        description: error instanceof Error ? error.message : "Could not initiate payment",
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  const pollPaymentStatus = async (reference: string) => {
    const maxAttempts = 30; // 5 minutes with 10s intervals
    let attempts = 0;

    const poll = async () => {
      try {
        const response = await apiRequest(`/api/payments/mobile-money/status/${reference}`, 'GET');
        const data = await response.json();
        
        if (data.status === 'completed') {
          setStep('confirm');
          setIsProcessing(false);
          toast({
            title: "Payment successful!",
            description: "Your mobile money payment has been processed",
          });
          setTimeout(() => onSuccess(reference), 2000);
          return;
        }
        
        if (data.status === 'failed' || data.status === 'cancelled') {
          throw new Error(data.failureReason || 'Payment was declined or cancelled');
        }

        // Continue polling if still pending
        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(poll, 10000); // Poll every 10 seconds
        } else {
          throw new Error('Payment timeout - please try again');
        }
      } catch (error) {
        setIsProcessing(false);
        setStep('input');
        toast({
          title: "Payment failed",
          description: error instanceof Error ? error.message : "Payment could not be completed",
          variant: "destructive",
        });
      }
    };

    setTimeout(poll, 3000); // Start polling after 3 seconds
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-gradient-to-r from-ghana-green to-ghana-gold rounded-full flex items-center justify-center">
            <CreditCard className="text-white text-xl" />
          </div>
        </div>
        <CardTitle className="text-2xl font-bold text-foreground">
          Mobile Money Payment
        </CardTitle>
        <CardDescription>
          Pay securely with your mobile money account
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Payment Amount */}
        <div className="bg-muted/50 rounded-lg p-4 text-center">
          <p className="text-sm text-muted-foreground mb-1">Amount to pay</p>
          <p className="text-3xl font-bold text-ghana-green">
            {formatCurrency(amount)}
          </p>
          {recipientInfo && (
            <div className="mt-2 pt-2 border-t">
              <p className="text-xs text-muted-foreground">To: {recipientInfo.name}</p>
              <p className="text-xs text-muted-foreground">{recipientInfo.phone}</p>
            </div>
          )}
        </div>

        {step === 'input' && (
          <form onSubmit={handleInitiatePayment} className="space-y-4">
            {/* Provider Selection */}
            <div className="space-y-2">
              <Label>Mobile Money Provider</Label>
              <Select value={selectedProvider} onValueChange={(value: PaymentProvider) => setSelectedProvider(value)}>
                <SelectTrigger data-testid="provider-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(providers).map(([key, provider]) => (
                    <SelectItem key={key} value={key}>
                      <div className="flex items-center space-x-2">
                        <span>{provider.icon}</span>
                        <span>{provider.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Phone Number */}
            <div className="space-y-2">
              <Label htmlFor="momo-phone">Mobile Money Phone Number</Label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-input bg-muted text-muted-foreground text-sm">
                  +233
                </span>
                <Input
                  id="momo-phone"
                  type="tel"
                  placeholder="24 123 4567"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="rounded-l-none"
                  data-testid="momo-phone-input"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Enter the phone number linked to your {providerInfo.name} account
              </p>
            </div>

            <Button
              type="submit"
              className="w-full bg-ghana-green hover:bg-ghana-green/90"
              disabled={isProcessing || !phoneNumber.trim()}
              data-testid="pay-button"
            >
              <Smartphone className="mr-2 h-4 w-4" />
              Pay {formatCurrency(amount)}
            </Button>
          </form>
        )}

        {step === 'processing' && (
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <Loader2 className="h-12 w-12 animate-spin text-ghana-green" />
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold">Processing Payment</h3>
              <p className="text-sm text-muted-foreground">
                Please check your phone and authorize the payment
              </p>
              <Badge variant="outline" className="text-xs">
                Dial {providerInfo.shortCode} to authorize
              </Badge>
            </div>
            <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-left">
                  <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                    USSD Authorization Required
                  </p>
                  <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                    You should receive a USSD prompt on your phone. Follow the instructions to complete the payment.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 'confirm' && (
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <CheckCircle className="h-12 w-12 text-green-500" />
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-green-700">Payment Successful!</h3>
              <p className="text-sm text-muted-foreground">
                Your payment of {formatCurrency(amount)} has been processed
              </p>
              <Badge variant="outline" className="text-xs">
                Ref: {transactionRef}
              </Badge>
            </div>
          </div>
        )}

        {step === 'input' && (
          <>
            <Separator />
            
            {/* Security Notice */}
            <div className="bg-muted/50 rounded-lg p-3">
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-ghana-green rounded-full mt-2 flex-shrink-0"></div>
                <div className="text-xs text-muted-foreground space-y-1">
                  <p>✓ Secure payment processing</p>
                  <p>✓ No card details stored</p>
                  <p>✓ Instant transaction confirmation</p>
                </div>
              </div>
            </div>

            {/* Cancel */}
            <div className="text-center">
              <Button
                variant="ghost"
                onClick={onCancel}
                className="text-sm"
                data-testid="cancel-payment-button"
              >
                Cancel Payment
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}