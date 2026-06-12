import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  DollarSign, 
  CreditCard, 
  Receipt, 
  Check, 
  ArrowRight,
  ArrowLeft,
  Calendar,
  MessageCircle,
  Clock,
  AlertCircle,
  TrendingUp,
  Plus,
  User,
  Phone
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface SaleData {
  customerName: string;
  customerPhone: string;
  amount: number;
  description: string;
  dueDate?: string;
  paymentType: 'cash' | 'credit';
}

// Trust Score System - like Uber's driver selection
const getTrustScoreBadge = (score: number) => {
  if (score >= 80) return { color: 'bg-green-500', text: 'text-white', label: 'Excellent', icon: '🟢' };
  if (score >= 60) return { color: 'bg-yellow-500', text: 'text-white', label: 'Good', icon: '🟡' };
  return { color: 'bg-red-500', text: 'text-white', label: 'Caution', icon: '🔴' };
};

// Recent customers with trust scores
const recentCustomers = [
  { name: 'Afia Serwaa', phone: '+233244123456', trustScore: 82, lastPurchase: '2 days ago' },
  { name: 'Kojo Mensah', phone: '+233501987654', trustScore: 45, lastPurchase: '1 week ago' },
  { name: 'Ama Boateng', phone: '+233277456789', trustScore: 78, lastPurchase: '3 days ago' },
];

