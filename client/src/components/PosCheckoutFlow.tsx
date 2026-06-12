import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { CreditCard, Smartphone, Banknote, CheckCircle, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { POSTransaction, POSCartItem } from '@/hooks/usePOSCart';

interface PosCheckoutFlowProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (paymentMethod: 'cash' | 'credit' | 'mobile_money', paymentProvider?: string) => Promise<void>;
  cartItems: POSCartItem[];
  subtotal: number;
  customerName?: string;
}

type CheckoutStep = 'payment_method' | 'amount_entry' | 'confirmation' | 'processing' | 'complete';

const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

export function PosCheckoutFlow({ 
  isOpen, 
  onClose, 
  onConfirm, 
  cartItems, 
  subtotal, 
  customerName = 'Walk-in Customer' 
}: PosCheckoutFlowProps) {
  const [step, setStep] = useState<CheckoutStep>('payment_method');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'cash' | 'credit' | 'mobile_money'>('cash');
  const [selectedProvider, setSelectedProvider] = useState<string>();
  const [enteredAmount, setEnteredAmount] = useState<string>(subtotal.toString());
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const resetFlow = () => {
    setStep('payment_method');
    setSelectedPaymentMethod('cash');
    setSelectedProvider(undefined);
    setEnteredAmount(subtotal.toString());
    setIsProcessing(false);
  };

  const handleClose = () => {
    resetFlow();
    onClose();
  };

  const handlePaymentMethodSelect = (method: 'cash' | 'credit' | 'mobile_money') => {
    setSelectedPaymentMethod(method);
    if (method === 'cash') {
      setStep('amount_entry');
    } else if (method === 'mobile_money') {
      setStep('confirmation'); // Skip amount entry for mobile money
    } else {
      setStep('confirmation');
    }
  };

  const handleProviderSelect = (provider: string) => {
    setSelectedProvider(provider);
    setStep('confirmation');
  };

  const handleAmountEntry = () => {
    const amount = parseFloat(enteredAmount);
    if (amount < subtotal) {
      toast({
        title: "Insufficient Amount",
        description: `Amount must be at least ${formatCurrency(subtotal)}`,
        variant: "destructive"
      });
      return;
    }
    setStep('confirmation');
  };

  const handleConfirmPayment = async () => {
    setIsProcessing(true);
    setStep('processing');
    
    try {
      await onConfirm(selectedPaymentMethod, selectedProvider);
      setStep('complete');
      
      // Auto-close after 3 seconds
      setTimeout(() => {
        handleClose();
      }, 3000);
      
    } catch (error) {
      setIsProcessing(false);
      setStep('confirmation');
      toast({
        title: "Payment Failed",
        description: "Please try again or contact support",
        variant: "destructive"
      });
    }
  };

  const renderPaymentMethodStep = () => (
    <div className="space-y-4">
      <div className="text-center">
        <h3 className="text-xl font-semibold">Select Payment Method</h3>
        <p className="text-muted-foreground">Total: {formatCurrency(subtotal)}</p>
      </div>
      
      <div className="grid gap-3">
        <Button
          variant="outline"
          size="lg"
          className="h-16 justify-start"
          onClick={() => handlePaymentMethodSelect('cash')}
          data-testid="button-payment-cash"
        >
          <Banknote className="mr-3 h-6 w-6" />
          <div className="text-left">
            <div className="font-semibold">Cash Payment</div>
            <div className="text-sm text-muted-foreground">Physical cash transaction</div>
          </div>
        </Button>

        <Button
          variant="outline"
          size="lg"
          className="h-16 justify-start"
          onClick={() => handlePaymentMethodSelect('mobile_money')}
          data-testid="button-payment-mobile"
        >
          <Smartphone className="mr-3 h-6 w-6" />
          <div className="text-left">
            <div className="font-semibold">Mobile Money</div>
            <div className="text-sm text-muted-foreground">MTN MoMo, Vodafone Cash</div>
          </div>
        </Button>

        <Button
          variant="outline"
          size="lg"
          className="h-16 justify-start"
          onClick={() => handlePaymentMethodSelect('credit')}
          data-testid="button-payment-credit"
        >
          <CreditCard className="mr-3 h-6 w-6" />
          <div className="text-left">
            <div className="font-semibold">Credit Sale</div>
            <div className="text-sm text-muted-foreground">Pay later option</div>
          </div>
        </Button>
      </div>
    </div>
  );

  const renderAmountEntryStep = () => (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Button variant="ghost" size="sm" onClick={() => setStep('payment_method')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h3 className="text-xl font-semibold">Enter Cash Amount</h3>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="text-center space-y-4">
            <div className="text-2xl font-bold">{formatCurrency(subtotal)}</div>
            <div className="text-muted-foreground">Total Amount Due</div>
            
            <Separator />
            
            <div>
              <label className="text-sm font-medium">Amount Received</label>
              <input
                type="number"
                step="0.01"
                value={enteredAmount}
                onChange={(e) => setEnteredAmount(e.target.value)}
                className="w-full mt-1 p-3 text-2xl text-center border rounded-lg"
                data-testid="input-amount-received"
                autoFocus
              />
            </div>
            
            {parseFloat(enteredAmount) > subtotal && (
              <div className="text-green-600 font-semibold">
                Change: {formatCurrency(parseFloat(enteredAmount) - subtotal)}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Button 
        onClick={handleAmountEntry} 
        className="w-full" 
        size="lg"
        data-testid="button-confirm-amount"
      >
        Continue
      </Button>
    </div>
  );

  const renderConfirmationStep = () => (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Button variant="ghost" size="sm" onClick={() => setStep(selectedPaymentMethod === 'cash' ? 'amount_entry' : 'payment_method')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h3 className="text-xl font-semibold">Confirm Transaction</h3>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transaction Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between">
            <span>Customer:</span>
            <span className="font-semibold">{customerName}</span>
          </div>
          
          <div className="flex justify-between">
            <span>Items:</span>
            <span>{cartItems.length} item(s)</span>
          </div>
          
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span className="font-semibold">{formatCurrency(subtotal)}</span>
          </div>
          
          <Separator />
          
          <div className="flex justify-between text-lg font-bold">
            <span>Total:</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          
          <Separator />
          
          <div className="flex justify-between">
            <span>Payment Method:</span>
            <span className="font-semibold capitalize">{selectedPaymentMethod.replace('_', ' ')}</span>
          </div>
          
          {selectedPaymentMethod === 'cash' && parseFloat(enteredAmount) > subtotal && (
            <div className="flex justify-between text-green-600">
              <span>Change Due:</span>
              <span className="font-semibold">{formatCurrency(parseFloat(enteredAmount) - subtotal)}</span>
            </div>
          )}
        </CardContent>
      </Card>

      <Button 
        onClick={handleConfirmPayment} 
        className="w-full" 
        size="lg"
        data-testid="button-confirm-transaction"
      >
        Complete Transaction
      </Button>
    </div>
  );

  const renderProcessingStep = () => (
    <div className="text-center space-y-4 py-8">
      <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto"></div>
      <h3 className="text-xl font-semibold">Processing Payment...</h3>
      <p className="text-muted-foreground">Please wait while we process your transaction</p>
    </div>
  );

  const renderCompleteStep = () => (
    <div className="text-center space-y-4 py-8">
      <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
      <h3 className="text-xl font-semibold text-green-600">Transaction Complete!</h3>
      <p className="text-muted-foreground">
        Payment of {formatCurrency(subtotal)} processed successfully
      </p>
      <p className="text-sm text-muted-foreground">
        This window will close automatically...
      </p>
    </div>
  );

  const renderStep = () => {
    switch (step) {
      case 'payment_method':
        return renderPaymentMethodStep();
      case 'amount_entry':
        return renderAmountEntryStep();
      case 'confirmation':
        return renderConfirmationStep();
      case 'processing':
        return renderProcessingStep();
      case 'complete':
        return renderCompleteStep();
      default:
        return renderPaymentMethodStep();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Checkout</DialogTitle>
        </DialogHeader>
        
        {renderStep()}
      </DialogContent>
    </Dialog>
  );
}