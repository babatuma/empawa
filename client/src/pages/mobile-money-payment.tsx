import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { CreditCard, Smartphone, Clock, CheckCircle, XCircle, AlertCircle, History } from 'lucide-react';

interface PaymentProvider {
  id: string;
  name: string;
  description: string;
  logo: string;
  isActive: boolean;
  minAmount: number;
  maxAmount: number;
  currency: string;
}

interface MoMoTransaction {
  id: number;
  provider: string;
  amount: string;
  phoneNumber: string;
  reference: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  requestedAt: string;
  completedAt?: string;
  failureReason?: string;
}

export default function MobileMoneyPayment() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedProvider, setSelectedProvider] = useState<string>('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('Empawa Test Payment');
  const [currentTransactionId, setCurrentTransactionId] = useState<number | null>(null);

  // Fetch available payment providers
  const { data: providers, isLoading: providersLoading } = useQuery<{ providers: PaymentProvider[] }>({
    queryKey: ['/api/payments/mobile-money/providers']
  });

  // Fetch payment transaction history
  const { data: transactionHistory, isLoading: historyLoading } = useQuery<{
    transactions: MoMoTransaction[];
    summary: {
      totalTransactions: number;
      completedTransactions: number;
      totalAmount: string;
      currency: string;
    };
  }>({
    queryKey: ['/api/payments/mobile-money/history']
  });

  // Initiate payment mutation
  const initiatePayment = useMutation({
    mutationFn: async (paymentData: {
      provider: string;
      phoneNumber: string;
      amount: string;
      description: string;
    }) => {
      return await apiRequest('/api/payments/mobile-money/initiate', {
        method: 'POST',
        body: paymentData,
      }) as any;
    },
    onSuccess: (data) => {
      if (data.success) {
        setCurrentTransactionId(data.transactionId);
        toast({
          title: "Payment Initiated! 📱",
          description: `Check your phone for ${data.provider.replace('_', ' ').toUpperCase()} payment prompt`,
          variant: "default"
        });
        // Start checking payment status
        setTimeout(() => {
          checkTransactionStatus();
        }, 3000);
      } else {
        toast({
          title: "Payment Failed 😞",
          description: data.message,
          variant: "destructive"
        });
      }
      queryClient.invalidateQueries({ queryKey: ['/api/payments/mobile-money/history'] });
    },
    onError: (error: any) => {
      toast({
        title: "Payment Error",
        description: error.message || 'Failed to initiate payment',
        variant: "destructive"
      });
    }
  });

  // Check transaction status mutation
  const { mutate: checkTransactionStatus } = useMutation({
    mutationFn: async () => {
      if (!currentTransactionId) return null;
      return await apiRequest(`/api/payments/mobile-money/${currentTransactionId}/status`) as any;
    },
    onSuccess: (data) => {
      if (data?.transaction) {
        const transaction = data.transaction;
        if (transaction.status === 'completed') {
          toast({
            title: "Payment Successful! ✅",
            description: `GHS ${transaction.amount} payment completed`,
            variant: "default"
          });
          setCurrentTransactionId(null);
        } else if (transaction.status === 'failed') {
          toast({
            title: "Payment Failed ❌",
            description: transaction.failureReason || 'Payment was declined',
            variant: "destructive"
          });
          setCurrentTransactionId(null);
        } else {
          // Still pending, check again in 5 seconds
          setTimeout(() => {
            checkTransactionStatus();
          }, 5000);
        }
        queryClient.invalidateQueries({ queryKey: ['/api/payments/mobile-money/history'] });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedProvider || !phoneNumber || !amount || !description) {
      toast({
        title: "Missing Information",
        description: "Please fill in all payment details",
        variant: "destructive"
      });
      return;
    }

    const selectedProviderData = providers?.providers.find(p => p.id === selectedProvider);
    if (!selectedProviderData) {
      toast({
        title: "Invalid Provider",
        description: "Please select a valid payment provider",
        variant: "destructive"
      });
      return;
    }

    const amountNum = parseFloat(amount);
    if (amountNum < selectedProviderData.minAmount || amountNum > selectedProviderData.maxAmount) {
      toast({
        title: "Invalid Amount",
        description: `Amount must be between GHS ${selectedProviderData.minAmount} and GHS ${selectedProviderData.maxAmount}`,
        variant: "destructive"
      });
      return;
    }

    initiatePayment.mutate({
      provider: selectedProvider,
      phoneNumber,
      amount,
      description
    });
  };

  const formatPhoneNumber = (phone: string) => {
    // Auto-format Ghana phone numbers
    let formatted = phone.replace(/\D/g, '');
    if (formatted.startsWith('233')) {
      formatted = '+' + formatted;
    } else if (formatted.startsWith('0')) {
      formatted = '+233' + formatted.substring(1);
    } else if (!formatted.startsWith('+233')) {
      formatted = '+233' + formatted;
    }
    return formatted;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'processing':
        return <Clock className="w-4 h-4 text-blue-600 animate-spin" />;
      case 'pending':
        return <AlertCircle className="w-4 h-4 text-yellow-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'failed':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'processing':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 pb-32 max-w-4xl">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          Mobile Money Payment 💳
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Pay securely with MTN MoMo, Vodafone Cash, or AirtelTigo Money
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Payment Form */}
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Make Payment
            </CardTitle>
            <CardDescription>
              Choose your mobile money provider and enter payment details
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Payment Provider Selection */}
              <div className="space-y-2">
                <Label htmlFor="provider">Payment Provider</Label>
                <Select 
                  value={selectedProvider} 
                  onValueChange={setSelectedProvider}
                  disabled={providersLoading}
                  data-testid="select-payment-provider"
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select mobile money provider" />
                  </SelectTrigger>
                  <SelectContent>
                    {providers?.providers.map((provider) => (
                      <SelectItem 
                        key={provider.id} 
                        value={provider.id}
                        disabled={!provider.isActive}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{provider.logo}</span>
                          <div>
                            <div className="font-medium">{provider.name}</div>
                            <div className="text-xs text-gray-500">
                              {provider.description}
                            </div>
                          </div>
                          {!provider.isActive && (
                            <Badge variant="outline" className="ml-auto">
                              Coming Soon
                            </Badge>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Phone Number */}
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+233XXXXXXXXX"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(formatPhoneNumber(e.target.value))}
                  className="font-mono"
                  data-testid="input-phone-number"
                />
                <p className="text-sm text-gray-500">
                  Ghana phone number linked to your mobile money account
                </p>
              </div>

              {/* Amount */}
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (GHS)</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="0.00"
                  min="1"
                  max="5000"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  data-testid="input-payment-amount"
                />
                {selectedProvider && providers && (
                  <p className="text-sm text-gray-500">
                    Min: GHS {providers.providers.find(p => p.id === selectedProvider)?.minAmount} - 
                    Max: GHS {providers.providers.find(p => p.id === selectedProvider)?.maxAmount}
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="Payment description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  data-testid="input-payment-description"
                />
              </div>

              {/* Submit Button */}
              <Button 
                type="submit" 
                className="w-full" 
                disabled={initiatePayment.isPending || currentTransactionId !== null}
                data-testid="button-initiate-payment"
              >
                {initiatePayment.isPending ? (
                  <>
                    <Clock className="w-4 h-4 mr-2 animate-spin" />
                    Initiating Payment...
                  </>
                ) : currentTransactionId ? (
                  <>
                    <Smartphone className="w-4 h-4 mr-2 animate-pulse" />
                    Check Your Phone
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4 mr-2" />
                    Pay Now
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Transaction History */}
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="w-5 h-5" />
              Transaction History
            </CardTitle>
            <CardDescription>
              Your recent mobile money payments
            </CardDescription>
          </CardHeader>
          <CardContent>
            {historyLoading ? (
              <div className="text-center py-8">
                <Clock className="w-8 h-8 mx-auto animate-spin text-gray-400 mb-4" />
                <p className="text-gray-500">Loading transactions...</p>
              </div>
            ) : transactionHistory?.transactions.length ? (
              <div className="space-y-4">
                {/* Summary Stats */}
                <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {transactionHistory.summary.totalTransactions}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">
                      Total Payments
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      GHS {transactionHistory.summary.totalAmount}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">
                      Total Amount
                    </div>
                  </div>
                </div>

                {/* Transaction List */}
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {transactionHistory.transactions.map((transaction) => (
                    <div 
                      key={transaction.id} 
                      className="p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
                      data-testid={`transaction-${transaction.id}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(transaction.status)}
                          <Badge className={getStatusColor(transaction.status)}>
                            {transaction.status.toUpperCase()}
                          </Badge>
                        </div>
                        <div className="text-lg font-bold">
                          GHS {transaction.amount}
                        </div>
                      </div>
                      
                      <div className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                        <div>Provider: {transaction.provider.replace('_', ' ').toUpperCase()}</div>
                        <div>Phone: {transaction.phoneNumber}</div>
                        <div>Reference: {transaction.reference}</div>
                        <div>Date: {new Date(transaction.requestedAt).toLocaleString()}</div>
                        {transaction.failureReason && (
                          <div className="text-red-600">Reason: {transaction.failureReason}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <CreditCard className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">No transactions yet</p>
                <p className="text-sm text-gray-400">Make your first mobile money payment above</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}