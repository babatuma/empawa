import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Calendar, CalendarIcon, CreditCard, DollarSign, Phone, User, CheckCircle, Clock, Wallet } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format, addDays } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";

interface SaleData {
  customerName: string;
  customerPhone: string;
  amount: string;
  description: string;
  saleType: 'cash' | 'credit';
  dueDate?: Date;
}

export default function RecordSale() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [saleData, setSaleData] = useState<SaleData>({
    customerName: "",
    customerPhone: "",
    amount: "",
    description: "",
    saleType: 'cash'
  });
  const [showCalendar, setShowCalendar] = useState(false);

  // Get ledger summary to show context
  const { data: ledgerSummary } = useQuery({
    queryKey: ["/api/ledger/summary"],
    retry: false,
  });

  // Record sale mutation
  const recordSaleMutation = useMutation({
    mutationFn: async (data: SaleData) => {
      const endpoint = data.saleType === 'credit' 
        ? '/api/ledger/credit-sale' 
        : '/api/ledger/cash-sale';
      
      return await apiRequest(endpoint, 'POST', {
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        amount: parseFloat(data.amount),
        description: data.description,
        dueDate: data.dueDate?.toISOString(),
      });
    },
    onSuccess: (data) => {
      const saleAmount = parseFloat(saleData.amount);
      const autoSaveAmount = saleData.saleType === 'cash' ? saleAmount * 0.15 : 0;
      
      toast({
        title: "✅ Sale Recorded!",
        description: saleData.saleType === 'cash' 
          ? `Cash sale recorded! GHS ${autoSaveAmount.toFixed(2)} auto-saved to Digital Safe 🎉`
          : `Credit sale recorded! Added to your receivables.`,
        className: "bg-ghana-green text-white"
      });
      setStep(4); // Success step
      
      // Track analytics per spec
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', 'sale_record_completed', {
          type: saleData.saleType,
          amount: saleAmount
        });
        
        if (saleData.saleType === 'cash') {
          (window as any).gtag('event', 'autosave_incremented', {
            amount: autoSaveAmount
          });
        }
      }
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Record Sale",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleNext = () => {
    if (step === 1) {
      // Validate customer info
      if (!saleData.customerName.trim()) {
        toast({
          title: "Missing Information",
          description: "Please enter customer name",
          variant: "destructive",
        });
        return;
      }
      setStep(2);
    } else if (step === 2) {
      // Validate sale details
      if (!saleData.amount || parseFloat(saleData.amount) <= 0) {
        toast({
          title: "Invalid Amount",
          description: "Please enter a valid sale amount",
          variant: "destructive",
        });
        return;
      }
      if (saleData.saleType === 'credit' && !saleData.dueDate) {
        toast({
          title: "Missing Due Date",
          description: "Please select a due date for credit sales",
          variant: "destructive",
        });
        return;
      }
      setStep(3);
    } else if (step === 3) {
      // Record the sale
      recordSaleMutation.mutate(saleData);
    } else if (step === 4) {
      navigate("/ledger");
    }
  };

  const formatPhone = (phone: string) => {
    // Auto-format Ghana phone numbers
    let cleaned = phone.replace(/\D/g, '');
    if (cleaned.startsWith('0') && cleaned.length === 10) {
      cleaned = '233' + cleaned.slice(1);
    }
    if (cleaned.length === 12 && cleaned.startsWith('233')) {
      return '+' + cleaned;
    }
    return phone;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="mb-4"
            data-testid="button-back-home"
          >
            ← Back to Home
          </Button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Record Sale
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            4-step workflow to record sales and build credit
          </p>
        </div>

        {/* Progress indicator */}
        <div className="flex items-center mb-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step >= i 
                  ? 'bg-ghana-green text-white' 
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
              }`}>
                {step > i ? <CheckCircle className="w-4 h-4" /> : i}
              </div>
              {i < 4 && (
                <div className={`w-8 h-0.5 ${
                  step > i ? 'bg-ghana-green' : 'bg-gray-200 dark:bg-gray-700'
                }`} />
              )}
            </div>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              {step === 1 && (
                <>
                  <User className="w-5 h-5" />
                  <span>Customer Info</span>
                </>
              )}
              {step === 2 && (
                <>
                  <DollarSign className="w-5 h-5" />
                  <span>Sale Details</span>
                </>
              )}
              {step === 3 && (
                <>
                  <CheckCircle className="w-5 h-5" />
                  <span>Review & Confirm</span>
                </>
              )}
              {step === 4 && (
                <>
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>Sale Recorded!</span>
                </>
              )}
            </CardTitle>
            <CardDescription>
              {step === 1 && "Enter customer information"}
              {step === 2 && "Enter sale amount and payment method"}
              {step === 3 && "Review your sale details before recording"}
              {step === 4 && "Your sale has been successfully recorded"}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Step 1: Customer Information */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="customerName">Customer Name *</Label>
                  <Input
                    id="customerName"
                    placeholder="Customer's full name"
                    value={saleData.customerName}
                    onChange={(e) => setSaleData({ ...saleData, customerName: e.target.value })}
                    data-testid="input-customer-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerPhone">Phone Number (Optional)</Label>
                  <Input
                    id="customerPhone"
                    placeholder="+233201234567"
                    value={saleData.customerPhone}
                    onChange={(e) => setSaleData({ 
                      ...saleData, 
                      customerPhone: formatPhone(e.target.value) 
                    })}
                    data-testid="input-customer-phone"
                  />
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Phone number helps with payment reminders
                  </p>
                </div>
              </div>
            )}

            {/* Step 2: Sale Details */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Sale Amount (GHS) *</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    value={saleData.amount}
                    onChange={(e) => setSaleData({ ...saleData, amount: e.target.value })}
                    data-testid="input-amount"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="saleType">Payment Method *</Label>
                  <Select 
                    value={saleData.saleType} 
                    onValueChange={(value: 'cash' | 'credit') => {
                      setSaleData({ ...saleData, saleType: value });
                      // Set default due date for credit sales
                      if (value === 'credit' && !saleData.dueDate) {
                        setSaleData(prev => ({ ...prev, dueDate: addDays(new Date(), 7) }));
                      }
                    }}
                  >
                    <SelectTrigger data-testid="select-sale-type">
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">💰 Cash Payment</SelectItem>
                      <SelectItem value="credit">📝 Credit Sale</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {saleData.saleType === 'credit' && (
                  <div className="space-y-2">
                    <Label>Due Date *</Label>
                    <Popover open={showCalendar} onOpenChange={setShowCalendar}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-start text-left font-normal"
                          data-testid="button-due-date"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {saleData.dueDate ? format(saleData.dueDate, "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <CalendarComponent
                          mode="single"
                          selected={saleData.dueDate}
                          onSelect={(date) => {
                            setSaleData({ ...saleData, dueDate: date });
                            setShowCalendar(false);
                          }}
                          disabled={(date) => date < new Date()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      When should the customer pay back?
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea
                    id="description"
                    placeholder="What did you sell?"
                    value={saleData.description}
                    onChange={(e) => setSaleData({ ...saleData, description: e.target.value })}
                    rows={2}
                    data-testid="input-description"
                  />
                </div>

                {saleData.saleType === 'credit' && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
                        <CreditCard className="w-4 h-4" />
                        <span className="font-medium">Credit Sale Benefits</span>
                      </div>
                      {/* MANDATORY MVP: Trust Score Badge */}
                      <Badge className="bg-green-100 text-green-800 border-green-200" data-testid="trust-score-badge">
                        ⭐ Trust Score: Good
                      </Badge>
                    </div>
                    <p className="text-sm text-blue-600 dark:text-blue-400">
                      Recording credit sales helps build your credit score and unlocks access to business loans.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Customer:</span>
                    <span className="font-medium">{saleData.customerName}</span>
                  </div>
                  {saleData.customerPhone && (
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Phone:</span>
                      <span className="font-medium">{saleData.customerPhone}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Amount:</span>
                    <span className="font-bold text-lg">GHS {saleData.amount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Type:</span>
                    <Badge variant={saleData.saleType === 'credit' ? 'secondary' : 'default'}>
                      {saleData.saleType === 'credit' ? 'Credit Sale' : 'Cash Sale'}
                    </Badge>
                  </div>
                  {saleData.dueDate && (
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Due Date:</span>
                      <span className="font-medium">{format(saleData.dueDate, "PPP")}</span>
                    </div>
                  )}
                  {saleData.description && (
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Description:</span>
                      <p className="font-medium mt-1">{saleData.description}</p>
                    </div>
                  )}
                </div>

                {saleData.saleType === 'credit' && (
                  <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2 text-green-600 dark:text-green-400">
                        <Clock className="w-4 h-4" />
                        <span className="font-medium">What happens next?</span>
                      </div>
                      {/* MANDATORY MVP: Trust Score Update Preview */}
                      <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200" data-testid="trust-score-update">
                        🏆 Score +0.5
                      </Badge>
                    </div>
                    <div className="text-sm text-green-600 dark:text-green-400 space-y-1">
                      {saleData.customerPhone && (
                        <p>📱 Customer will receive SMS receipt</p>
                      )}
                      <p>🔔 Automatic payment reminders will be sent</p>
                      <p>📈 This sale will boost your credit score</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 4: Success */}
            {step === 4 && (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">Sale Successfully Recorded! 🎉</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Your {saleData.saleType} sale of GHS {saleData.amount} has been added to your ledger.
                  </p>
                  {saleData.saleType === 'cash' && (
                    <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg mt-3">
                      <p className="text-sm text-green-600 dark:text-green-400">
                        💰 GHS {(parseFloat(saleData.amount) * 0.15).toFixed(2)} auto-saved to your Business Safe!
                      </p>
                    </div>
                  )}
                </div>
                {saleData.saleType === 'credit' && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                    <p className="text-sm text-blue-600 dark:text-blue-400">
                      🎉 Credit sale recorded! Your credit score will be updated tonight.
                    </p>
                  </div>
                )}
                
                <div className="space-y-3 pt-4">
                  {saleData.saleType === 'cash' ? (
                    <Button
                      onClick={() => navigate('/money')}
                      className="w-full bg-ghana-green hover:bg-ghana-green/90"
                      data-testid="button-view-money"
                    >
                      <Wallet className="w-4 h-4 mr-2" />
                      View Digital Safe
                    </Button>
                  ) : (
                    <Button
                      onClick={() => navigate('/seller/receivables')}
                      className="w-full bg-ghana-green hover:bg-ghana-green/90"
                      data-testid="button-view-receivables"
                    >
                      <CreditCard className="w-4 h-4 mr-2" />
                      View Receivables
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    onClick={() => {
                      setStep(1);
                      setSaleData({
                        customerName: '',
                        customerPhone: '',
                        amount: '',
                        saleType: 'cash',
                        description: '',
                        dueDate: undefined
                      });
                    }}
                    className="w-full"
                    data-testid="button-record-another"
                  >
                    Record Another Sale
                  </Button>
                </div>
              </div>
            )}

            <Separator />

            {/* Action Buttons */}
            <div className="flex justify-between">
              {step > 1 && step < 4 && (
                <Button
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  data-testid="button-previous"
                >
                  Previous
                </Button>
              )}
              
              <Button
                onClick={handleNext}
                disabled={recordSaleMutation.isPending}
                className="ml-auto bg-ghana-green hover:bg-ghana-green/90"
                data-testid="button-next"
              >
                {step === 1 && "Continue"}
                {step === 2 && "Review Sale"}
                {step === 3 && "Record Sale"}
                {step === 4 && "View Ledger"}
                {recordSaleMutation.isPending && " Recording..."}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats (if available) */}
        {ledgerSummary && step < 4 && (
          <Card className="mt-4">
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-ghana-green">
                    GHS {(ledgerSummary as any)?.totalSales90d?.toFixed(2) || '0.00'}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Sales (90d)</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-600">
                    GHS {(ledgerSummary as any)?.creditSales90d?.toFixed(2) || '0.00'}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Credit Sales (90d)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}