export default function RecordSaleSimplified() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState(1);
  const [saleData, setSaleData] = useState<SaleData>({
    customerName: '',
    customerPhone: '',
    amount: 0,
    description: '',
    paymentType: 'cash'
  });

  // Record sale mutation
  const recordSaleMutation = useMutation({
    mutationFn: async (data: SaleData) => {
      return apiRequest('/api/seller/record-sale', 'POST', data);
    },
    onSuccess: (response) => {
      toast({
        title: "✅ Sale Recorded!",
        description: response.message || "Sale recorded successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/seller'] });
      setCurrentStep(4);
    },
    onError: () => {
      toast({
        title: "❌ Error",
        description: "Failed to record sale. Please try again.",
        variant: "destructive",
      });
    }
  });

  const isStepValid = () => {
    switch (currentStep) {
      case 1: return saleData.paymentType !== '';
      case 2: return saleData.customerName.trim() !== '' && saleData.customerPhone.trim() !== '';
      case 3: return saleData.amount > 0 && saleData.description.trim() !== '';
      default: return true;
    }
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    } else {
      recordSaleMutation.mutate(saleData);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const resetForm = () => {
    setSaleData({
      customerName: '',
      customerPhone: '',
      amount: 0,
      description: '',
      paymentType: 'cash'
    });
    setCurrentStep(1);
  };

  const selectCustomer = (customer: any) => {
    setSaleData({
      ...saleData,
      customerName: customer.name,
      customerPhone: customer.phone
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Header - Like Uber's trip creation */}
        <Card className="bg-gradient-to-r from-blue-500 to-green-500 text-white border-0 rounded-none md:rounded-b-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Link href="/seller">
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <h1 className="text-xl font-bold">Record Sale</h1>
              <div className="w-8"></div>
            </div>
            
            {/* Progress Indicator - Like Uber's step progress */}
            <div className="flex items-center space-x-2 mb-4">
              {[1, 2, 3].map((step) => (
                <div
                  key={step}
                  className={`h-2 flex-1 rounded-full ${
                    step <= currentStep ? 'bg-white' : 'bg-white/30'
                  }`}
                />
              ))}
            </div>
            
            <div className="text-center">
              <p className="text-blue-100 text-sm">
                Step {currentStep} of 3: {
                  currentStep === 1 ? 'Payment Type' :
                  currentStep === 2 ? 'Customer Info' :
                  'Sale Details'
                }
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="p-4 space-y-6">
          
          {/* Step 1: Payment Type - Like Uber's ride selection */}
          {currentStep === 1 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <DollarSign className="w-5 h-5" />
                  <span>Choose Payment Type</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  variant={saleData.paymentType === 'cash' ? 'default' : 'outline'}
                  className={`w-full h-16 justify-start border-2 ${
                    saleData.paymentType === 'cash' 
                      ? 'bg-green-500 hover:bg-green-600 border-green-500' 
                      : 'border-green-200 hover:border-green-300'
                  }`}
                  onClick={() => setSaleData({...saleData, paymentType: 'cash'})}
                  data-testid="cash-payment-button"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-foreground">Cash Payment</p>
                      <p className="text-sm text-muted-foreground">Immediate payment received</p>
                    </div>
                  </div>
                </Button>
                
                <Button
                  variant={saleData.paymentType === 'credit' ? 'default' : 'outline'}
                  className={`w-full h-16 justify-start border-2 ${
                    saleData.paymentType === 'credit' 
                      ? 'bg-blue-500 hover:bg-blue-600 border-blue-500' 
                      : 'border-blue-200 hover:border-blue-300'
                  }`}
                  onClick={() => setSaleData({...saleData, paymentType: 'credit'})}
                  data-testid="credit-payment-button"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <CreditCard className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-foreground">Credit Sale</p>
                      <p className="text-sm text-muted-foreground">Customer will pay later</p>
                    </div>
                  </div>
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Customer Info - Like Uber's contact selection */}
          {currentStep === 2 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="w-5 h-5" />
                  <span>Customer Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                
                {/* Quick Select Recent Customers */}
                {saleData.paymentType === 'credit' && (
                  <div className="space-y-3">
                    <Label className="text-sm font-medium">Recent Customers</Label>
                    {recentCustomers.map((customer, index) => {
                      const trustBadge = getTrustScoreBadge(customer.trustScore);
                      return (
                        <Button
                          key={index}
                          variant="outline"
                          className="w-full h-auto p-3 justify-start border-2 hover:border-blue-300"
                          onClick={() => selectCustomer(customer)}
                        >
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                <User className="w-5 h-5 text-blue-600" />
                              </div>
                              <div className="text-left">
                                <p className="font-medium">{customer.name}</p>
                                <p className="text-sm text-muted-foreground">{customer.lastPurchase}</p>
                              </div>
                            </div>
                            <Badge className={`${trustBadge.color} ${trustBadge.text} text-xs`}>
                              {trustBadge.icon} {customer.trustScore}
                            </Badge>
                          </div>
                        </Button>
                      );
                    })}
                    <div className="text-center text-sm text-muted-foreground">or add new customer below</div>
                  </div>
                )}
                
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="customerName">Customer Name</Label>
                    <Input
                      id="customerName"
                      type="text"
                      placeholder="Enter customer name"
                      value={saleData.customerName}
                      onChange={(e) => setSaleData({...saleData, customerName: e.target.value})}
                      className="h-12"
                      data-testid="customer-name-input"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="customerPhone">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="customerPhone"
                        type="tel"
                        placeholder="+233 24 123 4567"
                        value={saleData.customerPhone}
                        onChange={(e) => setSaleData({...saleData, customerPhone: e.target.value})}
                        className="h-12 pl-10"
                        data-testid="customer-phone-input"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Sale Details - Like Uber's trip details */}
          {currentStep === 3 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Receipt className="w-5 h-5" />
                  <span>Sale Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="amount">Amount (GH₵)</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="0.00"
                    value={saleData.amount || ''}
                    onChange={(e) => setSaleData({...saleData, amount: parseFloat(e.target.value) || 0})}
                    className="h-12 text-lg font-semibold"
                    data-testid="amount-input"
                  />
                </div>
                
                <div>
                  <Label htmlFor="description">Product/Service</Label>
                  <Textarea
                    id="description"
                    placeholder="e.g., Rice (3kg), Gari (2 bowls)"
                    value={saleData.description}
                    onChange={(e) => setSaleData({...saleData, description: e.target.value})}
                    className="h-20"
                    data-testid="description-input"
                  />
                </div>
                
                {/* Credit-specific fields */}
                {saleData.paymentType === 'credit' && (
                  <div>
                    <Label htmlFor="dueDate">Due Date (Optional)</Label>
                    <Input
                      id="dueDate"
                      type="date"
                      value={saleData.dueDate || ''}
                      onChange={(e) => setSaleData({...saleData, dueDate: e.target.value})}
                      min={new Date().toISOString().split('T')[0]}
                      className="h-12"
                      data-testid="due-date-input"
                    />
                    <div className="flex items-center mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <AlertCircle className="w-4 h-4 text-blue-600 mr-2" />
                      <p className="text-xs text-blue-700 dark:text-blue-300">
                        SMS reminders will be sent automatically
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Step 4: Success - Like Uber's trip confirmation */}
          {currentStep === 4 && (
            <Card className="text-center">
              <CardContent className="p-8">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="w-10 h-10 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Sale Recorded!</h2>
                <p className="text-muted-foreground mb-6">
                  {saleData.paymentType === 'credit' 
                    ? `Credit sale of GH₵${saleData.amount} recorded. SMS sent to ${saleData.customerName}.`
                    : `Cash sale of GH₵${saleData.amount} completed. GH₵${(saleData.amount * 0.15).toFixed(2)} auto-saved.`
                  }
                </p>
                
                <div className="flex items-center justify-center space-x-2 text-sm text-green-600 mb-6">
                  <TrendingUp className="w-4 h-4" />
                  <span>Building your credit profile...</span>
                </div>
                
                <div className="space-y-3">
                  <Button onClick={resetForm} variant="outline" className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Record Another Sale
                  </Button>
                  <Link href="/seller">
                    <Button className="w-full bg-green-500 hover:bg-green-600">
                      Back to Dashboard
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Navigation Buttons */}
          {currentStep <= 3 && (
            <div className="flex justify-between space-x-4">
              <Button 
                variant="outline" 
                onClick={handleBack}
                disabled={currentStep === 1}
                className="flex-1"
                data-testid="back-button"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              
              <Button 
                onClick={handleNext}
                disabled={!isStepValid() || recordSaleMutation.isPending}
                className="flex-1 bg-blue-500 hover:bg-blue-600"
                data-testid={currentStep === 3 ? "record-sale-button" : "next-button"}
              >
                {recordSaleMutation.isPending ? (
                  <div className="animate-spin w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full"></div>
                ) : currentStep === 3 ? (
                  <Receipt className="w-4 h-4 mr-2" />
                ) : (
                  <ArrowRight className="w-4 h-4 mr-2" />
                )}
                {recordSaleMutation.isPending ? 'Recording...' : currentStep === 3 ? 'Record Sale' : 'Next'}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}