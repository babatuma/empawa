import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { RecordSaleSkeleton } from "@/components/seller-loading-states";
import { 
  ArrowLeft, 
  ArrowRight, 
  CreditCard, 
  Banknote, 
  User, 
  Phone, 
  ShoppingBag, 
  CheckCircle, 
  PiggyBank,
  Clock,
  Zap,
  Star
} from "lucide-react";

// Format currency helper
const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

interface SaleData {
  paymentType: 'cash' | 'credit' | '';
  customerName: string;
  customerPhone: string;
  productName: string;
  amount: number;
  notes: string;
  creditDueDays?: number;
}

export default function SellerRecordSale() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [saleData, setSaleData] = useState<SaleData>({
    paymentType: '',
    customerName: '',
    customerPhone: '',
    productName: '',
    amount: 0,
    notes: '',
    creditDueDays: 14
  });

  // Fetch recent customers with trust scores for smart suggestions
  const { data: recentCustomers, isLoading } = useQuery({
    queryKey: ['/api/seller/recent-customers'],
    queryFn: () => Promise.resolve([
      { name: 'Akosua Mensah', phone: '+233244123456', lastPurchase: '2024-08-25', trustScore: 82, latePayments: 0 },
      { name: 'Kwame Asante', phone: '+233555987654', lastPurchase: '2024-08-20', trustScore: 45, latePayments: 2 },
      { name: 'Ama Boateng', phone: '+233276543210', lastPurchase: '2024-08-18', trustScore: 75, latePayments: 1 },
      { name: 'Yaw Osei', phone: '+233208765432', lastPurchase: '2024-08-15', trustScore: null, latePayments: 0 },
      { name: 'Efua Darko', phone: '+233501234567', lastPurchase: '2024-08-10', trustScore: 92, latePayments: 0 }
    ])
  });

  // Record sale mutation
  const recordSaleMutation = useMutation({
    mutationFn: async (data: SaleData) => {
      return apiRequest('/api/seller/record-sale', 'POST', data);
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['/api/transactions/seller'] });
      queryClient.invalidateQueries({ queryKey: ['/api/credit-ledger/seller'] });
      
      toast({
        title: "🎉 Sale Recorded!",
        description: response.autoSaved > 0 
          ? `Sale recorded! ${formatCurrency(response.autoSaved)} auto-saved to Digital Safe.`
          : "Sale recorded successfully!",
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

  // Show loading skeleton while fetching data
  if (isLoading) {
    return <RecordSaleSkeleton />;
  }

  // Trust Score badge helper
  const getTrustBadge = (score: number | null, latePayments: number) => {
    if (score === null) return { icon: '⚪', label: 'New Buyer', color: 'bg-gray-100 text-gray-800' };
    if (score >= 80) return { icon: '🟢', label: 'Reliable', color: 'bg-green-100 text-green-800' };
    if (score >= 60) return { icon: '🟡', label: 'Fair', color: 'bg-yellow-100 text-yellow-800' };
    return { icon: '🔴', label: 'Risky', color: 'bg-red-100 text-red-800' };
  };

  const progress = (currentStep / 4) * 100;

  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else {
      recordSaleMutation.mutate(saleData);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      navigate('/seller');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-md mx-auto space-y-6">
        
        {/* Header with Progress - Like Uber's Ride Flow */}
        <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={prevStep}
                className="text-white hover:bg-white/20"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="text-center">
                <h1 className="text-xl font-bold">Record Sale</h1>
                <p className="text-green-100 text-sm">Step {currentStep} of 4</p>
              </div>
              <div className="w-8"></div>
            </div>
            <Progress value={progress} className="h-2 bg-green-400/30" />
          </CardContent>
        </Card>

        {/* Step 1: Payment Type - Like Uber's Ride Selection */}
        {currentStep === 1 && (
          <Card className="bg-white dark:bg-gray-800 shadow-lg border-0">
            <CardHeader className="text-center pb-4">
              <CardTitle className="flex items-center justify-center space-x-2">
                <Zap className="w-6 h-6 text-blue-600" />
                <span>How did they pay?</span>
              </CardTitle>
              <CardDescription>Choose payment method for this sale</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                size="lg"
                variant={saleData.paymentType === 'cash' ? 'default' : 'outline'}
                className={`w-full h-20 ${saleData.paymentType === 'cash' 
                  ? 'bg-green-500 hover:bg-green-600 text-white' 
                  : 'border-2 hover:border-green-400'}`}
                onClick={() => setSaleData(prev => ({ ...prev, paymentType: 'cash' }))}
                data-testid="payment-cash"
              >
                <div className="flex items-center space-x-4">
                  <Banknote className="w-8 h-8" />
                  <div className="text-left">
                    <p className="text-lg font-semibold">Cash Payment</p>
                    <p className="text-sm opacity-80">Immediate payment received</p>
                  </div>
                </div>
              </Button>

              <Button
                size="lg"
                variant={saleData.paymentType === 'credit' ? 'default' : 'outline'}
                className={`w-full h-20 ${saleData.paymentType === 'credit' 
                  ? 'bg-blue-500 hover:bg-blue-600 text-white' 
                  : 'border-2 hover:border-blue-400'}`}
                onClick={() => setSaleData(prev => ({ ...prev, paymentType: 'credit' }))}
                data-testid="payment-credit"
              >
                <div className="flex items-center space-x-4">
                  <CreditCard className="w-8 h-8" />
                  <div className="text-left">
                    <p className="text-lg font-semibold">Credit Sale</p>
                    <p className="text-sm opacity-80">Customer will pay later</p>
                  </div>
                </div>
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Customer Info - Like CashApp's Send To */}
        {currentStep === 2 && (
          <Card className="bg-white dark:bg-gray-800 shadow-lg border-0">
            <CardHeader className="text-center pb-4">
              <CardTitle className="flex items-center justify-center space-x-2">
                <User className="w-6 h-6 text-blue-600" />
                <span>Who's the customer?</span>
              </CardTitle>
              <CardDescription>Enter customer details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Recent Customers Quick Select */}
              {recentCustomers && recentCustomers.length > 0 && (
                <div>
                  <Label className="text-sm text-muted-foreground mb-2 block">Recent Customers</Label>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {recentCustomers.slice(0, 4).map((customer: any, index: number) => {
                      const trustBadge = getTrustBadge(customer.trustScore, customer.latePayments);
                      return (
                        <Button
                          key={index}
                          variant="outline"
                          className="w-full h-16 justify-start border-2 hover:border-blue-400"
                          onClick={() => setSaleData(prev => ({
                            ...prev,
                            customerName: customer.name,
                            customerPhone: customer.phone
                          }))}
                        >
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                                <User className="w-5 h-5" />
                              </div>
                              <div className="text-left">
                                <p className="font-medium">{customer.name}</p>
                                <p className="text-xs text-muted-foreground">{customer.phone}</p>
                              </div>
                            </div>
                            <Badge className={`${trustBadge.color} text-xs`}>
                              {trustBadge.icon} {trustBadge.label}
                              {customer.trustScore && ` (${customer.trustScore})`}
                            </Badge>
                          </div>
                        </Button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Manual Entry */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="customer-name">Customer Name</Label>
                  <Input
                    id="customer-name"
                    placeholder="Enter customer name"
                    value={saleData.customerName}
                    onChange={(e) => setSaleData(prev => ({ ...prev, customerName: e.target.value }))}
                    className="h-12 text-lg border-2"
                    data-testid="input-customer-name"
                  />
                </div>

                <div>
                  <Label htmlFor="customer-phone">Phone Number</Label>
                  <Input
                    id="customer-phone"
                    placeholder="+233 24 123 4567"
                    value={saleData.customerPhone}
                    onChange={(e) => setSaleData(prev => ({ ...prev, customerPhone: e.target.value }))}
                    className="h-12 text-lg border-2"
                    data-testid="input-customer-phone"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Product & Amount - Like CashApp's Send Amount */}
        {currentStep === 3 && (
          <Card className="bg-white dark:bg-gray-800 shadow-lg border-0">
            <CardHeader className="text-center pb-4">
              <CardTitle className="flex items-center justify-center space-x-2">
                <ShoppingBag className="w-6 h-6 text-blue-600" />
                <span>What did you sell?</span>
              </CardTitle>
              <CardDescription>Product details and amount</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="product-name">Product Name</Label>
                <Input
                  id="product-name"
                  placeholder="e.g., Rice (1 bag), Tomatoes (3 pieces)"
                  value={saleData.productName}
                  onChange={(e) => setSaleData(prev => ({ ...prev, productName: e.target.value }))}
                  className="h-12 text-lg border-2"
                  data-testid="input-product-name"
                />
              </div>

              <div>
                <Label htmlFor="amount">Sale Amount</Label>
                <div className="relative">
                  <span className="absolute left-4 top-4 text-lg font-semibold text-gray-500">GH₵</span>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={saleData.amount || ''}
                    onChange={(e) => setSaleData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                    className="h-14 text-2xl font-bold pl-12 border-2"
                    data-testid="input-amount"
                  />
                </div>
              </div>

              {saleData.paymentType === 'credit' && (
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200">
                  <div className="flex items-center space-x-2 mb-3">
                    <Clock className="w-5 h-5 text-blue-600" />
                    <Label className="font-medium">Credit Payment Terms</Label>
                  </div>
                  <div>
                    <Label htmlFor="due-days">Payment due in (days)</Label>
                    <Input
                      id="due-days"
                      type="number"
                      value={saleData.creditDueDays}
                      onChange={(e) => setSaleData(prev => ({ ...prev, creditDueDays: parseInt(e.target.value) || 14 }))}
                      className="h-10 mt-1"
                      data-testid="input-due-days"
                    />
                  </div>
                </div>
              )}

              <div>
                <Label htmlFor="notes">Notes (optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Any additional notes..."
                  value={saleData.notes}
                  onChange={(e) => setSaleData(prev => ({ ...prev, notes: e.target.value }))}
                  className="h-20 border-2"
                  data-testid="input-notes"
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Confirmation - Like Uber's Confirm Ride */}
        {currentStep === 4 && (
          <Card className="bg-white dark:bg-gray-800 shadow-lg border-0">
            <CardHeader className="text-center pb-4">
              <CardTitle className="flex items-center justify-center space-x-2">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <span>Confirm Sale</span>
              </CardTitle>
              <CardDescription>Review and complete the transaction</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Sale Summary */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Customer:</span>
                  <span className="font-medium">{saleData.customerName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Product:</span>
                  <span className="font-medium">{saleData.productName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Amount:</span>
                  <span className="text-2xl font-bold text-green-600">
                    {formatCurrency(saleData.amount)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Payment:</span>
                  <Badge variant={saleData.paymentType === 'cash' ? 'default' : 'outline'}>
                    {saleData.paymentType === 'cash' ? '💰 Cash' : '📋 Credit'}
                  </Badge>
                </div>
                {saleData.paymentType === 'credit' && (
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Due in:</span>
                    <span className="font-medium">{saleData.creditDueDays} days</span>
                  </div>
                )}
              </div>

              {/* Auto-save notification for cash sales */}
              {saleData.paymentType === 'cash' && saleData.amount > 0 && (
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border border-green-200">
                  <div className="flex items-center space-x-2">
                    <PiggyBank className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="text-sm font-medium text-green-800 dark:text-green-200">
                        Auto-Save Active
                      </p>
                      <p className="text-xs text-green-700 dark:text-green-300">
                        {formatCurrency(saleData.amount * 0.15)} (15%) will be saved to your Digital Safe
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Action Button - Like Uber's Confirm Button */}
        <Button
          size="lg"
          onClick={nextStep}
          disabled={
            (currentStep === 1 && !saleData.paymentType) ||
            (currentStep === 2 && (!saleData.customerName || !saleData.customerPhone)) ||
            (currentStep === 3 && (!saleData.productName || saleData.amount <= 0)) ||
            recordSaleMutation.isPending
          }
          className="w-full h-16 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white text-xl font-semibold"
          data-testid="button-next-step"
        >
          {recordSaleMutation.isPending ? (
            <div className="flex items-center space-x-2">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Recording Sale...</span>
            </div>
          ) : currentStep === 4 ? (
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-6 h-6" />
              <span>RECORD SALE</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <span>CONTINUE</span>
              <ArrowRight className="w-6 h-6" />
            </div>
          )}
        </Button>

        {/* Bottom Spacing */}
        <div className="h-20"></div>
      </div>
    </div>
  );
}