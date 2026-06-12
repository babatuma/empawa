import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Smartphone, CreditCard, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

export default function AddMoney() {
  const [amount, setAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('momo');

  const paymentMethods = [
    {
      id: 'momo',
      name: 'MTN Mobile Money',
      icon: Smartphone,
      description: 'Add from your MTN MoMo wallet',
      color: 'text-yellow-600'
    },
    {
      id: 'vodafone',
      name: 'Vodafone Cash',
      icon: Smartphone,
      description: 'Add from your Vodafone Cash account',
      color: 'text-red-600'
    },
    {
      id: 'bank',
      name: 'Bank Transfer',
      icon: CreditCard,
      description: 'Transfer from your bank account',
      color: 'text-blue-600'
    }
  ];

  const quickAmounts = [10, 20, 50, 100, 200, 500];

  const handleAddMoney = () => {
    const amountNum = parseFloat(amount);
    if (amountNum > 0) {
      // In a real app, this would integrate with payment APIs
      alert(`Adding ${formatCurrency(amountNum)} via ${paymentMethods.find(m => m.id === selectedMethod)?.name}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Header */}
        <div className="bg-white dark:bg-gray-900 border-b p-4">
          <div className="flex items-center space-x-3">
            <Link href="/money">
              <Button variant="ghost" size="sm" className="p-2">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold">Add Money</h1>
              <p className="text-sm text-muted-foreground">Top up your Empawa balance</p>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-6">
          {/* Amount Input */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <Wallet className="w-5 h-5 mr-2 text-green-500" />
                Enter Amount
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (GH₵)</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                    GH₵
                  </span>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="1"
                    max="5000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="pl-12 text-lg"
                  />
                </div>
              </div>

              {/* Quick Amount Buttons */}
              <div>
                <Label className="text-sm">Quick amounts:</Label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {quickAmounts.map((quickAmount) => (
                    <Button
                      key={quickAmount}
                      variant="outline"
                      size="sm"
                      onClick={() => setAmount(quickAmount.toString())}
                    >
                      {formatCurrency(quickAmount)}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Methods */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Payment Method</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {paymentMethods.map((method) => (
                <div
                  key={method.id}
                  onClick={() => setSelectedMethod(method.id)}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                    selectedMethod === method.id
                      ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                      : 'border-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center ${method.color}`}>
                      <method.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">{method.name}</div>
                      <div className="text-sm text-muted-foreground">{method.description}</div>
                    </div>
                    {selectedMethod === method.id && (
                      <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Add Money Button */}
          <Button 
            onClick={handleAddMoney}
            disabled={!amount || parseFloat(amount) <= 0}
            className="w-full bg-green-500 hover:bg-green-600 text-base py-6"
          >
            Add {amount ? formatCurrency(parseFloat(amount) || 0) : 'Money'}
          </Button>

          {/* Info */}
          <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg">
            <p className="text-sm text-blue-700 dark:text-blue-300">
              💡 <strong>Pro tip:</strong> Keep money in your Empawa wallet to quickly pay sellers when you find great deals!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}