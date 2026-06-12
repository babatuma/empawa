import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  ArrowLeft, 
  Plus,
  DollarSign,
  User,
  Package,
  Shield,
  CheckCircle,
  AlertCircle,
  XCircle
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface SaleData {
  productName: string;
  amount: number;
  customerName?: string;
  customerPhone?: string;
  paymentType: 'cash' | 'credit';
  description?: string;
  dueDate?: string;
}

const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

export default function SellerRecordSaleSimplified() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [saleData, setSaleData] = useState<SaleData>({
    productName: '',
    amount: 0,
    customerName: '',
    customerPhone: '',
    paymentType: 'cash',
    description: '',
    dueDate: ''
  });

  const [currentStep, setCurrentStep] = useState(1);

  const stepTitles = {
    1: "Payment Type",
    2: "Customer Info", 
    3: "Sale Details",
    4: "Review & Confirm"
  };

  // Step validation logic
  const isStepValid = () => {
    switch(currentStep) {
      case 1: return saleData.paymentType !== null;
      case 2: return saleData.customerName?.trim() && saleData.customerPhone?.trim();
      case 3: return saleData.amount > 0 && saleData.productName.trim();
      case 4: return true;
      default: return false;
    }
  };

  const handleNext = () => {
    if (currentStep < 4 && isStepValid()) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Ambassador pricing suggestions
  const ambassadorInsights = {
    ambassadorName: "Jennifer",
    suggestedPrice: saleData.productName.toLowerCase().includes('gari') ? 25.00 : 
                    saleData.productName.toLowerCase().includes('rice') ? 35.00 : null,
    marketTrend: "up"
  };

  // Customer risk assessment for credit sales
  const customerRisk = React.useMemo(() => {
    if (!saleData.customerPhone || saleData.customerPhone.length < 10) return null;
    
    // Mock risk profiles based on phone patterns for demo
    const lastDigit = saleData.customerPhone.slice(-1);
    const digit = parseInt(lastDigit) || 0;
    
    if (digit <= 3) {
      return {
        trustScore: 85,
        paymentHistory: '8/8 on-time',
        currentCredit: 0,
        riskLevel: 'low',
        maxCredit: 150,
        status: 'approved'
      };
    } else if (digit <= 6) {
      return {
        trustScore: 78,
        paymentHistory: '5/5 on-time', 
        currentCredit: 25,
        riskLevel: 'low',
        maxCredit: 100,
        status: 'approved'
      };
    } else if (digit <= 8) {
      return {
        trustScore: 52,
        paymentHistory: '3/6 late payments',
        currentCredit: 75,
        riskLevel: 'medium',
        maxCredit: 50,
        status: 'limited'
      };
    } else {
      return {
        trustScore: 32,
        paymentHistory: '2/4 late, 1 default',
        currentCredit: 120,
        riskLevel: 'high',
        maxCredit: 0,
        status: 'declined'
      };
    }
  }, [saleData.customerPhone]);

  // Record sale mutation
  const recordSaleMutation = useMutation({
    mutationFn: async (data: SaleData) => {
      return apiRequest('/api/seller/record-sale', 'POST', data);
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['/api/seller'] });
      queryClient.invalidateQueries({ queryKey: ['/api/seller/receivables'] });
      
      toast({
        title: "🎉 Sale Recorded!",
        description: "Sale recorded successfully!",
      });
      
      // Navigate back to dashboard
      setTimeout(() => navigate('/seller'), 1500);
    },
    onError: (error) => {
      toast({
        title: "Error Recording Sale",
        description: "Please try again or check your connection.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!saleData.productName || saleData.amount <= 0) {
      toast({
        title: "Missing Information",
        description: "Please fill in product name and amount.",
        variant: "destructive",
      });
      return;
    }

    if (saleData.paymentType === 'credit' && !saleData.customerName) {
      toast({
        title: "Credit Sale Missing Info",
        description: "Customer name is required for credit sales.",
        variant: "destructive",
      });
      return;
    }

    // Credit risk validation
    if (saleData.paymentType === 'credit' && customerRisk) {
      if (customerRisk.status === 'declined') {
        toast({
          title: "Credit Sale Not Recommended",
          description: "This customer has high credit risk. Please consider cash payment.",
          variant: "destructive",
        });
        return;
      }
      
      if (customerRisk.status === 'limited' && saleData.amount > customerRisk.maxCredit) {
        toast({
          title: "Amount Exceeds Credit Limit",
          description: `Maximum credit for this customer is GH₵${customerRisk.maxCredit}. Please reduce the amount.`,
          variant: "destructive",
        });
        return;
      }
    }

    recordSaleMutation.mutate(saleData);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Mom-Friendly Header with Encouragement */}
        <Card className="bg-gradient-to-r from-emerald-500 to-green-600 text-white border-0 rounded-none md:rounded-b-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => navigate('/seller')}
                className="text-white hover:bg-white/20"
                data-testid="button-back-dashboard"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="text-center">
                <h1 className="text-xl font-bold">Record Your Sale</h1>
                <div className="text-emerald-100 text-sm">Keep track and grow your business! 📈</div>
              </div>
              <div className="w-10"></div>
            </div>
            
            {/* Progress Indicator */}
            <div className="bg-white/10 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <span className="text-emerald-100 text-sm">{stepTitles[currentStep as keyof typeof stepTitles]}</span>
                <span className="text-white text-xs">Step {currentStep} of 4</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-6 px-4">
          {[1, 2, 3, 4].map((step) => (
            <div key={step} className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${
                step === currentStep 
                  ? 'bg-green-600 text-white' 
                  : step < currentStep 
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    : 'bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
              }`}>
                {step < currentStep ? <Check className="w-4 h-4" /> : step}
              </div>
              {step < 4 && (
                <ArrowRight className={`w-4 h-4 mx-2 ${
                  step < currentStep ? 'text-green-500' : 'text-gray-400'
                }`} />
              )}
            </div>
          ))}
        </div>

        <div className="p-4">
          
          {/* Multi-Step Form */}
          <Card className="shadow-lg">
            <CardContent className="p-6 space-y-6">
              
              {/* Step 1: Payment Type */}
              {currentStep === 1 && (
                <div className="space-y-4">
                  <Label className="text-base font-medium">Choose payment type:</Label>
                  <div className="grid grid-cols-1 gap-4">
                    <Card 
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        saleData.paymentType === 'cash' 
                          ? 'ring-2 ring-green-600 bg-green-50 dark:bg-green-900/20' 
                          : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}
                      onClick={() => setSaleData({...saleData, paymentType: 'cash'})}
                      data-testid="payment-type-cash"
                    >
                      <CardContent className="p-6 text-center">
                        <DollarSign className="w-12 h-12 mx-auto mb-3 text-green-600" />
                        <h3 className="font-semibold mb-2">Cash Payment</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Customer paid immediately
                        </p>
                        <Badge className="mt-3 bg-green-100 text-green-800">Instant Receipt</Badge>
                      </CardContent>
                    </Card>

                    <Card 
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        saleData.paymentType === 'credit' 
                          ? 'ring-2 ring-green-600 bg-blue-50 dark:bg-blue-900/20' 
                          : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}
                      onClick={() => setSaleData({...saleData, paymentType: 'credit'})}
                      data-testid="payment-type-credit"
                    >
                      <CardContent className="p-6 text-center">
                        <CreditCard className="w-12 h-12 mx-auto mb-3 text-blue-600" />
                        <h3 className="font-semibold mb-2">Credit Sale</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Customer will pay later
                        </p>
                        <Badge className="mt-3 bg-blue-100 text-blue-800">Builds Credit Score</Badge>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}

              {/* Step 2: Customer Information */}
              {currentStep === 2 && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="customerName">Customer Name</Label>
                    <Input
                      id="customerName"
                      value={saleData.customerName || ''}
                      onChange={(e) => setSaleData({...saleData, customerName: e.target.value})}
                      placeholder="Enter customer's full name"
                      data-testid="customer-name-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="customerPhone">Customer Phone</Label>
                    <Input
                      id="customerPhone"
                      type="tel"
                      value={saleData.customerPhone || ''}
                      onChange={(e) => setSaleData({...saleData, customerPhone: e.target.value})}
                      placeholder="+233 24 123 4567"
                      data-testid="customer-phone-input"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Used for payment reminders and receipts
                    </p>
                  </div>
                </div>
              )}

            {/* Cash App Style: Central Amount Display */}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-8">
                <div className="text-center mb-6">
                  <Label className="text-lg font-medium text-gray-700 mb-4 block">Sale Amount</Label>
                  
                  {/* Cash App Signature: Giant Amount Input */}
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-6xl font-light text-green-600">GH₵</span>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0"
                      value={saleData.amount || ''}
                      onChange={(e) => setSaleData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                      className="text-6xl font-light text-center border-0 bg-transparent focus:ring-0 focus:border-0 pl-20 pr-8 py-8"
                      data-testid="input-amount"
                      required
                    />
                  </div>
                  
                  {/* Cash App Style: Progress Encouragement */}
                  <div className="text-sm text-gray-500 mt-2">
                    {saleData.amount > 0 ? 
                      `Great! Recording GH₵${saleData.amount.toFixed(2)} sale 🎯` : 
                      'Enter the amount you received'
                    }
                  </div>
                </div>

                {/* Product Name - Secondary Focus */}
                <div>
                  <Label htmlFor="productName" className="text-sm font-medium text-gray-600">
                    What did you sell?
                  </Label>
                  <div className="relative mt-2">
                    <Package className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <Input
                      id="productName"
                      placeholder="e.g. Rice (3kg), Gari (2 bowls)"
                      value={saleData.productName}
                      onChange={(e) => setSaleData(prev => ({ ...prev, productName: e.target.value }))}
                      className="pl-11 h-12 rounded-xl"
                      data-testid="input-product-name"
                      required
                    />
                  </div>
                </div>
                
                {/* Ambassador Pricing Help */}
                {ambassadorInsights.suggestedPrice && saleData.productName && (
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 mt-4">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-6 h-6 bg-purple-400 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">J</span>
                      </div>
                      <span className="text-sm font-medium text-purple-700">{ambassadorInsights.ambassadorName}'s Pricing Tip</span>
                    </div>
                    <div className="text-sm text-purple-600">
                      Market price: {formatCurrency(ambassadorInsights.suggestedPrice)} 
                      <span className="text-green-600 ml-2">📈 Trending {ambassadorInsights.marketTrend}</span>
                    </div>
                    <Button 
                      type="button"
                      variant="outline" 
                      size="sm" 
                      className="mt-2 text-purple-600 border-purple-300 hover:bg-purple-50"
                      onClick={() => setSaleData(prev => ({ ...prev, amount: ambassadorInsights.suggestedPrice || 0 }))}
                    >
                      Use Suggested Price
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Customer Information & Risk Assessment (for credit sales) */}
            {saleData.paymentType === 'credit' && (
              <div className="space-y-4">
                <Card>
                  <CardContent className="p-4 space-y-4">
                    <div>
                      <Label htmlFor="customerName" className="text-sm font-medium text-gray-700">
                        Customer Name
                      </Label>
                      <div className="relative mt-1">
                        <User className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="customerName"
                          placeholder="Customer's full name"
                          value={saleData.customerName}
                          onChange={(e) => setSaleData(prev => ({ ...prev, customerName: e.target.value }))}
                          className="pl-10 h-12 rounded-xl"
                          data-testid="input-customer-name"
                          required={saleData.paymentType === 'credit'}
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="customerPhone" className="text-sm font-medium text-gray-700">
                        Customer Phone (Required for Credit)
                      </Label>
                      <Input
                        id="customerPhone"
                        type="tel"
                        placeholder="+233XXXXXXXXX"
                        value={saleData.customerPhone}
                        onChange={(e) => setSaleData(prev => ({ ...prev, customerPhone: e.target.value }))}
                        className="h-12 rounded-xl"
                        data-testid="input-customer-phone"
                        required={saleData.paymentType === 'credit'}
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Cash App Style: Credit Risk Assessment */}
                {saleData.customerName && customerRisk && (
                  <Card className={`border-2 ${
                    customerRisk.status === 'approved' ? 'border-green-200 bg-green-50 dark:bg-green-900/20' :
                    customerRisk.status === 'limited' ? 'border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20' :
                    'border-red-200 bg-red-50 dark:bg-red-900/20'
                  }`}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <Shield className={`w-5 h-5 ${
                          customerRisk.status === 'approved' ? 'text-green-600' :
                          customerRisk.status === 'limited' ? 'text-yellow-600' :
                          'text-red-600'
                        }`} />
                        <span className={`font-medium ${
                          customerRisk.status === 'approved' ? 'text-green-800' :
                          customerRisk.status === 'limited' ? 'text-yellow-800' :
                          'text-red-800'
                        }`}>Customer Credit Assessment</span>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Trust Score</span>
                          <div className="flex items-center gap-2">
                            <div className={`text-lg font-bold ${
                              customerRisk.trustScore >= 70 ? 'text-green-600' :
                              customerRisk.trustScore >= 50 ? 'text-yellow-600' :
                              'text-red-600'
                            }`}>{customerRisk.trustScore}/100</div>
                            <Badge className={
                              customerRisk.trustScore >= 70 ? 'bg-green-100 text-green-700' :
                              customerRisk.trustScore >= 50 ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }>
                              {customerRisk.trustScore >= 70 ? 'Excellent' :
                               customerRisk.trustScore >= 50 ? 'Good' : 'Poor'}
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Payment History</span>
                          <span className={`text-sm font-medium ${
                            customerRisk.paymentHistory.includes('on-time') ? 'text-green-600' : 'text-red-600'
                          }`}>{customerRisk.paymentHistory}</span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Outstanding Credit</span>
                          <span className="text-sm font-medium">GH₵{customerRisk.currentCredit.toFixed(2)}</span>
                        </div>
                        
                        {/* Credit Decision */}
                        {customerRisk.status === 'approved' && (
                          <div className="bg-green-100 border border-green-200 rounded-lg p-3 mt-3">
                            <div className="flex items-center gap-2">
                              <CheckCircle className="w-5 h-5 text-green-600" />
                              <span className="font-medium text-green-800">Credit Approved</span>
                            </div>
                            <div className="text-sm text-green-700 mt-1">
                              Safe to extend up to GH₵{customerRisk.maxCredit} credit to this customer
                            </div>
                          </div>
                        )}
                        
                        {customerRisk.status === 'limited' && (
                          <div className="bg-yellow-100 border border-yellow-200 rounded-lg p-3 mt-3">
                            <div className="flex items-center gap-2">
                              <AlertCircle className="w-5 h-5 text-yellow-600" />
                              <span className="font-medium text-yellow-800">Limited Credit</span>
                            </div>
                            <div className="text-sm text-yellow-700 mt-1">
                              Maximum credit: GH₵{customerRisk.maxCredit} - Consider reducing amount
                            </div>
                          </div>
                        )}
                        
                        {customerRisk.status === 'declined' && (
                          <div className="bg-red-100 border border-red-200 rounded-lg p-3 mt-3">
                            <div className="flex items-center gap-2">
                              <XCircle className="w-5 h-5 text-red-600" />
                              <span className="font-medium text-red-800">Credit Not Recommended</span>
                            </div>
                            <div className="text-sm text-red-700 mt-1">
                              High risk customer - Consider cash payment only
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {/* Cash App Style: Bold Primary Action */}
            <div className="space-y-3">
              <Button 
                type="submit" 
                className="w-full h-16 text-xl font-bold bg-green-500 hover:bg-green-600 rounded-2xl shadow-lg transition-all transform active:scale-95"
                disabled={recordSaleMutation.isPending || !saleData.amount || !saleData.productName}
                data-testid="button-record-sale-submit"
              >
                {recordSaleMutation.isPending ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Recording Sale...
                  </div>
                ) : (
                  `Record GH₵${saleData.amount?.toFixed(2) || '0.00'} Sale`
                )}
              </Button>
              
              {/* Cash App Style: Secondary Action */}
              <Button 
                type="button"
                variant="ghost"
                className="w-full h-12 text-gray-600 hover:bg-gray-50 rounded-xl"
                onClick={() => navigate('/seller')}
                data-testid="button-cancel-sale"
              >
                Cancel
              </Button>
            </div>
            
          </form>
        </div>
      </div>
    </div>
  );
}