import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, CreditCard, Smartphone, Banknote, Check } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface CreditDebt {
  id: number;
  sellerName: string;
  amount: number;
  dueDate: string;
  description: string;
  status: 'active' | 'overdue';
}

export default function CreditPayment() {
  const { toast } = useToast();
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('momo');
  const [paymentAmount, setPaymentAmount] = useState<string>('');
  const [selectedDebt, setSelectedDebt] = useState<CreditDebt | null>(null);

  // Mock credit debts - replace with real data
  const creditDebts: CreditDebt[] = [
    {
      id: 1,
      sellerName: "Ama's Fashion",
      amount: 120.50,
      dueDate: "2024-09-15",
      description: "2 kente cloths, 1 headwrap",
      status: 'active'
    },
    {
      id: 2,
      sellerName: "Kwame Electronics",
      amount: 85.00,
      dueDate: "2024-09-10",
      description: "Phone charger, bluetooth speaker",
      status: 'overdue'
    },
    {
      id: 3,
      sellerName: "Mama Esi's Store",
      amount: 45.75,
      dueDate: "2024-09-20",
      description: "Rice, oil, tomatoes",
      status: 'active'
    }
  ];

  const paymentMethods = [
    { id: 'momo', name: 'MTN Mobile Money', icon: '📱', color: 'bg-yellow-500' },
    { id: 'vodafone', name: 'Vodafone Cash', icon: '💳', color: 'bg-red-500' },
    { id: 'cash', name: 'Cash Payment', icon: '💵', color: 'bg-green-500' }
  ];

  const handlePayment = async (debt: CreditDebt) => {
    if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid payment amount",
        variant: "destructive",
      });
      return;
    }

    // Simulate payment processing
    toast({
      title: "Payment Initiated",
      description: `GH₵${paymentAmount} payment to ${debt.sellerName} is being processed...`,
    });

    // Simulate success after 2 seconds
    setTimeout(() => {
      toast({
        title: "Payment Successful! 🎉",
        description: `You've paid GH₵${paymentAmount} to ${debt.sellerName}. Your credit score improved!`,
      });
      setPaymentAmount('');
      setSelectedDebt(null);
    }, 2000);
  };

  if (selectedDebt) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
        <div className="max-w-2xl mx-auto p-4">
          {/* Header */}
          <div className="flex items-center space-x-4 mb-6">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSelectedDebt(null)}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-semibold">Pay Credit</h1>
          </div>

          {/* Debt Details */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <Avatar>
                  <AvatarFallback className="bg-ghana-green text-white">
                    {selectedDebt.sellerName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-medium">{selectedDebt.sellerName}</h3>
                  <Badge variant={selectedDebt.status === 'overdue' ? 'destructive' : 'default'}>
                    {selectedDebt.status === 'overdue' ? 'Overdue' : 'Active'}
                  </Badge>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Amount Owed:</span>
                  <span className="font-bold text-lg">GH₵{selectedDebt.amount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Due Date:</span>
                  <span>{new Date(selectedDebt.dueDate).toLocaleDateString()}</span>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Items:</span>
                  <p className="text-sm">{selectedDebt.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Amount */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Payment Amount</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">GH₵</span>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    className="pl-12 text-lg"
                    step="0.01"
                    max={selectedDebt.amount}
                  />
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPaymentAmount((selectedDebt.amount / 2).toFixed(2))}
                  >
                    Half
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPaymentAmount(selectedDebt.amount.toFixed(2))}
                  >
                    Full Amount
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Payment Method</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {paymentMethods.map((method) => (
                  <div
                    key={method.id}
                    className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                      selectedPaymentMethod === method.id
                        ? 'border-ghana-green bg-ghana-green/10'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedPaymentMethod(method.id)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-lg ${method.color} flex items-center justify-center text-white`}>
                        {method.icon}
                      </div>
                      <span className="font-medium">{method.name}</span>
                      {selectedPaymentMethod === method.id && (
                        <Check className="w-5 h-5 text-ghana-green ml-auto" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Pay Button */}
          <Button
            onClick={() => handlePayment(selectedDebt)}
            className="w-full bg-ghana-green hover:bg-ghana-green/90 h-12 text-lg"
            disabled={!paymentAmount || parseFloat(paymentAmount) <= 0}
          >
            Pay GH₵{paymentAmount || '0.00'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      <div className="max-w-2xl mx-auto p-4">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-6">
          <Link href="/messages">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-xl font-semibold">Pay Credit Debt</h1>
        </div>

        {/* Summary */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-ghana-green">
                GH₵{creditDebts.reduce((sum, debt) => sum + debt.amount, 0).toFixed(2)}
              </h2>
              <p className="text-gray-600">Total Credit Owed</p>
              <div className="flex justify-center space-x-4 mt-4 text-sm">
                <div className="text-center">
                  <span className="block font-semibold text-red-600">
                    {creditDebts.filter(d => d.status === 'overdue').length}
                  </span>
                  <span className="text-gray-600">Overdue</span>
                </div>
                <div className="text-center">
                  <span className="block font-semibold text-green-600">
                    {creditDebts.filter(d => d.status === 'active').length}
                  </span>
                  <span className="text-gray-600">Active</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Credit Debts List */}
        <div className="space-y-4">
          {creditDebts.map((debt) => (
            <Card key={debt.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarFallback className="bg-ghana-green text-white">
                        {debt.sellerName.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-medium">{debt.sellerName}</h3>
                      <p className="text-sm text-gray-600">{debt.description}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge variant={debt.status === 'overdue' ? 'destructive' : 'default'} className="text-xs">
                          {debt.status === 'overdue' ? 'Overdue' : 'Active'}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          Due {new Date(debt.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">GH₵{debt.amount.toFixed(2)}</div>
                    <Button
                      size="sm"
                      className="bg-ghana-green hover:bg-ghana-green/90 mt-2"
                      onClick={() => setSelectedDebt(debt)}
                    >
                      Pay Now
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Credit Score Benefit */}
        <Card className="mt-6 bg-gradient-to-r from-ghana-green/10 to-blue-500/10">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="bg-ghana-green rounded-full p-2">
                <CreditCard className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-medium">Build Your Credit Score</h3>
                <p className="text-sm text-gray-600">
                  Every on-time payment improves your credit score and unlocks better deals!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}