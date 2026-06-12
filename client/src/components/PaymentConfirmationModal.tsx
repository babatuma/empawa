import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  Smartphone, 
  Loader2, 
  CheckCircle, 
  AlertCircle, 
  CreditCard,
  DollarSign,
  Receipt,
  X,
  Clock,
  Banknote,
  MessageSquare
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface PaymentConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  saleData: {
    customerName: string;
    customerPhone: string;
    amount: number;
    productName: string;
    paymentType: 'cash' | 'credit' | 'mobile_money';
    description?: string;
  };
  onPaymentConfirmed: (paymentDetails: any) => void;
}

interface CustomerRisk {
  status: 'approved' | 'limited' | 'declined';
  maxCredit: number;
  trustScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  paymentHistory: string;
  lastPayment?: string;
}

type PaymentProvider = 'mtn_momo' | 'vodafone_cash' | 'airteltigo_money';
type PaymentStep = 'method_selection' | 'mobile_money' | 'cash_confirm' | 'credit_confirm' | 'risk_confirmation' | 'processing' | 'success';

interface ProviderInfo {
  name: string;
  icon: string;
  color: string;
  shortCode: string;
}

const mobileMoneyProviders: Record<PaymentProvider, ProviderInfo> = {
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

const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

export function PaymentConfirmationModal({ 
  isOpen, 
  onClose, 
  saleData, 
  onPaymentConfirmed 
}: PaymentConfirmationModalProps) {
  const [step, setStep] = useState<PaymentStep>('method_selection');
  const [selectedProvider, setSelectedProvider] = useState<PaymentProvider>('mtn_momo');
  const [mobileMoneyPhone, setMobileMoneyPhone] = useState('');
  const [cashReceived, setCashReceived] = useState(saleData.amount);
  const [changeAmount, setChangeAmount] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentReference, setPaymentReference] = useState('');
  const [customerRisk, setCustomerRisk] = useState<CustomerRisk | null>(null);
  const [paymentDuration, setPaymentDuration] = useState('2weeks');
  const [customDate, setCustomDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [showRiskConfirmation, setShowRiskConfirmation] = useState(false);
  const [riskAcknowledged, setRiskAcknowledged] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Reset state when modal opens (only on open, not on data changes)
  useEffect(() => {
    if (isOpen) {
      // Debug: Log the payment type to see what we're getting
      console.log('PaymentConfirmationModal - Payment type received:', saleData.paymentType);
      
      // Always start with method selection for new approach
      setStep('method_selection');
      setCashReceived(saleData.amount);
      setChangeAmount(0);
      setMobileMoneyPhone('');
      setIsProcessing(false);
    }
  }, [isOpen]); // Only reset on modal open, not on data changes

  // Calculate change
  useEffect(() => {
    setChangeAmount(Math.max(0, cashReceived - saleData.amount));
  }, [cashReceived, saleData.amount]);

  // Duration options for credit payments
  const durationOptions = [
    { value: '7days', label: '1 Week', popular: false },
    { value: '2weeks', label: '2 Weeks', popular: true },
    { value: '1month', label: '1 Month', popular: false },
    { value: 'custom', label: 'Custom Date', popular: false }
  ];

  // Assess customer credit risk
  const assessCustomerRisk = (customerPhone: string, amount: number): CustomerRisk => {
    // Simulated customer credit assessment
    const riskProfiles = {
      '+233244123456': { // Akosua Mensah
        status: 'approved' as const,
        maxCredit: 200,
        trustScore: 85,
        riskLevel: 'low' as const,
        paymentHistory: 'Always pays on time (12/12 payments)',
        lastPayment: 'Last payment: 3 days ago'
      },
      '+233201234567': { // High risk customer
        status: 'limited' as const,
        maxCredit: 30,
        trustScore: 45,
        riskLevel: 'medium' as const,
        paymentHistory: 'Sometimes late (7/10 payments on time)',
        lastPayment: 'Last payment: 15 days late'
      },
      '+233555666777': { // Declined customer
        status: 'declined' as const,
        maxCredit: 0,
        trustScore: 20,
        riskLevel: 'high' as const,
        paymentHistory: 'Frequent late payments (3/10 on time)',
        lastPayment: 'Outstanding balance: GH₵45.00'
      }
    };

    return riskProfiles[customerPhone as keyof typeof riskProfiles] || {
      status: 'approved' as const,
      maxCredit: 100,
      trustScore: 70,
      riskLevel: 'low' as const,
      paymentHistory: 'New customer - no payment history',
      lastPayment: 'First-time customer'
    };
  };

  // Load customer risk when switching to credit
  useEffect(() => {
    if (step === 'credit_confirm' && saleData.customerPhone) {
      const risk = assessCustomerRisk(saleData.customerPhone, saleData.amount);
      setCustomerRisk(risk);
      
      // Set default due date based on payment duration
      const days = paymentDuration === '7days' ? 7 : paymentDuration === '2weeks' ? 14 : 30;
      const calculatedDueDate = new Date();
      calculatedDueDate.setDate(calculatedDueDate.getDate() + days);
      setDueDate(calculatedDueDate.toISOString().split('T')[0]);
    }
  }, [step, saleData.customerPhone, saleData.amount, paymentDuration]);

  // Mobile Money Payment Mutation
  const initiatePaymentMutation = useMutation({
    mutationFn: async ({ provider, phone }: { provider: PaymentProvider; phone: string }) => {
      const response = await apiRequest('/api/payments/mobile-money/initiate', 'POST', {
        provider,
        phoneNumber: phone,
        amount: saleData.amount,
        customerName: saleData.customerName,
        description: `Payment for ${saleData.productName}`,
        metadata: {
          productName: saleData.productName,
          customerPhone: saleData.customerPhone
        }
      });
      const data = await response.json();
      return data;
    },
    onSuccess: (data) => {
      setPaymentReference(data.reference);
      setStep('processing');
      pollPaymentStatus(data.reference);
    },
    onError: (error) => {
      toast({
        title: "Payment Initiation Failed",
        description: error instanceof Error ? error.message : "Could not start payment process",
        variant: "destructive",
      });
    },
  });

  // Record confirmed payment mutation
  const recordPaymentMutation = useMutation({
    mutationFn: async (paymentData: any) => {
      // 🎯 CRITICAL FIX 2: Use actual payment method from modal, not initial saleData.paymentType
      let endpoint = '/api/ledger/cash-sale'; // default to cash
      
      if (paymentData.method === 'credit') {
        endpoint = '/api/ledger/credit-sale';
      } else if (paymentData.method === 'mobile_money') {
        endpoint = '/api/ledger/cash-sale'; // mobile money is treated as cash sale
      }
      
      // Build payload based on payment method
      const basePayload = {
        customerName: saleData.customerName,
        customerPhone: saleData.customerPhone,
        amount: saleData.amount.toString(),
        description: `${saleData.productName} - ${saleData.description || 'Sale'}`,
        paymentMethod: paymentData.method,
        paymentReference: paymentData.reference || '',
        changeAmount: paymentData.changeAmount || 0
      };
      
      // Add credit-specific fields if it's a credit sale
      const payload = paymentData.method === 'credit' ? {
        ...basePayload,
        dueDate: paymentData.dueDate || dueDate,
        creditTerm: paymentData.creditTerm || paymentDuration,
        riskStatus: customerRisk?.status || 'unknown',
        riskAcknowledged: riskAcknowledged
      } : basePayload;
      
      return apiRequest(endpoint, 'POST', payload);
    },
    onSuccess: async (response) => {
      queryClient.invalidateQueries({ queryKey: ['/api/customers'] });
      queryClient.invalidateQueries({ queryKey: ['/api/payments/tracking'] });
      queryClient.invalidateQueries({ queryKey: ['/api/sales-analytics'] });
      
      // 🎯 SLICE 1: AUTO-GENERATE REFERENCE CODE AFTER SUCCESSFUL SALE
      try {
        const referenceResponse = await apiRequest('/api/references/auto-generate', 'POST', {
          customerPhone: saleData.customerPhone,
          productName: saleData.productName,
          amount: saleData.amount,
          paymentType: saleData.paymentType,
          context: 'sale_completion'
        });
        
        const referenceData = await referenceResponse.json();
        console.log('🎯 Auto-generated reference code:', referenceData.referenceCode);
        
        // Store reference code to show in success screen
        setPaymentReference(referenceData.referenceCode || '');
        
      } catch (error) {
        console.error('❌ Failed to generate reference code:', error);
        // Don't block the sale flow if reference generation fails
      }
      
      setStep('success');
      
      toast({
        title: "🎉 Sale Recorded!",
        description: "Payment confirmed and sale recorded successfully!",
      });

      setTimeout(() => {
        onPaymentConfirmed(response);
        onClose();
      }, 2000);
    },
    onError: (error) => {
      toast({
        title: "Error Recording Sale",
        description: "Payment received but sale recording failed. Please contact support.",
        variant: "destructive",
      });
    },
  });

  // Poll payment status for mobile money
  const pollPaymentStatus = async (reference: string) => {
    const maxAttempts = 30; // 5 minutes with 10s intervals
    let attempts = 0;

    const poll = async () => {
      try {
        const response = await apiRequest(`/api/payments/mobile-money/status/${reference}`, 'GET');
        const data = await response.json();
        
        if (data.status === 'completed') {
          setIsProcessing(false);
          toast({
            title: "Mobile Money Payment Successful!",
            description: "Payment has been confirmed",
          });
          
          // Record the sale with mobile money payment details
          recordPaymentMutation.mutate({
            method: 'mobile_money',
            provider: selectedProvider,
            reference: reference,
            phoneNumber: mobileMoneyPhone
          });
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
        setStep('mobile_money');
        toast({
          title: "Mobile Money Payment Failed",
          description: error instanceof Error ? error.message : "Payment could not be completed",
          variant: "destructive",
        });
      }
    };

    setTimeout(poll, 3000); // Start polling after 3 seconds
  };

  const handleMobileMoneyPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobileMoneyPhone.trim()) {
      toast({
        title: "Phone Number Required",
        description: "Please enter your mobile money phone number",
        variant: "destructive",
      });
      return;
    }
    
    setIsProcessing(true);
    initiatePaymentMutation.mutate({ 
      provider: selectedProvider, 
      phone: mobileMoneyPhone 
    });
  };

  const handleCashPayment = () => {
    if (cashReceived < saleData.amount) {
      toast({
        title: "Insufficient Cash",
        description: `Amount received (${formatCurrency(cashReceived)}) is less than sale amount (${formatCurrency(saleData.amount)})`,
        variant: "destructive",
      });
      return;
    }

    recordPaymentMutation.mutate({
      method: 'cash',
      cashReceived: cashReceived,
      changeAmount: changeAmount
    });
  };

  // 🎯 CRITICAL FIX 1: Check if risk confirmation is needed
  const handleCreditSale = () => {
    if (!customerRisk) return;
    
    const isRisky = customerRisk.status === 'declined' || 
                   (customerRisk.status === 'limited' && saleData.amount > customerRisk.maxCredit);
    
    if (isRisky && !riskAcknowledged) {
      setShowRiskConfirmation(true);
      return;
    }
    
    // Proceed with credit sale
    recordPaymentMutation.mutate({
      method: 'credit',
      dueDate: dueDate,
      creditTerm: paymentDuration,
      riskStatus: customerRisk.status,
      riskAcknowledged: riskAcknowledged
    });
  };
  
  const handleRiskAcknowledgment = () => {
    setRiskAcknowledged(true);
    setShowRiskConfirmation(false);
    
    // Proceed with the risky credit sale
    recordPaymentMutation.mutate({
      method: 'credit',
      dueDate: dueDate,
      creditTerm: paymentDuration,
      riskStatus: customerRisk?.status || 'unknown',
      riskAcknowledged: true
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-center flex-1">
              {step === 'method_selection' && 'Choose Payment Method'}
              {step === 'mobile_money' && 'Mobile Money Payment'}
              {step === 'cash_confirm' && 'Confirm Cash Payment'}
              {step === 'credit_confirm' && 'Confirm Credit Sale'}
              {step === 'risk_confirmation' && '⚠️ Risk Confirmation'}
              {step === 'processing' && 'Processing Payment'}
              {step === 'success' && 'Payment Successful!'}
            </DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0 text-gray-500 hover:text-gray-700"
              data-testid="close-payment-modal"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6 overflow-y-auto flex-1 px-1">
          {/* Amount Display */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Amount</p>
            <p className="text-3xl font-bold text-green-600">
              {formatCurrency(saleData.amount)}
            </p>
            <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
              <p className="text-xs text-gray-500">To: {saleData.customerName}</p>
              <p className="text-xs text-gray-500">For: {saleData.productName}</p>
            </div>
          </div>

          {/* Method Selection */}
          {step === 'method_selection' && (
            <div className="space-y-3">
              <Button
                onClick={() => setStep('cash_confirm')}
                className="w-full h-16 justify-start"
                variant="outline"
                data-testid="cash-payment-method"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                    <Banknote className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold">Cash Payment</p>
                    <p className="text-sm text-gray-500">Physical cash received</p>
                  </div>
                </div>
              </Button>

              <Button
                onClick={() => setStep('mobile_money')}
                className="w-full h-16 justify-start"
                variant="outline"
                data-testid="mobile-money-method"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Smartphone className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold">Mobile Money</p>
                    <p className="text-sm text-gray-500">MTN MoMo, Vodafone Cash</p>
                  </div>
                </div>
              </Button>

              <Button
                onClick={() => setStep('credit_confirm')}
                className="w-full h-16 justify-start"
                variant="outline"
                data-testid="credit-sale-method"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-orange-600" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold">Credit Sale</p>
                    <p className="text-sm text-gray-500">Customer pays later</p>
                  </div>
                </div>
              </Button>
            </div>
          )}

          {/* Mobile Money Payment */}
          {step === 'mobile_money' && (
            <form onSubmit={handleMobileMoneyPayment} className="space-y-4">
              <div className="space-y-2">
                <Label>Mobile Money Provider</Label>
                <Select value={selectedProvider} onValueChange={(value: PaymentProvider) => setSelectedProvider(value)}>
                  <SelectTrigger data-testid="provider-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(mobileMoneyProviders).map(([key, provider]) => (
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

              <div className="space-y-2">
                <Label htmlFor="momo-phone">Mobile Money Phone Number</Label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-input bg-gray-50 text-gray-500 text-sm">
                    +233
                  </span>
                  <Input
                    id="momo-phone"
                    type="tel"
                    placeholder="24 123 4567"
                    value={mobileMoneyPhone}
                    onChange={(e) => setMobileMoneyPhone(e.target.value)}
                    className="rounded-l-none"
                    data-testid="momo-phone-input"
                    required
                  />
                </div>
              </div>

              <div className="flex space-x-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setStep('method_selection')}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button 
                  type="submit" 
                  disabled={isProcessing} 
                  className="flex-1"
                  data-testid="initiate-payment-button"
                >
                  {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send Payment Request'}
                </Button>
              </div>
            </form>
          )}

          {/* Cash Payment Confirmation */}
          {step === 'cash_confirm' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="cash-received">Cash Received</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">GH₵</span>
                  <Input
                    id="cash-received"
                    type="number"
                    step="0.01"
                    min="0"
                    value={cashReceived}
                    onChange={(e) => setCashReceived(parseFloat(e.target.value) || 0)}
                    className="pl-12"
                    data-testid="cash-received-input"
                  />
                </div>
              </div>

              {changeAmount > 0 && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-yellow-600" />
                    <span className="font-medium text-yellow-800 dark:text-yellow-200">Change to Give</span>
                  </div>
                  <div className="text-2xl font-bold text-yellow-700 dark:text-yellow-300 mt-1">
                    {formatCurrency(changeAmount)}
                  </div>
                </div>
              )}

              <div className="flex space-x-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setStep('method_selection')}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button 
                  onClick={handleCashPayment}
                  disabled={recordPaymentMutation.isPending}
                  className="flex-1"
                  data-testid="confirm-cash-payment"
                >
                  {recordPaymentMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm Cash Payment'}
                </Button>
              </div>
            </div>
          )}

          {/* Credit Sale Confirmation */}
          {step === 'credit_confirm' && !saleData.customerPhone && (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto">
                <CreditCard className="w-8 h-8 text-orange-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Customer Required</h3>
                <p className="text-gray-600 mb-4">
                  You need to select a customer before processing a credit sale. This helps us assess their creditworthiness and payment history.
                </p>
              </div>
              <Button 
                onClick={() => setStep('method_selection')}
                className="w-full"
                data-testid="back-to-payment-methods"
              >
                Back to Payment Methods
              </Button>
            </div>
          )}

          {/* Risk Confirmation Dialog - 🎯 CRITICAL FIX 1 */}
          {showRiskConfirmation && customerRisk && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-8 h-8 text-red-600" />
                </div>
                <h3 className="text-xl font-bold text-red-800 mb-2">
                  ⚠️ HIGH RISK CREDIT SALE
                </h3>
                <p className="text-gray-600 mb-6">
                  This customer has been flagged as high risk. Please review the details below.
                </p>
              </div>

              {/* Risk Details */}
              <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-red-600" />
                    <span className="font-medium text-red-800">
                      Credit Risk Assessment
                    </span>
                  </div>
                  <Badge className="bg-red-100 text-red-800">
                    {customerRisk.status.toUpperCase()}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-red-600 mb-1">Trust Score</div>
                    <div className="font-bold text-red-700">
                      {customerRisk.trustScore}/100
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-red-600 mb-1">Credit Limit</div>
                    <div className="font-bold text-red-700">
                      {formatCurrency(customerRisk.maxCredit)}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-sm text-red-700">
                  <div>
                    <strong>Payment History:</strong> {customerRisk.paymentHistory}
                  </div>
                  <div>
                    <strong>Last Activity:</strong> {customerRisk.lastPayment}
                  </div>
                </div>

                {saleData.amount > customerRisk.maxCredit && (
                  <div className="bg-red-100 border border-red-300 rounded-lg p-3">
                    <div className="text-red-800 text-sm">
                      <strong>⚠️ EXCEEDS CREDIT LIMIT</strong><br/>
                      Sale amount ({formatCurrency(saleData.amount)}) is {formatCurrency(saleData.amount - customerRisk.maxCredit)} over their limit.
                    </div>
                  </div>
                )}

                {customerRisk.status === 'declined' && (
                  <div className="bg-red-100 border border-red-300 rounded-lg p-3">
                    <div className="text-red-800 text-sm">
                      <strong>🚫 DECLINED FOR CREDIT</strong><br/>
                      This customer has been declined for credit sales due to poor payment history.
                    </div>
                  </div>
                )}
              </div>

              {/* Seller Acknowledgment */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                  <span className="font-medium text-yellow-800">
                    Seller Acknowledgment Required
                  </span>
                </div>
                <p className="text-sm text-yellow-700 mb-4">
                  By proceeding, you acknowledge that you understand the payment risks and agree to take responsibility for this credit sale. Consider:
                </p>
                <ul className="text-sm text-yellow-700 space-y-1 mb-4">
                  <li>• Customer may delay or default on payment</li>
                  <li>• You may need to follow up multiple times for collection</li>
                  <li>• Consider requesting partial payment upfront</li>
                  <li>• Document this transaction carefully</li>
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowRiskConfirmation(false);
                    setRiskAcknowledged(false);
                  }}
                  className="flex-1"
                  data-testid="cancel-risky-credit"
                >
                  Cancel Credit Sale
                </Button>
                <Button 
                  onClick={handleRiskAcknowledgment}
                  disabled={recordPaymentMutation.isPending}
                  className="flex-1 bg-red-600 hover:bg-red-700"
                  data-testid="confirm-risky-credit"
                >
                  {recordPaymentMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'I Acknowledge - Proceed'
                  )}
                </Button>
              </div>
            </div>
          )}

          {step === 'credit_confirm' && saleData.customerPhone && customerRisk && !showRiskConfirmation && (
            <div className="space-y-4">
              {/* Customer Credit Assessment */}
              <div className={`border rounded-lg p-4 ${
                customerRisk.status === 'approved' ? 'bg-green-50 border-green-200' :
                customerRisk.status === 'limited' ? 'bg-yellow-50 border-yellow-200' :
                'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <CreditCard className={`w-5 h-5 ${
                      customerRisk.status === 'approved' ? 'text-green-600' :
                      customerRisk.status === 'limited' ? 'text-yellow-600' :
                      'text-red-600'
                    }`} />
                    <span className={`font-medium ${
                      customerRisk.status === 'approved' ? 'text-green-800' :
                      customerRisk.status === 'limited' ? 'text-yellow-800' :
                      'text-red-800'
                    }`}>
                      Customer Credit Assessment
                    </span>
                  </div>
                  <Badge className={
                    customerRisk.status === 'approved' ? 'bg-green-100 text-green-800' :
                    customerRisk.status === 'limited' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }>
                    {customerRisk.status.toUpperCase()}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <div className="text-xs text-gray-600 mb-1">Trust Score</div>
                    <div className={`font-semibold ${
                      customerRisk.trustScore >= 70 ? 'text-green-600' :
                      customerRisk.trustScore >= 50 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {customerRisk.trustScore}/100
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600 mb-1">Max Credit</div>
                    <div className="font-semibold text-gray-800">
                      {formatCurrency(customerRisk.maxCredit)}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className={
                    customerRisk.status === 'approved' ? 'text-green-700' :
                    customerRisk.status === 'limited' ? 'text-yellow-700' :
                    'text-red-700'
                  }>
                    <strong>Payment History:</strong> {customerRisk.paymentHistory}
                  </div>
                  <div className="text-gray-600">
                    <strong>Last Activity:</strong> {customerRisk.lastPayment}
                  </div>
                </div>

                {/* Credit Risk Warnings */}
                {customerRisk.status === 'declined' && (
                  <div className="mt-3 p-3 bg-red-100 border border-red-200 rounded-lg">
                    <div className="flex items-center gap-2 text-red-800">
                      <AlertCircle className="w-4 h-4" />
                      <strong>⚠️ CREDIT NOT RECOMMENDED</strong>
                    </div>
                    <p className="text-sm text-red-700 mt-1">
                      This customer has a high risk profile. Consider requesting cash payment.
                    </p>
                  </div>
                )}

                {customerRisk.status === 'limited' && saleData.amount > customerRisk.maxCredit && (
                  <div className="mt-3 p-3 bg-yellow-100 border border-yellow-200 rounded-lg">
                    <div className="flex items-center gap-2 text-yellow-800">
                      <AlertCircle className="w-4 h-4" />
                      <strong>EXCEEDS CREDIT LIMIT</strong>
                    </div>
                    <p className="text-sm text-yellow-700 mt-1">
                      Sale amount ({formatCurrency(saleData.amount)}) exceeds customer's credit limit ({formatCurrency(customerRisk.maxCredit)})
                    </p>
                  </div>
                )}

                {customerRisk.status === 'approved' && (
                  <div className="mt-3 p-2 bg-green-100 border border-green-200 rounded-lg">
                    <div className="text-sm text-green-700">
                      ✅ <strong>Safe for credit up to {formatCurrency(customerRisk.maxCredit)}</strong>
                    </div>
                  </div>
                )}
              </div>

              {/* Payment Terms Selection - Always show but indicate if declined */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                {customerRisk.status === 'declined' && (
                  <div className="mb-4 p-3 bg-red-100 border border-red-200 rounded-lg">
                    <div className="text-red-800 text-sm">
                      <strong>⚠️ Credit Sale Not Recommended</strong><br/>
                      This customer has been declined for credit sales due to payment history.
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-2 mb-4">
                  <Clock className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-blue-800">When should they pay?</span>
                </div>
                
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {durationOptions.map((duration) => (
                    <div
                      key={duration.value}
                      className={`p-3 border-2 rounded-xl cursor-pointer transition-all text-center hover:shadow-md ${
                        paymentDuration === duration.value
                          ? 'border-orange-500 bg-orange-50 text-orange-700 shadow-md' 
                          : 'border-blue-200 hover:border-blue-300 bg-white'
                      }`}
                      onClick={() => {
                        setPaymentDuration(duration.value);
                        if (duration.value !== 'custom') {
                          const days = duration.value === '7days' ? 7 : duration.value === '2weeks' ? 14 : 30;
                          const calculatedDueDate = new Date();
                          calculatedDueDate.setDate(calculatedDueDate.getDate() + days);
                          setDueDate(calculatedDueDate.toISOString().split('T')[0]);
                        }
                      }}
                      data-testid={`duration-${duration.value}`}
                    >
                      <div className="font-medium text-sm">{duration.label}</div>
                      {duration.popular && (
                        <div className="text-xs text-orange-600 mt-1">Popular</div>
                      )}
                    </div>
                  ))}
                </div>
                
                {paymentDuration === 'custom' && customerRisk.status !== 'declined' && (
                  <Input
                    type="date"
                    value={customDate}
                    onChange={(e) => {
                      setCustomDate(e.target.value);
                      setDueDate(e.target.value);
                    }}
                    className="h-12 text-lg border-2 rounded-xl mb-3"
                    min={new Date().toISOString().split('T')[0]}
                    data-testid="custom-date-picker"
                  />
                )}

                <div className="text-sm text-blue-700 bg-blue-100 p-3 rounded-lg">
                  <strong>Payment Due:</strong> {new Date(dueDate).toLocaleDateString('en-GB', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </div>
              </div>

              <div className="flex space-x-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setStep('method_selection')}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button 
                  onClick={() => {
                    recordPaymentMutation.mutate({
                      method: 'credit',
                      dueDate: dueDate,
                      creditTerm: paymentDuration
                    });
                  }}
                  disabled={recordPaymentMutation.isPending}
                  className={`flex-1 ${
                    customerRisk.status === 'declined' 
                      ? 'bg-red-600 hover:bg-red-700 text-white' 
                      : (customerRisk.status === 'limited' && saleData.amount > customerRisk.maxCredit)
                        ? 'bg-amber-600 hover:bg-amber-700 text-white'
                        : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                  data-testid="confirm-credit-sale"
                >
                  {recordPaymentMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : customerRisk.status === 'declined' ? (
                    '⚠️ Proceed Anyway (High Risk)'
                  ) : (customerRisk.status === 'limited' && saleData.amount > customerRisk.maxCredit) ? (
                    '⚠️ Proceed Anyway (Over Limit)'
                  ) : (
                    `✅ Confirm Credit Sale - Due ${new Date(dueDate).toLocaleDateString()}`
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Processing State */}
          {step === 'processing' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Processing Payment</h3>
              <p className="text-sm text-gray-600 mb-4">
                Please check your phone for the mobile money prompt
              </p>
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  Dial {mobileMoneyProviders[selectedProvider].shortCode} and approve the payment request
                </p>
              </div>
            </div>
          )}

          {/* Success State */}
          {step === 'success' && (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-green-800 mb-2">Payment Successful!</h3>
              <p className="text-sm text-gray-600 mb-6">
                Sale recorded • Customer profile updated • SMS sent
              </p>

              {/* 🎯 SLICE 3: Display Generated Reference Code */}
              {paymentReference && (
                <div className="bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl p-6 mb-6 shadow-lg">
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <MessageSquare className="w-5 h-5" />
                    <span className="font-semibold text-lg">Viral Reference Code Generated!</span>
                  </div>
                  
                  <div className="bg-white/20 rounded-lg p-4 mb-4">
                    <div className="text-2xl font-mono font-bold tracking-wider text-center">
                      {paymentReference}
                    </div>
                  </div>
                  
                  <div className="text-sm opacity-90 space-y-2">
                    <p>✅ <strong>SMS sent to {saleData.customerPhone}</strong></p>
                    <p>🎯 Customer can share this code with friends</p>
                    <p>🔄 You earn credit when friends use this code</p>
                  </div>
                  
                  <div className="mt-4 p-3 bg-white/10 rounded-lg">
                    <p className="text-xs font-medium">
                      💡 Your customer received: "Thanks for buying {saleData.productName}! Share code <strong>{paymentReference}</strong> with friends for great deals!"
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 rounded-lg p-3">
                  <div className="flex items-center justify-center gap-2">
                    <Receipt className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-700 dark:text-green-300">Receipt generated for customer</span>
                  </div>
                </div>
                
                {paymentReference && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-center justify-center gap-2">
                      <Smartphone className="w-4 h-4 text-blue-600" />
                      <span className="text-sm text-blue-700 dark:text-blue-300">Viral growth activated - Customer can share code</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}