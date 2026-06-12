import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  CreditCard, 
  Banknote, 
  Smartphone,
  ArrowLeft,
  CheckCircle,
  Loader2,
  AlertCircle,
  User,
  Phone
} from 'lucide-react';

interface CleanPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  onPaymentComplete: (method: string, provider?: string, customerInfo?: any) => void;
  isProcessing?: boolean;
}

export function CleanPaymentModal({ 
  isOpen, 
  onClose, 
  amount, 
  onPaymentComplete,
  isProcessing = false 
}: CleanPaymentModalProps) {
  const [selectedMethod, setSelectedMethod] = useState<'cash' | 'credit' | 'mobile_money' | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<'mtn_momo' | 'vodafone_cash'>('mtn_momo');
  const [enteredAmount, setEnteredAmount] = useState(amount.toString());
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [showSuccess, setShowSuccess] = useState(false);
  
  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedMethod(null);
      setEnteredAmount(amount.toString());
      setCustomerPhone('');
      setCustomerName('');
      setErrors({});
      setShowSuccess(false);
    }
  }, [isOpen, amount]);
  
  // Validate Ghana phone number
  const validatePhoneNumber = (phone: string): boolean => {
    const ghanaPhoneRegex = /^(\+233|0)[0-9]{9}$/;
    return ghanaPhoneRegex.test(phone);
  };
  
  // Format phone to international format
  const formatPhoneNumber = (phone: string): string => {
    if (phone.startsWith('0')) {
      return '+233' + phone.slice(1);
    }
    if (!phone.startsWith('+233')) {
      return '+233' + phone;
    }
    return phone;
  };

  // Numeric keypad for amount entry
  const handleKeypadPress = (value: string) => {
    if (value === 'clear') {
      setEnteredAmount('');
    } else if (value === 'backspace') {
      setEnteredAmount(prev => prev.slice(0, -1));
    } else if (value === '.') {
      if (!enteredAmount.includes('.')) {
        setEnteredAmount(prev => prev + '.');
      }
    } else {
      setEnteredAmount(prev => prev + value);
    }
  };

  const handlePayment = () => {
    // Reset errors
    setErrors({});
    
    // Validate based on payment method
    const newErrors: {[key: string]: string} = {};
    
    if (!selectedMethod) {
      newErrors.method = 'Please select a payment method';
    }
    
    if (selectedMethod === 'mobile_money') {
      if (!customerPhone) {
        newErrors.phone = 'Phone number is required for mobile money';
      } else if (!validatePhoneNumber(customerPhone)) {
        newErrors.phone = 'Please enter a valid Ghana phone number';
      }
    }
    
    if (selectedMethod === 'credit') {
      if (!customerName) {
        newErrors.name = 'Customer name is required for credit sales';
      }
      if (!customerPhone) {
        newErrors.phone = 'Phone number is required for credit sales';
      } else if (!validatePhoneNumber(customerPhone)) {
        newErrors.phone = 'Please enter a valid Ghana phone number';
      }
    }
    
    if (!enteredAmount || parseFloat(enteredAmount) <= 0) {
      newErrors.amount = 'Please enter a valid amount';
    }
    
    if (selectedMethod === 'cash' && parseFloat(enteredAmount) < amount) {
      newErrors.amount = `Amount must be at least GH₵${amount.toFixed(2)}`;
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    // Prepare customer info
    const customerInfo = {
      phone: customerPhone ? formatPhoneNumber(customerPhone) : undefined,
      name: customerName || undefined,
      enteredAmount: parseFloat(enteredAmount)
    };
    
    onPaymentComplete(
      selectedMethod || 'cash',
      selectedMethod === 'mobile_money' ? selectedProvider : undefined,
      customerInfo
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto bg-white rounded-3xl border-0 shadow-2xl p-0 overflow-hidden max-h-[85vh] overflow-y-auto">
        <DialogHeader className="p-6 pb-0">
          <DialogDescription className="sr-only">
            Complete your payment using cash, mobile money, or credit options
          </DialogDescription>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold text-gray-900">Payment</DialogTitle>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onClose}
              className="h-8 w-8 p-0 rounded-full hover:bg-gray-100"
            >
              ×
            </Button>
          </div>
        </DialogHeader>

        <div className="p-4 space-y-4">
          {/* Amount Display - Square Style */}
          <div className="text-center py-2">
            <div className="text-3xl font-bold text-gray-900 mb-1">
              GH₵{parseFloat(enteredAmount || '0').toFixed(2)}
            </div>
            <p className="text-gray-500 text-sm">Total amount</p>
          </div>

          {/* Payment Method Selection */}
          {!selectedMethod ? (
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Choose payment method</h3>
              
              {/* Cash Payment */}
              <div
                onClick={() => setSelectedMethod('cash')}
                className="flex items-center p-4 bg-green-50 border-2 border-green-200 rounded-xl cursor-pointer hover:bg-green-100 hover:border-green-300 transition-all"
              >
                <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center mr-3">
                  <Banknote className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900 text-sm">Cash Payment</h4>
                  <p className="text-xs text-gray-600">Immediate payment</p>
                </div>
                <Badge className="bg-green-500 text-white text-xs">Instant</Badge>
              </div>

              {/* Mobile Money */}
              <div
                onClick={() => setSelectedMethod('mobile_money')}
                className="flex items-center p-4 bg-blue-50 border-2 border-blue-200 rounded-xl cursor-pointer hover:bg-blue-100 hover:border-blue-300 transition-all"
              >
                <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center mr-3">
                  <Smartphone className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900 text-sm">Mobile Money</h4>
                  <p className="text-xs text-gray-600">MTN, Vodafone Cash</p>
                </div>
                <Badge className="bg-blue-500 text-white text-xs">Digital</Badge>
              </div>

              {/* Credit Payment */}
              <div
                onClick={() => setSelectedMethod('credit')}
                className="flex items-center p-4 bg-purple-50 border-2 border-purple-200 rounded-xl cursor-pointer hover:bg-purple-100 hover:border-purple-300 transition-all"
              >
                <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center mr-3">
                  <CreditCard className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900 text-sm">Credit Sale</h4>
                  <p className="text-xs text-gray-600">14 days • 5% interest</p>
                </div>
                <Badge className="bg-purple-500 text-white text-xs">Later</Badge>
              </div>
            </div>
          ) : (
            /* Payment Confirmation */
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setSelectedMethod(null)}
                  className="p-2 rounded-full hover:bg-gray-100"
                >
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                <h3 className="text-lg font-semibold">
                  {selectedMethod === 'cash' && 'Cash Payment'}
                  {selectedMethod === 'mobile_money' && 'Mobile Money'}
                  {selectedMethod === 'credit' && 'Credit Sale'}
                </h3>
              </div>

              {/* Mobile Money Provider Selection */}
              {selectedMethod === 'mobile_money' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    <div
                      onClick={() => setSelectedProvider('mtn_momo')}
                      className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                        selectedProvider === 'mtn_momo' 
                          ? 'border-yellow-400 bg-yellow-50' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-center">
                        <div className="w-6 h-6 bg-yellow-500 rounded-md mx-auto mb-1 flex items-center justify-center">
                          <span className="text-white text-xs font-bold">M</span>
                        </div>
                        <p className="font-medium text-xs">MTN MoMo</p>
                      </div>
                    </div>
                    <div
                      onClick={() => setSelectedProvider('vodafone_cash')}
                      className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                        selectedProvider === 'vodafone_cash' 
                          ? 'border-red-400 bg-red-50' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-center">
                        <div className="w-6 h-6 bg-red-500 rounded-md mx-auto mb-1 flex items-center justify-center">
                          <span className="text-white text-xs font-bold">V</span>
                        </div>
                        <p className="font-medium text-xs">Vodafone</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Phone Number Input */}
                  <div className="space-y-2">
                    <Label htmlFor="customer-phone" className="text-sm font-medium text-gray-700">
                      Customer Phone Number
                    </Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="customer-phone"
                        type="tel"
                        placeholder="0241234567 or +233241234567"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className={`pl-10 ${errors.phone ? 'border-red-500' : ''}`}
                      />
                    </div>
                    {errors.phone && (
                      <div className="flex items-center gap-1 text-red-500 text-sm">
                        <AlertCircle className="h-4 w-4" />
                        {errors.phone}
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {/* Credit Sale Customer Info */}
              {selectedMethod === 'credit' && (
                <div className="space-y-4">
                  {/* Customer Name */}
                  <div className="space-y-2">
                    <Label htmlFor="customer-name" className="text-sm font-medium text-gray-700">
                      Customer Name
                    </Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="customer-name"
                        type="text"
                        placeholder="Enter customer name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className={`pl-10 ${errors.name ? 'border-red-500' : ''}`}
                      />
                    </div>
                    {errors.name && (
                      <div className="flex items-center gap-1 text-red-500 text-sm">
                        <AlertCircle className="h-4 w-4" />
                        {errors.name}
                      </div>
                    )}
                  </div>
                  
                  {/* Phone Number */}
                  <div className="space-y-2">
                    <Label htmlFor="credit-phone" className="text-sm font-medium text-gray-700">
                      Phone Number
                    </Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="credit-phone"
                        type="tel"
                        placeholder="0241234567 or +233241234567"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className={`pl-10 ${errors.phone ? 'border-red-500' : ''}`}
                      />
                    </div>
                    {errors.phone && (
                      <div className="flex items-center gap-1 text-red-500 text-sm">
                        <AlertCircle className="h-4 w-4" />
                        {errors.phone}
                      </div>
                    )}
                  </div>
                  
                  <div className="bg-purple-50 p-3 rounded-lg">
                    <p className="text-sm text-purple-700">Credit Terms: 14 days • 5% interest</p>
                  </div>
                </div>
              )}

              {/* Compact Numeric Keypad */}
              <div className="grid grid-cols-3 gap-2">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'].map((key) => (
                  <Button
                    key={key}
                    variant="outline"
                    className="h-10 text-lg font-semibold rounded-lg border-2 hover:bg-gray-50"
                    onClick={() => handleKeypadPress(key === '⌫' ? 'backspace' : key)}
                  >
                    {key}
                  </Button>
                ))}
              </div>

              {/* Amount Input */}
              <div className="space-y-2">
                <Input
                  value={enteredAmount}
                  onChange={(e) => setEnteredAmount(e.target.value)}
                  className={`text-center text-xl font-bold py-3 rounded-lg border-2 ${
                    errors.amount ? 'border-red-500' : ''
                  }`}
                  placeholder="0.00"
                />
                {errors.amount && (
                  <div className="flex items-center justify-center gap-1 text-red-500 text-sm">
                    <AlertCircle className="h-4 w-4" />
                    {errors.amount}
                  </div>
                )}
                {selectedMethod === 'cash' && parseFloat(enteredAmount) > amount && (
                  <div className="text-center text-green-600 text-sm">
                    Change: GH₵{(parseFloat(enteredAmount) - amount).toFixed(2)}
                  </div>
                )}
              </div>

              {/* Confirm Payment Button */}
              <Button
                onClick={handlePayment}
                disabled={isProcessing || !enteredAmount || parseFloat(enteredAmount) <= 0}
                className="w-full h-12 text-base font-semibold rounded-lg bg-blue-600 hover:bg-blue-700"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Complete Payment • GH₵{parseFloat(enteredAmount || '0').toFixed(2)}
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}