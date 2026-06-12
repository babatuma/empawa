import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CleanPaymentModal } from './CleanPaymentModal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { usePOSCart, POSCustomer } from '@/hooks/usePOSCart';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  User, 
  Phone, 
  CreditCard, 
  Banknote, 
  Smartphone,
  Receipt,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';

interface POSTransactionProps {
  className?: string;
  isTabletMode?: boolean; // Enhanced responsive layout control
  screenSize?: string; // Screen size detection for adaptive UI
}

interface Receipt {
  id: string;
  customerName: string;
  customerPhone: string;
  items: any[];
  subtotal: number;
  paymentMethod: string;
  timestamp: string;
}

export function POSTransactionInterface({ 
  className = '',
  isTabletMode = false,
  screenSize = 'mobile'
}: POSTransactionProps) {
  const {
    cartItems,
    currentCustomer,
    totalItems,
    subtotal,
    hasCreditItems,
    customerRequired,
    canCheckout,
    updateQuantity,
    removeItem,
    clearCart,
    setCustomer,
    clearCustomer,
    prepareTransaction,
  } = usePOSCart();


  const [showCustomerDialog, setShowCustomerDialog] = useState(false);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [showCleanPayment, setShowCleanPayment] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '' });
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'credit' | 'mobile_money'>('cash');
  const [paymentProvider, setPaymentProvider] = useState<'mtn_momo' | 'vodafone_cash'>('mtn_momo');
  const [creditTerms, setCreditTerms] = useState<{days: number, interestRate: number}>({ days: 14, interestRate: 0.05 });
  const [showReceipt, setShowReceipt] = useState<Receipt | null>(null);
  const { toast } = useToast();

  // Mock customers for demo - would come from API
  const mockCustomers: POSCustomer[] = [
    { id: 1, name: 'Afia Mensah', phone: '+233241001001', creditLimit: 200, currentBalance: 50, trustScore: 8.5 },
    { id: 2, name: 'Kofi Asante', phone: '+233541002002', creditLimit: 150, currentBalance: 25, trustScore: 9.0 },
    { id: 3, name: 'Akosua Boateng', phone: '+233201003003', creditLimit: 300, currentBalance: 100, trustScore: 7.8 },
  ];

  const processTransaction = useMutation({
    mutationFn: async (transactionData: any) => {
      return await apiRequest('/api/pos/transactions', 'POST', transactionData);
    },
    onSuccess: (result: any) => {
      const receipt: Receipt = {
        id: result.id || 'unknown',
        customerName: currentCustomer?.name || 'Walk-in Customer',
        customerPhone: currentCustomer?.phone || '',
        items: cartItems,
        subtotal,
        paymentMethod,
        timestamp: new Date().toISOString(),
      };
      
      setShowReceipt(receipt);
      setShowPaymentDialog(false);
      clearCart();
      
      toast({
        title: "Transaction Complete!",
        description: `Sale completed - GH₵${subtotal.toFixed(2)}`,
        duration: 4000,
      });
    },
    onError: (error) => {
      toast({
        title: "Transaction Failed",
        description: "Unable to process transaction. Please try again.",
        variant: "destructive",
        duration: 4000,
      });
    },
  });

  const handleSelectCustomer = (customer: POSCustomer) => {
    setCustomer(customer);
    setShowCustomerDialog(false);
  };

  const handleAddNewCustomer = () => {
    if (!newCustomer.name || !newCustomer.phone) {
      toast({
        title: "Missing Information",
        description: "Please enter customer name and phone number",
        variant: "destructive",
      });
      return;
    }

    const customer: POSCustomer = {
      name: newCustomer.name,
      phone: newCustomer.phone,
    };

    setCustomer(customer);
    setNewCustomer({ name: '', phone: '' });
    setShowCustomerDialog(false);
  };

  const handleCheckout = () => {
    if (!canCheckout) {
      toast({
        title: "Cannot Proceed",
        description: customerRequired ? "Please select a customer for credit sales" : "Cart is empty",
        variant: "destructive",
      });
      return;
    }

    setShowCleanPayment(true);
  };

  const handleProcessPayment = () => {
    try {
      const transaction = prepareTransaction(paymentMethod, paymentProvider);
      processTransaction.mutate(transaction);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Cart Header - Simple and Reliable */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-200 bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShoppingCart className="w-6 h-6 text-gray-900" />
              <h2 className="font-bold text-xl text-gray-900">Current Transaction</h2>
              {totalItems > 0 && (
                <span className="bg-blue-100 text-blue-800 text-sm font-semibold px-3 py-1 rounded border border-blue-200">
                  {totalItems} {totalItems === 1 ? 'item' : 'items'}
                </span>
              )}
            </div>
            {totalItems > 0 && (
              <Button variant="ghost" size="sm" onClick={clearCart} className="h-9 px-3 text-red-600 hover:bg-red-50 hover:text-red-700 font-medium">
                Clear
              </Button>
            )}
          </div>
        </div>
        
        {/* Cart Items */}
        <CardContent className="p-0">
          {cartItems.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No items in transaction</p>
              <p className="text-sm">Add products from the catalog</p>
            </div>
          ) : (
            cartItems.map((item) => {
              return (
                <div key={`${item.productId}-${item.priceType}`} className="flex items-center gap-4 p-4 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
                {/* Product Name - Essential Info Only */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 dark:text-white text-base truncate">{item.name}</h4>
                </div>
                
                {/* Quantity Controls - Secondary Action */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => updateQuantity(item.productId, item.priceType, item.quantity - 1)}
                    className="h-11 w-11 p-0 hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    <Minus className="w-5 h-5" />
                  </Button>
                  
                  <div className="w-16 h-11 flex items-center justify-center font-semibold text-lg text-gray-900 dark:text-white">
                    {item.quantity}
                  </div>
                  
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => updateQuantity(item.productId, item.priceType, item.quantity + 1)}
                    className="h-11 w-11 p-0 hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    <Plus className="w-5 h-5" />
                  </Button>
                </div>
                
                {/* Line Total - Primary Info */}
                <div className="text-right flex-shrink-0 min-w-[90px]">
                  <div className="font-semibold text-xl text-gray-900 dark:text-white">
                    {formatCurrency(item.lineTotal)}
                  </div>
                </div>
                
                {/* Remove Action - Tertiary */}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => removeItem(item.productId, item.priceType)}
                  className="h-11 w-11 p-0 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex-shrink-0"
                >
                  <Trash2 className="w-5 h-5" />
                </Button>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Customer Selection */}
      {totalItems > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <User className="w-4 h-4" />
              Customer {customerRequired && <span className="text-red-500">*</span>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {currentCustomer ? (
              <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div>
                  <p className="font-medium">{currentCustomer.name}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{currentCustomer.phone}</p>
                  {currentCustomer.trustScore && (
                    <p className="text-xs text-green-600">Trust Score: {currentCustomer.trustScore}/10</p>
                  )}
                </div>
                <Button variant="outline" size="sm" onClick={clearCustomer}>
                  Change
                </Button>
              </div>
            ) : (
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => setShowCustomerDialog(true)}
              >
                <User className="w-4 h-4 mr-2" />
                {customerRequired ? 'Select Customer (Required)' : 'Select Customer (Optional)'}
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Transaction Summary & Checkout */}
      {totalItems > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-3">
              <div className="flex justify-between text-lg font-bold">
                <span>Total:</span>
                <span className="text-green-600">{formatCurrency(subtotal)}</span>
              </div>
              
              {hasCreditItems && (
                <div className="flex items-center gap-2 text-amber-600 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  <span>Credit sale - customer verification required</span>
                </div>
              )}
              
              <Button 
                size="lg" 
                className="w-full h-14 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                onClick={handleCheckout}
                disabled={!canCheckout}
                data-testid="button-checkout"
              >
                <CreditCard className="w-5 h-5 mr-3" />
                <div className="flex flex-col items-start">
                  <span>Proceed to Payment</span>
                  <span className="text-xs text-green-100 font-normal">{formatCurrency(subtotal)} • {totalItems} items</span>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Clean Payment Modal */}
      <CleanPaymentModal
        isOpen={showCleanPayment}
        onClose={() => setShowCleanPayment(false)}
        amount={subtotal}
        onPaymentComplete={(method, provider, customerInfo) => {
          console.log('Payment completed:', { method, provider, customerInfo });
          
          // Update the transaction with payment details
          try {
            const transaction = prepareTransaction(
              method as 'cash' | 'credit' | 'mobile_money',
              provider as 'mtn_momo' | 'vodafone_cash'
            );
            
            // Add customer info from modal if provided
            if (customerInfo) {
              transaction.customerPhone = customerInfo.phone || transaction.customerPhone;
              transaction.customerName = customerInfo.name || transaction.customerName;
            }
            
            processTransaction.mutate(transaction);
          } catch (error) {
            toast({
              title: "Error",
              description: error instanceof Error ? error.message : "Unknown error",
              variant: "destructive",
            });
          }
        }}
        isProcessing={processTransaction.isPending}
      />

      {/* Customer Selection Dialog */}
      <Dialog open={showCustomerDialog} onOpenChange={setShowCustomerDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Select Customer</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Existing Customers */}
            <div className="space-y-2">
              <Label>Recent Customers</Label>
              {mockCustomers.map((customer) => (
                <Button
                  key={customer.id}
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => handleSelectCustomer(customer)}
                >
                  <User className="w-4 h-4 mr-2" />
                  <div className="text-left">
                    <div>{customer.name}</div>
                    <div className="text-xs text-gray-500">{customer.phone}</div>
                  </div>
                </Button>
              ))}
            </div>
            
            {/* Add New Customer */}
            <div className="space-y-3 border-t pt-4">
              <Label>Add New Customer</Label>
              <Input
                placeholder="Customer Name"
                value={newCustomer.name}
                onChange={(e) => setNewCustomer(prev => ({ ...prev, name: e.target.value }))}
              />
              <Input
                placeholder="Phone Number (+233...)"
                value={newCustomer.phone}
                onChange={(e) => setNewCustomer(prev => ({ ...prev, phone: e.target.value }))}
              />
              <Button onClick={handleAddNewCustomer} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Customer
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Ghana Mobile Money Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-center text-2xl font-semibold">
              Complete Payment
            </DialogTitle>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-1">
                {formatCurrency(subtotal)}
              </div>
              <div className="text-sm text-gray-500">
                {totalItems} {totalItems === 1 ? 'item' : 'items'} • {currentCustomer?.name || 'Walk-in Customer'}
              </div>
            </div>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Payment Method Cards */}
            <div className="space-y-3">
              <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Choose payment method
              </Label>
              
              <div className="grid gap-3">
                {/* Cash Payment Card */}
                <div
                  className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-md ${
                    paymentMethod === 'cash'
                      ? 'border-green-500 bg-green-50 dark:bg-green-950 shadow-sm'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                  onClick={() => setPaymentMethod('cash')}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      paymentMethod === 'cash' ? 'bg-green-100 dark:bg-green-900' : 'bg-gray-100 dark:bg-gray-800'
                    }`}>
                      <Banknote className={`w-5 h-5 ${
                        paymentMethod === 'cash' ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 dark:text-gray-100">Cash Payment</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">Immediate cash transaction</div>
                    </div>
                    {paymentMethod === 'cash' && (
                      <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                    )}
                  </div>
                </div>

                {/* Mobile Money Card */}
                <div
                  className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-md ${
                    paymentMethod === 'mobile_money'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950 shadow-sm'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                  onClick={() => setPaymentMethod('mobile_money')}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      paymentMethod === 'mobile_money' ? 'bg-blue-100 dark:bg-blue-900' : 'bg-gray-100 dark:bg-gray-800'
                    }`}>
                      <Smartphone className={`w-5 h-5 ${
                        paymentMethod === 'mobile_money' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 dark:text-gray-100">Mobile Money</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">MTN MoMo • Vodafone Cash</div>
                    </div>
                    {paymentMethod === 'mobile_money' && (
                      <CheckCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    )}
                  </div>
                </div>

                {/* Credit Payment Card */}
                {hasCreditItems && (
                  <div
                    className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-md ${
                      paymentMethod === 'credit'
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-950 shadow-sm'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                    onClick={() => setPaymentMethod('credit')}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        paymentMethod === 'credit' ? 'bg-amber-100 dark:bg-amber-900' : 'bg-gray-100 dark:bg-gray-800'
                      }`}>
                        <CreditCard className={`w-5 h-5 ${
                          paymentMethod === 'credit' ? 'text-amber-600 dark:text-amber-400' : 'text-gray-600 dark:text-gray-400'
                        }`} />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900 dark:text-gray-100">Credit Sale</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {creditTerms.days} days • {(creditTerms.interestRate * 100).toFixed(1)}% interest
                        </div>
                      </div>
                      {paymentMethod === 'credit' && (
                        <CheckCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Money Provider Selection */}
            {paymentMethod === 'mobile_money' && (
              <div className="space-y-3 animate-in slide-in-from-top-2 duration-300">
                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Select provider
                </Label>
                <div className="grid grid-cols-2 gap-3">
                  <div
                    className={`p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                      paymentProvider === 'mtn_momo'
                        ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-950'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                    }`}
                    onClick={() => setPaymentProvider('mtn_momo')}
                  >
                    <div className="text-center">
                      <div className="font-medium text-sm">MTN</div>
                      <div className="text-xs text-gray-500">Mobile Money</div>
                    </div>
                  </div>
                  <div
                    className={`p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                      paymentProvider === 'vodafone_cash'
                        ? 'border-red-500 bg-red-50 dark:bg-red-950'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                    }`}
                    onClick={() => setPaymentProvider('vodafone_cash')}
                  >
                    <div className="text-center">
                      <div className="font-medium text-sm">Vodafone</div>
                      <div className="text-xs text-gray-500">Cash</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Credit Terms Selection */}
            {paymentMethod === 'credit' && (
              <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Payment terms
                </Label>
                
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { days: 7, rate: 0.02, label: "7 Days", desc: "2% interest" },
                    { days: 14, rate: 0.05, label: "14 Days", desc: "5% interest" },
                    { days: 30, rate: 0.10, label: "30 Days", desc: "10% interest" }
                  ].map((term) => (
                    <div
                      key={term.days}
                      className={`p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                        creditTerms.days === term.days
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-950'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                      }`}
                      onClick={() => setCreditTerms({ days: term.days, interestRate: term.rate })}
                    >
                      <div className="text-center">
                        <div className="font-medium text-sm">{term.label}</div>
                        <div className="text-xs text-gray-500">{term.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Credit Summary */}
                <div className="p-3 bg-amber-50 dark:bg-amber-950 rounded-lg border border-amber-200 dark:border-amber-800">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Amount:</span>
                      <span className="font-medium">{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Interest ({(creditTerms.interestRate * 100).toFixed(1)}%):</span>
                      <span className="font-medium">{formatCurrency(subtotal * creditTerms.interestRate)}</span>
                    </div>
                    <div className="flex justify-between border-t pt-2 border-amber-200 dark:border-amber-700">
                      <span className="font-semibold text-amber-800 dark:text-amber-200">Total Due:</span>
                      <span className="font-bold text-amber-800 dark:text-amber-200">{formatCurrency(subtotal * (1 + creditTerms.interestRate))}</span>
                    </div>
                    <div className="text-xs text-amber-700 dark:text-amber-300 mt-2">
                      Due: {new Date(Date.now() + creditTerms.days * 24 * 60 * 60 * 1000).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button 
                variant="outline"
                onClick={() => setShowPaymentDialog(false)}
                className="flex-1"
                disabled={processTransaction.isPending}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleProcessPayment}
                disabled={processTransaction.isPending}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                size="lg"
              >
                {processTransaction.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Complete {formatCurrency(subtotal)}
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Ghana Mobile Money Receipt Dialog */}
      <Dialog open={!!showReceipt} onOpenChange={() => setShowReceipt(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <div className="text-xl font-semibold">Payment Successful!</div>
              <div className="text-sm text-gray-500 mt-1">Transaction completed</div>
            </div>
          </DialogHeader>
          
          {showReceipt && (
            <div className="space-y-6">
              {/* Transaction Summary */}
              <div className="text-center py-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {formatCurrency(showReceipt.subtotal)}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Paid via {showReceipt.paymentMethod === 'mobile_money' ? 'Mobile Money' : 
                          showReceipt.paymentMethod === 'credit' ? 'Credit' : 'Cash'}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Receipt #{showReceipt.id.slice(-8).toUpperCase()}
                </div>
              </div>
              
              {/* Customer Details */}
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                  <User className="w-4 h-4 text-blue-600" />
                  <div>
                    <div className="font-medium text-sm">{showReceipt.customerName}</div>
                    {showReceipt.customerPhone && (
                      <div className="text-xs text-gray-500">{showReceipt.customerPhone}</div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Items List */}
              <div className="space-y-3">
                <h4 className="font-medium text-sm text-gray-700 dark:text-gray-300">Items purchased</h4>
                <div className="space-y-2">
                  {showReceipt.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center py-2 px-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium text-sm">{item.name}</div>
                        <div className="text-xs text-gray-500">Qty: {item.quantity} • {formatCurrency(item.selectedPrice)} each</div>
                      </div>
                      <div className="font-semibold text-sm">
                        {formatCurrency(item.lineTotal)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Transaction Details */}
              <div className="space-y-2 p-3 border-t">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Transaction Date</span>
                  <span>{new Date(showReceipt.timestamp).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Time</span>
                  <span>{new Date(showReceipt.timestamp).toLocaleTimeString()}</span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t">
                  <span>Total Paid</span>
                  <span className="text-green-600">{formatCurrency(showReceipt.subtotal)}</span>
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setShowReceipt(null)} 
                  className="flex-1"
                >
                  <Receipt className="w-4 h-4 mr-2" />
                  Print Receipt
                </Button>
                <Button 
                  onClick={() => setShowReceipt(null)} 
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Clean Payment Modal */}
      <CleanPaymentModal
        isOpen={showCleanPayment}
        onClose={() => setShowCleanPayment(false)}
        amount={subtotal}
        isProcessing={processTransaction.isPending}
        onPaymentComplete={(method, provider, customerInfo) => {
          setPaymentMethod(method as any);
          if (provider) setPaymentProvider(provider as any);
          
          // Prepare transaction with enhanced customer info from payment modal
          const enhancedTransaction = {
            ...prepareTransaction(method as any, provider),
            customerName: customerInfo?.name || currentCustomer?.name,
            customerPhone: customerInfo?.phone || currentCustomer?.phone,
            enteredAmount: customerInfo?.enteredAmount || subtotal,
            creditTerms: method === 'credit' ? '14 days • 5% interest' : undefined
          };
          
          processTransaction.mutate(enhancedTransaction);
          setShowCleanPayment(false);
        }}
      />
    </div>
  );
}