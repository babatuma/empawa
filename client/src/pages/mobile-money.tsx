import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  CreditCard,
  Smartphone,
  Shield,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Plus,
  Minus,
  RefreshCw,
  Star,
  TrendingUp,
  Banknote,
  Zap
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { formatCurrency } from "@/lib/auth-utils";
import { Link, useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface MobileMoneyAccount {
  id: number;
  provider: 'mtn' | 'vodafone' | 'airteltigo';
  phoneNumber: string;
  accountName: string;
  isVerified: boolean;
  balance?: number;
  isDefault: boolean;
}

interface PaymentRequest {
  id: number;
  amount: number;
  recipient: {
    name: string;
    phone: string;
    provider: string;
  };
  purpose: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: string;
  transactionId?: string;
}

interface MobileMoneySavings {
  totalSaved: number;
  monthlyTarget: number;
  currentStreak: number;
  autoSaveEnabled: boolean;
  dailyAutoSave: number;
}

export default function MobileMoney() {
  const [activeTab, setActiveTab] = useState<'send' | 'receive' | 'savings' | 'history'>('send');
  const [amount, setAmount] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [purpose, setPurpose] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<'mtn' | 'vodafone' | 'airteltigo'>('mtn');
  
  // Add Account Modal States
  const [showAddAccountModal, setShowAddAccountModal] = useState(false);
  const [newAccountProvider, setNewAccountProvider] = useState<'mtn' | 'vodafone' | 'airteltigo'>('mtn');
  const [newAccountPhone, setNewAccountPhone] = useState('');
  const [newAccountName, setNewAccountName] = useState('');

  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Mock data for demo
  const mobileMoneyAccounts: MobileMoneyAccount[] = [
    {
      id: 1,
      provider: 'mtn',
      phoneNumber: '+233501234567',
      accountName: 'Demo User',
      isVerified: true,
      balance: 485.75,
      isDefault: true
    },
    {
      id: 2,
      provider: 'vodafone',
      phoneNumber: '+233205678901',
      accountName: 'Demo User',
      isVerified: false,
      isDefault: false
    }
  ];

  const recentTransactions: PaymentRequest[] = [
    {
      id: 1,
      amount: 50,
      recipient: { name: "Akua's Fashion", phone: '+233507654321', provider: 'MTN' },
      purpose: 'Kente Cloth Purchase',
      status: 'completed',
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      transactionId: 'MTN240125001'
    },
    {
      id: 2,
      amount: 25,
      recipient: { name: "Kofi Electronics", phone: '+233241234567', provider: 'Vodafone' },
      purpose: 'Phone Accessories',
      status: 'completed',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      transactionId: 'VOD240124002'
    },
    {
      id: 3,
      amount: 100,
      recipient: { name: "Digital Safe", phone: '+233000000000', provider: 'System' },
      purpose: 'Auto-Save Deposit',
      status: 'completed',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      transactionId: 'SAV240123001'
    }
  ];

  const savings: MobileMoneySavings = {
    totalSaved: 1247.50,
    monthlyTarget: 500,
    currentStreak: 12,
    autoSaveEnabled: true,
    dailyAutoSave: 10
  };

  const sendMoneyMutation = useMutation({
    mutationFn: async (paymentData: {
      amount: number;
      recipient: string;
      purpose: string;
      provider: string;
    }) => {
      return apiRequest("POST", "/api/mobile-money/send", paymentData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mobile-money/transactions"] });
      setAmount('');
      setRecipientPhone('');
      setPurpose('');
    },
  });

  const addAccountMutation = useMutation({
    mutationFn: async (accountData: {
      provider: string;
      phoneNumber: string;
      accountName: string;
    }) => {
      return apiRequest("POST", "/api/mobile-money/accounts", accountData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mobile-money/accounts"] });
      setShowAddAccountModal(false);
      setNewAccountPhone('');
      setNewAccountName('');
      setNewAccountProvider('mtn');
      toast({
        title: "Account Added Successfully!",
        description: `Your ${newAccountProvider.toUpperCase()} Mobile Money account has been added.`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Add Account",
        description: error.message || "There was an error adding your account. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSendMoney = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !recipientPhone) return;

    sendMoneyMutation.mutate({
      amount: parseFloat(amount),
      recipient: recipientPhone,
      purpose: purpose || 'Payment via Empawa',
      provider: selectedProvider
    });
  };

  // Quick Action Handlers
  const handleAddAccount = () => {
    console.log("Add Account clicked");
    setShowAddAccountModal(true);
  };

  const handleSubmitNewAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccountPhone || !newAccountName) {
      toast({
        title: "Missing Information",
        description: "Please fill in all account details.",
        variant: "destructive",
      });
      return;
    }

    // Format phone number
    let formattedPhone = newAccountPhone.replace(/\D/g, '');
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '+233' + formattedPhone.substring(1);
    } else if (!formattedPhone.startsWith('+233')) {
      formattedPhone = '+233' + formattedPhone;
    }

    addAccountMutation.mutate({
      provider: newAccountProvider,
      phoneNumber: formattedPhone,
      accountName: newAccountName,
    });
  };

  const handleCheckBalance = () => {
    console.log("Check Balance clicked");
    toast({
      title: "Balance Refreshed",
      description: "Your current balance is GH₵ 485.75",
    });
  };

  const handleSecuritySettings = () => {
    console.log("Security Settings clicked");
    toast({
      title: "Navigating to Settings",
      description: "Taking you to security settings...",
    });
    // Use a fallback route since /settings might not exist
    setTimeout(() => {
      setLocation("/me"); // Profile page instead
    }, 1000);
  };

  const handleConfigureAutoSave = () => {
    console.log("Configure Auto-Save clicked");
    toast({
      title: "Auto-Save Configuration",
      description: "Taking you to Digital Safe settings to configure auto-save...",
    });
    setTimeout(() => {
      setLocation("/digital-safe");
    }, 1000);
  };

  const getProviderColor = (provider: string) => {
    switch (provider.toLowerCase()) {
      case 'mtn': return 'bg-yellow-500 text-yellow-50';
      case 'vodafone': return 'bg-red-500 text-red-50';
      case 'airteltigo': return 'bg-blue-500 text-blue-50';
      default: return 'bg-gray-500 text-gray-50';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50 dark:bg-green-900/20';
      case 'processing': return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20';
      case 'pending': return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20';
      case 'failed': return 'text-red-600 bg-red-50 dark:bg-red-900/20';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
                <Smartphone className="w-6 h-6 mr-2 text-green-600" />
                Mobile Money
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Send, receive, and save with MTN Mobile Money & Vodafone Cash
              </p>
            </div>
            <Badge variant="secondary" className="flex items-center space-x-1">
              <Shield className="w-3 h-3" />
              <span>Secured by Empawa</span>
            </Badge>
          </div>

          {/* Account Balance Card */}
          <Card className="mt-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Available Balance</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(mobileMoneyAccounts[0]?.balance || 0)}
                  </p>
                  <p className="text-sm text-green-600 flex items-center mt-1">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    +12.5% this month
                  </p>
                </div>
                <div className="text-right">
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getProviderColor('mtn')}`}>
                    <Smartphone className="w-3 h-3 mr-1" />
                    MTN Mobile Money
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    {mobileMoneyAccounts[0]?.phoneNumber}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg mb-6">
          {[
            { id: 'send', label: 'Send Money', icon: ArrowRight },
            { id: 'receive', label: 'Request', icon: Plus },
            { id: 'savings', label: 'Digital Safe', icon: Banknote },
            { id: 'history', label: 'History', icon: Clock }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-colors ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
              data-testid={`button-tab-${tab.id}`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Send Money Tab */}
            {activeTab === 'send' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <ArrowRight className="w-5 h-5 text-green-600" />
                    <span>Send Money</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSendMoney} className="space-y-4">
                    {/* Provider Selection */}
                    <div>
                      <Label>Mobile Money Provider</Label>
                      <div className="grid grid-cols-3 gap-2 mt-2">
                        {['mtn', 'vodafone', 'airteltigo'].map((provider) => (
                          <button
                            key={provider}
                            type="button"
                            onClick={() => setSelectedProvider(provider as any)}
                            className={`p-3 border rounded-lg text-center transition-colors ${
                              selectedProvider === provider
                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                            }`}
                            data-testid={`button-provider-${provider}`}
                          >
                            <div className={`w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center text-white text-xs font-bold ${getProviderColor(provider)}`}>
                              {provider.slice(0, 3).toUpperCase()}
                            </div>
                            <div className="text-sm font-medium capitalize">{provider}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="amount">Amount (GHS)</Label>
                      <Input
                        id="amount"
                        type="number"
                        placeholder="0.00"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        min="1"
                        step="0.01"
                        data-testid="input-amount"
                      />
                    </div>

                    <div>
                      <Label htmlFor="recipient">Recipient Phone Number</Label>
                      <Input
                        id="recipient"
                        type="tel"
                        placeholder="0501234567 or +233501234567"
                        value={recipientPhone}
                        onChange={(e) => setRecipientPhone(e.target.value)}
                        data-testid="input-recipient-phone"
                      />
                    </div>

                    <div>
                      <Label htmlFor="purpose">Purpose (Optional)</Label>
                      <Input
                        id="purpose"
                        type="text"
                        placeholder="e.g., Payment for Kente cloth"
                        value={purpose}
                        onChange={(e) => setPurpose(e.target.value)}
                        data-testid="input-purpose"
                      />
                    </div>

                    {amount && (
                      <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                        <h4 className="font-medium mb-2">Transaction Summary</h4>
                        <div className="space-y-1 text-sm">
                          <div className="flex justify-between">
                            <span>Amount:</span>
                            <span>{formatCurrency(parseFloat(amount || '0'))}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Transaction Fee:</span>
                            <span>{formatCurrency(Math.max(0.5, parseFloat(amount || '0') * 0.01))}</span>
                          </div>
                          <Separator />
                          <div className="flex justify-between font-medium">
                            <span>Total:</span>
                            <span>{formatCurrency(parseFloat(amount || '0') + Math.max(0.5, parseFloat(amount || '0') * 0.01))}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    <Button 
                      type="submit" 
                      className="w-full"
                      disabled={!amount || !recipientPhone || sendMoneyMutation.isPending}
                      data-testid="button-send-money"
                    >
                      {sendMoneyMutation.isPending ? (
                        <>
                          <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <ArrowRight className="w-4 h-4 mr-2" />
                          Send {amount ? formatCurrency(parseFloat(amount)) : 'Money'}
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Request Tab */}
            {activeTab === 'receive' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Plus className="w-5 h-5 text-blue-600" />
                    <span>Request Money</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form className="space-y-4">
                    <div>
                      <Label htmlFor="request-amount">Amount to Request (GHS)</Label>
                      <Input
                        id="request-amount"
                        type="number"
                        placeholder="0.00"
                        min="1"
                        step="0.01"
                        data-testid="input-request-amount"
                      />
                    </div>

                    <div>
                      <Label htmlFor="from-phone">Request From (Phone Number)</Label>
                      <Input
                        id="from-phone"
                        type="tel"
                        placeholder="+233 XX XXX XXXX"
                        data-testid="input-from-phone"
                      />
                    </div>

                    <div>
                      <Label htmlFor="request-reason">Reason for Request</Label>
                      <Input
                        id="request-reason"
                        placeholder="e.g., Payment for goods, Split bill, etc."
                        data-testid="input-request-reason"
                      />
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                      <h4 className="font-medium mb-2 text-blue-800 dark:text-blue-200">Request Summary</h4>
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        A payment request will be sent via SMS to the specified number. 
                        They'll receive a link to pay you directly through Empawa.
                      </p>
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full bg-blue-600 hover:bg-blue-700"
                      data-testid="button-send-request"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Send Payment Request
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Digital Safe Tab */}
            {activeTab === 'savings' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Banknote className="w-5 h-5 text-green-600" />
                      <span>Digital Safe</span>
                      <Badge variant="outline" className="ml-auto">
                        <Zap className="w-3 h-3 mr-1" />
                        Auto-Save Active
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {/* Savings Overview */}
                      <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 p-6 rounded-lg">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Total Saved</p>
                            <p className="text-2xl font-bold text-green-600">{formatCurrency(savings.totalSaved)}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Monthly Goal</p>
                            <p className="text-2xl font-bold text-blue-600">{formatCurrency(savings.monthlyTarget)}</p>
                          </div>
                        </div>
                        
                        <div className="mt-4">
                          <div className="flex justify-between text-sm mb-2">
                            <span>Progress this month</span>
                            <span>{Math.round((savings.totalSaved % savings.monthlyTarget) / savings.monthlyTarget * 100)}%</span>
                          </div>
                          <Progress value={(savings.totalSaved % savings.monthlyTarget) / savings.monthlyTarget * 100} className="h-2" />
                        </div>
                      </div>

                      {/* Streak */}
                      <div className="flex items-center justify-between p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
                            <Star className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <p className="font-medium text-yellow-800 dark:text-yellow-200">Savings Streak</p>
                            <p className="text-sm text-yellow-600 dark:text-yellow-300">{savings.currentStreak} days strong!</p>
                          </div>
                        </div>
                        <Badge variant="secondary">{formatCurrency(savings.dailyAutoSave)}/day</Badge>
                      </div>

                      {/* Auto-Save Settings */}
                      <Card>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">Auto-Save</p>
                              <p className="text-sm text-gray-500">Save {formatCurrency(savings.dailyAutoSave)} daily from sales</p>
                            </div>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={handleConfigureAutoSave}
                              data-testid="button-configure-auto-save"
                            >
                              Configure
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* History Tab */}
            {activeTab === 'history' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Clock className="w-5 h-5 text-blue-600" />
                    <span>Transaction History</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentTransactions.map((transaction) => (
                      <div key={transaction.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getProviderColor(transaction.recipient.provider)}`}>
                            {transaction.purpose.includes('Safe') ? (
                              <Banknote className="w-5 h-5" />
                            ) : (
                              <ArrowRight className="w-5 h-5" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {transaction.recipient.name}
                            </p>
                            <p className="text-sm text-gray-500">{transaction.purpose}</p>
                            <p className="text-xs text-gray-400">
                              {new Date(transaction.createdAt).toLocaleDateString()} • 
                              {transaction.transactionId}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-900 dark:text-white">
                            -{formatCurrency(transaction.amount)}
                          </p>
                          <Badge className={`text-xs ${getStatusColor(transaction.status)}`}>
                            {transaction.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={handleAddAccount}
                  data-testid="button-add-account"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Account
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={handleCheckBalance}
                  data-testid="button-check-balance"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Check Balance
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={handleSecuritySettings}
                  data-testid="button-security-settings"
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Security Settings
                </Button>
              </CardContent>
            </Card>

            {/* Recent Contacts */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recent Contacts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentTransactions.slice(0, 3).map((transaction) => (
                    <button
                      key={transaction.id}
                      className="w-full flex items-center space-x-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors text-left"
                      onClick={() => setRecipientPhone(transaction.recipient.phone)}
                      data-testid={`button-contact-${transaction.id}`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${getProviderColor(transaction.recipient.provider)}`}>
                        {transaction.recipient.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-900 dark:text-white truncate">
                          {transaction.recipient.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {transaction.recipient.phone}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Add Account Modal */}
      <Dialog open={showAddAccountModal} onOpenChange={setShowAddAccountModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add Mobile Money Account</DialogTitle>
            <DialogDescription>
              Add a new mobile money account to send and receive payments.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmitNewAccount} className="space-y-4">
            <div>
              <Label htmlFor="provider">Mobile Money Provider</Label>
              <Select value={newAccountProvider} onValueChange={(value: 'mtn' | 'vodafone' | 'airteltigo') => setNewAccountProvider(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mtn">MTN Mobile Money</SelectItem>
                  <SelectItem value="vodafone">Vodafone Cash</SelectItem>
                  <SelectItem value="airteltigo">AirtelTigo Money</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="account-phone">Phone Number</Label>
              <Input
                id="account-phone"
                type="tel"
                placeholder="0XX XXX XXXX"
                value={newAccountPhone}
                onChange={(e) => setNewAccountPhone(e.target.value)}
                data-testid="input-new-account-phone"
              />
            </div>

            <div>
              <Label htmlFor="account-name">Account Name</Label>
              <Input
                id="account-name"
                placeholder="Your name as it appears on the account"
                value={newAccountName}
                onChange={(e) => setNewAccountName(e.target.value)}
                data-testid="input-new-account-name"
              />
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
              <p className="text-sm text-blue-700 dark:text-blue-300">
                <Shield className="w-4 h-4 inline mr-1" />
                Your account details are securely encrypted and never shared.
              </p>
            </div>

            <div className="flex space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowAddAccountModal(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={addAccountMutation.isPending}
                className="flex-1"
                data-testid="button-submit-new-account"
              >
                {addAccountMutation.isPending ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Account
                  </>
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}