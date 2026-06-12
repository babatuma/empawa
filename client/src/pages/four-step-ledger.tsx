import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { 
  ArrowLeft, 
  ArrowRight, 
  Check, 
  CreditCard, 
  DollarSign, 
  User, 
  Calendar,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth, authenticatedApiRequest } from "@/hooks/use-auth";

interface StepData {
  // Step 1: Customer Info
  customerName: string;
  customerPhone: string;
  
  // Step 2: Sale Details  
  amount: string;
  description: string;
  
  // Step 3: Payment Terms
  paymentType: 'cash' | 'credit';
  creditDays?: number;
  
  // Step 4: Confirmation (no additional data)
}

export default function FourStepLedger() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<StepData>({
    customerName: "",
    customerPhone: "",
    amount: "",
    description: "",
    paymentType: 'cash',
    creditDays: 7
  });
  
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Record sale mutation
  const recordSaleMutation = useMutation({
    mutationFn: async (data: StepData) => {
      const endpoint = data.paymentType === 'credit' 
        ? '/api/ledger/credit-sale' 
        : '/api/ledger/cash-sale';
      
      const dueDate = data.paymentType === 'credit' && data.creditDays
        ? new Date(Date.now() + (data.creditDays * 24 * 60 * 60 * 1000))
        : undefined;
      
      return await authenticatedApiRequest('POST', endpoint, {
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        amount: parseFloat(data.amount),
        description: data.description,
        dueDate: dueDate?.toISOString(),
      });
    },
    onSuccess: () => {
      setIsSubmitted(true);
      queryClient.invalidateQueries({ queryKey: ['/api/ledger/summary'] });
      queryClient.invalidateQueries({ queryKey: ['/api/ledger/financial-fingerprint'] });
      queryClient.invalidateQueries({ queryKey: ['/api/credit/dynamic-score'] });
      
      toast({
        title: "✅ Sale Recorded Successfully!",
        description: `${formData.paymentType === 'credit' ? 'Credit' : 'Cash'} sale of GHS ${formData.amount} has been recorded.`,
        duration: 5000
      });
    },
    onError: (error: any) => {
      toast({
        title: "❌ Failed to Record Sale",
        description: error.message || "Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else if (currentStep === 4) {
      recordSaleMutation.mutate(formData);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const updateFormData = (updates: Partial<StepData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return formData.customerName.trim() && formData.customerPhone.trim();
      case 2:
        return formData.amount.trim() && parseFloat(formData.amount) > 0 && formData.description.trim();
      case 3:
        return formData.paymentType && (formData.paymentType === 'cash' || formData.creditDays);
      case 4:
        return true;
      default:
        return false;
    }
  };

  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Seller Only</h2>
          <p className="text-gray-600 dark:text-gray-400">Sale recording is only available for sellers</p>
        </div>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 pb-nav" data-testid="success-screen">
        <div className="max-w-md mx-auto pt-8">
          <Card className="border-green-200 bg-green-50 dark:bg-green-900/20">
            <CardContent className="pt-6 text-center">
              <CheckCircle2 className="h-16 w-16 text-green-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-green-900 dark:text-green-100 mb-2">
                Sale Recorded!
              </h2>
              <p className="text-green-800 dark:text-green-200 mb-6">
                Your {formData.paymentType} sale of GHS {formData.amount} to {formData.customerName} has been successfully recorded.
              </p>
              
              <div className="space-y-3 mb-6">
                <Button 
                  onClick={() => {
                    setCurrentStep(1);
                    setFormData({
                      customerName: "",
                      customerPhone: "",
                      amount: "",
                      description: "",
                      paymentType: 'cash',
                      creditDays: 7
                    });
                    setIsSubmitted(false);
                  }}
                  className="w-full"
                  data-testid="record-another-sale"
                >
                  Record Another Sale
                </Button>
                
                <Button 
                  variant="outline" 
                  onClick={() => navigate('/seller')}
                  className="w-full"
                  data-testid="back-to-dashboard"
                >
                  Back to Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 pb-nav" data-testid="four-step-ledger-page">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/seller')}
            className="mb-4"
            data-testid="back-to-dashboard"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Record Sale
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Quick 4-step process to record your sales
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-between mb-8">
          {[1, 2, 3, 4].map((step) => (
            <div key={step} className="flex items-center">
              <div className={`
                w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                ${step <= currentStep 
                  ? 'bg-ghana-green text-white' 
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                }
              `}>
                {step < currentStep ? (
                  <Check className="h-4 w-4" />
                ) : (
                  step
                )}
              </div>
              {step < 4 && (
                <div className={`
                  h-0.5 w-8 mx-2
                  ${step < currentStep 
                    ? 'bg-ghana-green' 
                    : 'bg-gray-200 dark:bg-gray-700'
                  }
                `} />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              {currentStep === 1 && <User className="h-5 w-5" />}
              {currentStep === 2 && <DollarSign className="h-5 w-5" />}
              {currentStep === 3 && <CreditCard className="h-5 w-5" />}
              {currentStep === 4 && <CheckCircle2 className="h-5 w-5" />}
              <span>
                {currentStep === 1 && "Customer Information"}
                {currentStep === 2 && "Sale Details"}
                {currentStep === 3 && "Payment Terms"}
                {currentStep === 4 && "Review & Confirm"}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            
            {/* Step 1: Customer Info */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="customerName">Customer Name</Label>
                  <Input
                    id="customerName"
                    value={formData.customerName}
                    onChange={(e) => updateFormData({ customerName: e.target.value })}
                    placeholder="Enter customer's full name"
                    data-testid="input-customer-name"
                  />
                </div>
                <div>
                  <Label htmlFor="customerPhone">Phone Number</Label>
                  <Input
                    id="customerPhone"
                    value={formData.customerPhone}
                    onChange={(e) => updateFormData({ customerPhone: e.target.value })}
                    placeholder="+233 24 123 4567"
                    data-testid="input-customer-phone"
                  />
                </div>
              </div>
            )}

            {/* Step 2: Sale Details */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="amount">Sale Amount (GHS)</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={formData.amount}
                    onChange={(e) => updateFormData({ amount: e.target.value })}
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    data-testid="input-amount"
                  />
                </div>
                <div>
                  <Label htmlFor="description">What did you sell?</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => updateFormData({ description: e.target.value })}
                    placeholder="e.g., 2 bags of rice, cooking oil, vegetables..."
                    rows={3}
                    data-testid="input-description"
                  />
                </div>
              </div>
            )}

            {/* Step 3: Payment Terms */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <div>
                  <Label>Payment Type</Label>
                  <Select 
                    value={formData.paymentType} 
                    onValueChange={(value: 'cash' | 'credit') => updateFormData({ paymentType: value })}
                  >
                    <SelectTrigger data-testid="select-payment-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">Cash Payment</SelectItem>
                      <SelectItem value="credit">Credit Sale</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {formData.paymentType === 'credit' && (
                  <div>
                    <Label>Credit Period</Label>
                    <Select 
                      value={formData.creditDays?.toString()} 
                      onValueChange={(value) => updateFormData({ creditDays: parseInt(value) })}
                    >
                      <SelectTrigger data-testid="select-credit-days">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="3">3 days</SelectItem>
                        <SelectItem value="7">1 week</SelectItem>
                        <SelectItem value="14">2 weeks</SelectItem>
                        <SelectItem value="30">1 month</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            )}

            {/* Step 4: Review */}
            {currentStep === 4 && (
              <div className="space-y-4">
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Customer:</span>
                    <span className="font-medium">{formData.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Phone:</span>
                    <span className="font-medium">{formData.customerPhone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Amount:</span>
                    <span className="font-bold text-ghana-green">GHS {formData.amount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Items:</span>
                    <span className="font-medium">{formData.description}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Payment:</span>
                    <div className="text-right">
                      <Badge variant={formData.paymentType === 'cash' ? 'default' : 'secondary'}>
                        {formData.paymentType === 'cash' ? 'Cash' : `Credit (${formData.creditDays} days)`}
                      </Badge>
                    </div>
                  </div>
                </div>
                
                <div className="text-center text-sm text-gray-600 dark:text-gray-400">
                  Please review the details above before confirming
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 1}
            data-testid="button-back"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>

          <Button
            onClick={handleNext}
            disabled={!isStepValid() || recordSaleMutation.isPending}
            data-testid="button-next"
          >
            {recordSaleMutation.isPending ? (
              <>
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                Recording...
              </>
            ) : currentStep === 4 ? (
              <>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Record Sale
              </>
            ) : (
              <>
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}