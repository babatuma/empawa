import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SellerMarketHeader } from '@/components/SellerMarketHeader';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  DollarSign,
  CreditCard,
  Check,
  Sparkles,
  Plus,
  Calendar,
  Search,
  Users,
  Shield,
  CheckCircle,
  XCircle
} from 'lucide-react';

export default function SellerRecordSaleSimplified() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [amount, setAmount] = useState('');
  const [paymentType, setPaymentType] = useState<'cash' | 'credit'>('cash');
  const [customerName, setCustomerName] = useState('');
  const [selectedProduct, setSelectedProduct] = useState('');
  const [paymentDuration, setPaymentDuration] = useState('7days');
  const [customDate, setCustomDate] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<{name: string, phone: string, trustLevel: string} | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showDuplicates, setShowDuplicates] = useState(false);
  const [duplicateCustomers, setDuplicateCustomers] = useState<any[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  
  // Reference code state (NEW - added for reference code validation)
  const [referenceCode, setReferenceCode] = useState('');
  const [codeValidation, setCodeValidation] = useState<{status: 'idle' | 'validating' | 'valid' | 'invalid', message?: string}>({status: 'idle'});

  // Quick customer suggestions with trust indicators (phone is unique ID)
  const quickCustomers = [
    { name: 'Afia', phone: '+233244123456', trustLevel: 'high', history: '8/8 payments' },
    { name: 'Kojo', phone: '+233201234567', trustLevel: 'medium', history: '3/4 payments' },
    { name: 'Ama', phone: '+233267890123', trustLevel: 'high', history: '5/5 payments' },
    { name: 'Kwame', phone: '+233209876543', trustLevel: 'low', history: '1/3 payments' }
  ];

  // Mock customer database for search (includes duplicates)
  const allCustomers = [
    ...quickCustomers,
    { name: 'Afia', phone: '+233555123456', trustLevel: 'high', history: '4/4 payments' }, // Duplicate Afia
    { name: 'Mary Osei', phone: '+233278901234', trustLevel: 'medium', history: '2/3 payments' },
    { name: 'John Mensah', phone: '+233245678901', trustLevel: 'high', history: '6/6 payments' },
    { name: 'Grace Asante', phone: '+233234567890', trustLevel: 'low', history: '1/4 payments' },
    { name: 'David Oppong', phone: '+233267891234', trustLevel: 'medium', history: '5/7 payments' }
  ];

  // Common products for quick selection
  const quickProducts = [
    { name: 'Rice', icon: '🍚', popular: true },
    { name: 'Gari', icon: '🌾', popular: true },
    { name: 'Plantain', icon: '🍌', popular: true },
    { name: 'Mixed Items', icon: '🛒', popular: false }
  ];

  // Payment duration options
  const durationOptions = [
    { value: '7days', label: '7 days', popular: true },
    { value: '2weeks', label: '2 weeks', popular: true },
    { value: '1month', label: '1 month', popular: false },
    { value: 'custom', label: 'Custom', popular: false }
  ];

  // Get trust color for visual indicators
  const getTrustColor = (level: string) => {
    switch(level) {
      case 'high': return 'border-green-500 text-green-400';
      case 'medium': return 'border-yellow-500 text-yellow-400';
      case 'low': return 'border-red-500 text-red-400';
      default: return 'border-gray-500 text-gray-400';
    }
  };

  const getTrustIcon = (level: string) => {
    switch(level) {
      case 'high': return '✓';
      case 'medium': return '⚠';
      case 'low': return '⚡';
      default: return '?';
    }
  };

  // Search customers
  const handleCustomerSearch = (query: string) => {
    setSearchQuery(query);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }
    
    const results = allCustomers.filter(customer => 
      customer.name.toLowerCase().includes(query.toLowerCase())
    );
    setSearchResults(results);
  };

  // Check for duplicates when selecting a customer
  const selectCustomerWithDuplicateCheck = (customer: any) => {
    const duplicates = allCustomers.filter(c => 
      c.name.toLowerCase() === customer.name.toLowerCase() && c.phone !== customer.phone
    );
    
    if (duplicates.length > 0) {
      setDuplicateCustomers([customer, ...duplicates]);
      setShowDuplicates(true);
    } else {
      setSelectedCustomer(customer);
      setSearchQuery('');
      setSearchResults([]);
    }
  };

  // Merge duplicate accounts (simulate)
  const mergeDuplicateAccounts = (primaryCustomer: any) => {
    setSelectedCustomer(primaryCustomer);
    setShowDuplicates(false);
    setDuplicateCustomers([]);
    setSearchQuery('');
    setSearchResults([]);
    toast({
      title: "Accounts merged",
      description: `${primaryCustomer.name} accounts combined successfully.`,
      variant: "default",
    });
  };

  // Reference code validation (NEW - added for reference code validation)
  const validateReferenceCode = async (code: string) => {
    if (!code.trim()) {
      setCodeValidation({status: 'idle'});
      return;
    }

    setCodeValidation({status: 'validating'});
    
    // Simulate API validation with delay
    setTimeout(() => {
      // Simple validation logic - codes starting with "RC" are valid
      if (code.toUpperCase().startsWith('RC') && code.length >= 6) {
        setCodeValidation({
          status: 'valid', 
          message: 'Valid - helps customer build credit profile'
        });
      } else {
        setCodeValidation({
          status: 'invalid', 
          message: 'Reference code not found'
        });
      }
    }, 800);
  };

  const recordSaleMutation = useMutation({
    mutationFn: async () => {
      // Include reference code in sale data (NEW - added for reference code tracking)
      const saleData = {
        amount: parseFloat(amount),
        paymentType,
        customerName: selectedCustomer?.name || customerName,
        customerPhone: selectedCustomer?.phone || '',
        productName: selectedProduct,
        paymentDuration,
        customDate,
        referenceCode: referenceCode.trim() || null,
        recordForCreditScoring: true
      };
      
      // Use the real backend API
      return apiRequest('/api/sales', 'POST', saleData);
    },
    onSuccess: () => {
      setShowSuccess(true);
      let durationText = '';
      if (paymentType === 'credit') {
        if (paymentDuration === 'custom') {
          const date = new Date(customDate);
          durationText = ` - due ${date.toLocaleDateString()}`;
        } else {
          durationText = ` - due ${durationOptions.find(d => d.value === paymentDuration)?.label}`;
        }
      }
      toast({
        title: "Sale recorded! 🎉",
        description: `GH₵${amount} ${selectedProduct} ${paymentType}${durationText}`,
        variant: "default",
      });
      
      // Auto redirect after success
      setTimeout(() => {
        navigate('/seller');
      }, 2000);
    },
    onError: () => {
      toast({
        title: "Recording failed",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleRecordSale = () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: "Enter amount",
        description: "Please enter the sale amount.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedProduct) {
      toast({
        title: "Select product",
        description: "What did you sell?",
        variant: "destructive",
      });
      return;
    }
    
    if (!selectedCustomer) {
      toast({
        title: "Select customer",
        description: "Choose customer for this sale.",
        variant: "destructive",
      });
      return;
    }

    if (paymentType === 'credit' && paymentDuration === 'custom' && !customDate) {
      toast({
        title: "Select date",
        description: "Choose when customer should pay.",
        variant: "destructive",
      });
      return;
    }

    setIsRecording(true);
    recordSaleMutation.mutate();
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center pb-24">
        <div className="max-w-md mx-auto px-6 text-center">
          <div className="bg-green-500 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10 text-white" />
          </div>
          <div className="text-4xl font-light text-white mb-2">GH₵{amount}</div>
          <div className="text-gray-400 text-lg mb-4">Sale recorded successfully</div>
          <div className="text-gray-500 text-sm">Redirecting to dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Universal Header */}
        <SellerMarketHeader 
          title="Record Sale" 
          showBackButton 
          onBackClick={() => navigate('/seller')}
        />

        <div className="px-6 pt-2">
          
          {/* Amount Input - Cash App Style Giant Number */}
          <div className="text-center mb-12">
            <div className="text-gray-400 text-lg mb-3">Sale Amount</div>
            <div className="flex items-center justify-center mb-6">
              <span className="text-white text-2xl mr-2">GH₵</span>
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="text-6xl font-light text-white bg-transparent border-0 text-center p-0 h-auto focus:ring-0 focus:border-0"
                placeholder="0"
                autoFocus
                data-testid="amount-input"
                style={{ fontSize: '4rem', lineHeight: '1.1' }}
              />
            </div>
          </div>

          {/* Payment Type - Cash App Button Style */}
          <div className="mb-8">
            <div className="text-gray-400 text-lg mb-4 text-center">Payment Type</div>
            <div className="grid grid-cols-2 gap-3">
              <Button
                size="lg"
                variant={paymentType === 'cash' ? 'default' : 'outline'}
                className={`h-16 rounded-full text-lg font-medium transition-all duration-200 ${
                  paymentType === 'cash' 
                    ? 'bg-green-500 text-white hover:bg-green-600' 
                    : 'bg-transparent text-white border-gray-700 hover:bg-gray-900'
                }`}
                onClick={() => setPaymentType('cash')}
                data-testid="payment-cash"
              >
                <DollarSign className="w-6 h-6 mr-2" />
                Cash
              </Button>
              <Button
                size="lg"
                variant={paymentType === 'credit' ? 'default' : 'outline'}
                className={`h-16 rounded-full text-lg font-medium transition-all duration-200 ${
                  paymentType === 'credit' 
                    ? 'bg-orange-500 text-white hover:bg-orange-600' 
                    : 'bg-transparent text-white border-gray-700 hover:bg-gray-900'
                }`}
                onClick={() => setPaymentType('credit')}
                data-testid="payment-credit"
              >
                <CreditCard className="w-6 h-6 mr-2" />
                Credit
              </Button>
            </div>
          </div>

          {/* Product Selection */}
          <div className="mb-8">
            <div className="text-gray-400 text-lg mb-4 text-center">What did you sell?</div>
            <div className="grid grid-cols-2 gap-3">
              {quickProducts.map((product) => (
                <Button
                  key={product.name}
                  variant="outline"
                  size="lg"
                  className={`h-16 rounded-2xl text-lg transition-all duration-200 ${
                    selectedProduct === product.name
                      ? 'bg-blue-500 text-white border-blue-500' 
                      : 'bg-transparent text-white border-gray-700 hover:bg-gray-900'
                  }`}
                  onClick={() => setSelectedProduct(product.name)}
                  data-testid={`product-${product.name.toLowerCase().replace(' ', '-')}`}
                >
                  <div className="text-center">
                    <div className="text-2xl mb-1">{product.icon}</div>
                    <div className="text-sm">{product.name}</div>
                  </div>
                </Button>
              ))}
            </div>
          </div>

          {/* Payment Duration (Only for Credit) */}
          {paymentType === 'credit' && (
            <div className="mb-8">
              <div className="text-gray-400 text-lg mb-4 text-center">When should they pay?</div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                {durationOptions.map((duration) => (
                  <Button
                    key={duration.value}
                    variant="outline"
                    size="lg"
                    className={`h-16 rounded-2xl text-lg transition-all duration-200 ${
                      paymentDuration === duration.value
                        ? 'bg-orange-500 text-white border-orange-500' 
                        : 'bg-transparent text-white border-gray-700 hover:bg-gray-900'
                    }`}
                    onClick={() => setPaymentDuration(duration.value)}
                    data-testid={`duration-${duration.value}`}
                  >
                    <div className="text-center">
                      {duration.value === 'custom' && (
                        <Calendar className="w-5 h-5 mx-auto mb-1" />
                      )}
                      <div>{duration.label}</div>
                    </div>
                  </Button>
                ))}
              </div>

              {/* Custom Date Picker */}
              {paymentDuration === 'custom' && (
                <div className="mb-4">
                  <Input
                    type="date"
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
                    className="h-14 bg-gray-900 border-gray-700 text-white rounded-2xl text-lg text-center"
                    min={new Date().toISOString().split('T')[0]}
                    data-testid="custom-date-picker"
                  />
                </div>
              )}
            </div>
          )}

          {/* Customer Selection (For All Sales) */}
          <div className="mb-8">
            <div className="text-gray-400 text-lg mb-4 text-center">Customer</div>
              
              {/* Customer Search */}
              <div className="relative mb-4">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => handleCustomerSearch(e.target.value)}
                    className="h-14 bg-gray-900 border-gray-700 text-white placeholder-gray-400 rounded-2xl text-lg pl-12"
                    placeholder="Search customer name..."
                    data-testid="customer-search-input"
                  />
                </div>

                {/* Search Results */}
                {searchResults.length > 0 && (
                  <div className="absolute top-16 left-0 right-0 bg-gray-900 border border-gray-700 rounded-2xl z-10 max-h-64 overflow-y-auto">
                    {searchResults.map((customer) => (
                      <Button
                        key={customer.phone}
                        variant="ghost"
                        className="w-full justify-start p-4 h-auto hover:bg-gray-800 rounded-none first:rounded-t-2xl last:rounded-b-2xl"
                        onClick={() => selectCustomerWithDuplicateCheck(customer)}
                        data-testid={`search-result-${customer.name.toLowerCase().replace(' ', '-')}`}
                      >
                        <div className="text-left">
                          <div className="flex items-center space-x-2">
                            <span className="text-white">{customer.name}</span>
                            <span className={`text-xs ${getTrustColor(customer.trustLevel).split(' ')[1]}`}>
                              {getTrustIcon(customer.trustLevel)}
                            </span>
                          </div>
                          <div className="text-xs text-gray-400">{customer.phone}</div>
                          <div className="text-xs text-gray-500">{customer.history}</div>
                        </div>
                      </Button>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Select with Trust Indicators */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                {quickCustomers.map((customer) => (
                  <Button
                    key={customer.phone}
                    variant="outline"
                    size="sm"
                    className={`h-16 rounded-2xl text-sm transition-all duration-200 relative ${
                      selectedCustomer?.phone === customer.phone
                        ? 'bg-blue-500 text-white border-blue-500' 
                        : `bg-transparent ${getTrustColor(customer.trustLevel)} hover:bg-gray-900`
                    }`}
                    onClick={() => selectCustomerWithDuplicateCheck(customer)}
                    data-testid={`quick-customer-${customer.name.toLowerCase()}`}
                  >
                    <div className="text-center">
                      <div className="flex items-center justify-center space-x-1">
                        <span>{customer.name}</span>
                        <span className="text-xs">{getTrustIcon(customer.trustLevel)}</span>
                      </div>
                      <div className="text-xs opacity-70 mt-1">{customer.history}</div>
                      <div className="text-xs opacity-50 mt-0.5">{customer.phone.slice(-4)}</div>
                    </div>
                  </Button>
                ))}
              </div>
              
              {/* Smart Credit Warning (Only for Credit Sales) */}
              {paymentType === 'credit' && selectedCustomer?.trustLevel === 'low' && (
                <div className="bg-red-900/20 border border-red-500/30 rounded-2xl p-4 mb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-red-400">⚡</span>
                    <span className="text-red-400 font-medium text-sm">Payment Risk</span>
                  </div>
                  <div className="text-red-300 text-sm">
                    {selectedCustomer.name} has missed recent payments. Consider cash only.
                  </div>
                </div>
              )}
              
              {/* Positive Reinforcement (Only for Credit Sales) */}
              {paymentType === 'credit' && selectedCustomer?.trustLevel === 'high' && (
                <div className="bg-green-900/20 border border-green-500/30 rounded-2xl p-4 mb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-green-400">✓</span>
                    <span className="text-green-400 font-medium text-sm">Reliable Customer</span>
                  </div>
                  <div className="text-green-300 text-sm">
                    {selectedCustomer.name} always pays on time. Safe for credit.
                  </div>
                </div>
              )}
              
              {/* Selected Customer Display */}
              {selectedCustomer && (
                <div className={`border rounded-2xl p-4 ${
                  paymentType === 'cash' 
                    ? 'bg-green-900/20 border-green-500/30'
                    : 'bg-blue-900/20 border-blue-500/30'
                }`}>
                  <div className="text-center">
                    <div className={`font-medium ${
                      paymentType === 'cash' ? 'text-green-300' : 'text-blue-300'
                    }`}>{selectedCustomer.name}</div>
                    <div className={`text-sm ${
                      paymentType === 'cash' ? 'text-green-400' : 'text-blue-400'
                    }`}>{selectedCustomer.phone}</div>
                    {paymentType === 'cash' && (
                      <div className="text-xs text-green-500 mt-1">Cash sale - builds relationship</div>
                    )}
                  </div>
                </div>
              )}
            </div>

          {/* Reference Code (Optional - NEW) */}
          <div className="mb-8">
            <div className="text-gray-400 text-lg mb-4 text-center">Reference Code (Optional)</div>
            <div className="relative">
              <div className="relative">
                <Shield className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  value={referenceCode}
                  onChange={(e) => {
                    setReferenceCode(e.target.value);
                    validateReferenceCode(e.target.value);
                  }}
                  className="h-14 bg-gray-900 border-gray-700 text-white placeholder-gray-400 rounded-2xl text-lg pl-12 pr-12"
                  placeholder="Enter customer's reference code..."
                  data-testid="reference-code-input"
                />
                {codeValidation.status === 'validating' && (
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                    <div className="w-5 h-5 border-2 border-gray-400 border-t-blue-500 rounded-full animate-spin"></div>
                  </div>
                )}
                {codeValidation.status === 'valid' && (
                  <CheckCircle className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-green-400" />
                )}
                {codeValidation.status === 'invalid' && (
                  <XCircle className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-400" />
                )}
              </div>

              {/* Validation feedback */}
              {codeValidation.status === 'valid' && (
                <div className="bg-green-900/20 border border-green-500/30 rounded-2xl p-3 mt-3">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span className="text-green-400 font-medium text-sm">Valid Reference Code</span>
                  </div>
                  <div className="text-green-300 text-sm mt-1">
                    {codeValidation.message}
                  </div>
                </div>
              )}
              
              {codeValidation.status === 'invalid' && (
                <div className="bg-red-900/20 border border-red-500/30 rounded-2xl p-3 mt-3">
                  <div className="flex items-center space-x-2">
                    <XCircle className="w-4 h-4 text-red-400" />
                    <span className="text-red-400 font-medium text-sm">Invalid Code</span>
                  </div>
                  <div className="text-red-300 text-sm mt-1">
                    {codeValidation.message}
                  </div>
                </div>
              )}

              {referenceCode.trim() === '' && (
                <div className="text-center mt-3">
                  <div className="text-gray-500 text-sm">
                    Reference codes help customers build their credit profile
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Record Button - Cash App Send Style */}
          <Button
            size="lg"
            className="w-full h-16 bg-white text-black hover:bg-gray-100 text-xl font-semibold rounded-full transition-all duration-200 active:scale-95 shadow-lg"
            onClick={handleRecordSale}
            disabled={isRecording || !amount || !selectedProduct || !selectedCustomer}
            data-testid="record-sale-button"
          >
            {isRecording ? (
              <div className="flex items-center space-x-3">
                <div className="w-5 h-5 border-2 border-gray-400 border-t-black rounded-full animate-spin"></div>
                <span>Recording...</span>
              </div>
            ) : (
              <>
                <Sparkles className="w-6 h-6 mr-3" />
                Record Sale
              </>
            )}
          </Button>

          {/* Confidence Message */}
          <div className="text-center mt-8 text-gray-500 text-sm">
            Your sale will be added to today's earnings immediately
          </div>

        </div>
      </div>

      {/* Duplicate Customer Detection Modal */}
      {showDuplicates && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-3xl p-6 max-w-md w-full border border-gray-700">
            <div className="text-center mb-6">
              <Users className="w-12 h-12 text-yellow-400 mx-auto mb-3" />
              <h3 className="text-xl font-semibold text-white mb-2">Multiple Accounts Found</h3>
              <p className="text-gray-400 text-sm">
                {duplicateCustomers[0]?.name} has multiple phone numbers. Choose which account to use:
              </p>
            </div>

            <div className="space-y-3 mb-6">
              {duplicateCustomers.map((customer, index) => (
                <Button
                  key={customer.phone}
                  variant="outline"
                  className={`w-full p-4 h-auto text-left rounded-2xl transition-all duration-200 ${
                    index === 0 
                      ? 'border-blue-500 bg-blue-900/20 hover:bg-blue-900/30' 
                      : 'border-gray-700 hover:bg-gray-800'
                  }`}
                  onClick={() => mergeDuplicateAccounts(customer)}
                  data-testid={`duplicate-account-${index}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white font-medium">{customer.name}</span>
                      <div className="flex items-center space-x-2">
                        <span className={`text-xs ${getTrustColor(customer.trustLevel).split(' ')[1]}`}>
                          {getTrustIcon(customer.trustLevel)}
                        </span>
                        {index === 0 && (
                          <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded-full">
                            Primary
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-sm text-gray-400 mb-1">{customer.phone}</div>
                    <div className="text-xs text-gray-500">{customer.history}</div>
                  </div>
                </Button>
              ))}
            </div>

            <div className="flex space-x-3">
              <Button
                variant="outline"
                className="flex-1 h-12 rounded-2xl border-gray-700 text-white hover:bg-gray-800"
                onClick={() => {
                  setShowDuplicates(false);
                  setDuplicateCustomers([]);
                }}
                data-testid="cancel-merge"
              >
                Cancel
              </Button>
              <Button
                className="flex-1 h-12 rounded-2xl bg-blue-500 hover:bg-blue-600 text-white"
                onClick={() => mergeDuplicateAccounts(duplicateCustomers[0])}
                data-testid="merge-accounts"
              >
                Use Primary
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}