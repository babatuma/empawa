import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { authenticatedApiRequest } from "@/hooks/use-auth";
import { formatCurrency } from "@/lib/auth-utils";
import { 
  ArrowLeft,
  User,
  Phone,
  CreditCard,
  TrendingUp,
  TrendingDown,
  MessageCircle,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  Plus,
  Edit,
  Trash2,
  DollarSign,
  ShoppingCart,
  Save,
  X
} from "lucide-react";

interface Customer {
  id: number;
  displayName: string;
  primaryPhone: string;
  location?: string;
  preferredLanguage?: string;
  isVerified?: boolean;
  createdAt: string;
  updatedAt: string;
  // Credit fields - will be added later or have defaults
  creditHistory?: CreditEntry[];
  totalCreditLimit?: number;
  usedCredit?: number;
  onTimePayments?: number;
  totalTransactions?: number;
}

interface CreditEntry {
  id: number;
  amount: number;
  dueDate: string;
  status: 'active' | 'overdue' | 'paid';
  createdAt: string;
  description: string;
}

export default function CustomerDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // State for phone number management
  const [isEditingPhones, setIsEditingPhones] = useState(false);
  const [phoneNumbers, setPhoneNumbers] = useState<string[]>([]);
  const [newPhoneNumber, setNewPhoneNumber] = useState("");
  
  // State for credit limit management
  const [isEditingCreditLimit, setIsEditingCreditLimit] = useState(false);
  const [newCreditLimit, setNewCreditLimit] = useState("");

  const { data: customer, isLoading } = useQuery<Customer>({
    queryKey: [`/api/customers/${id}`],
    enabled: !!id && !!user && user.role === 'seller',
  });

  // Initialize phone numbers and credit limit when customer data loads
  useEffect(() => {
    if (customer) {
      setPhoneNumbers([customer.primaryPhone]);
      setNewCreditLimit(String(customer.totalCreditLimit || 0));
    }
  }, [customer]);

  const sendReminderMutation = useMutation({
    mutationFn: async (creditId: number) => {
      const response = await authenticatedApiRequest("POST", `/api/ledger/${creditId}/reminder`, {});
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "✅ Reminder Sent",
        description: "SMS reminder sent to customer successfully.",
        className: "bg-ghana-green text-white"
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to Send Reminder", 
        description: error instanceof Error ? error.message : "Could not send SMS",
        variant: "destructive",
      });
    },
  });

  const markPaidMutation = useMutation({
    mutationFn: async (creditId: number) => {
      const response = await authenticatedApiRequest("PUT", `/api/ledger/${creditId}`, {
        status: 'paid'
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "✅ Payment Recorded",
        description: "Credit entry marked as paid.",
        className: "bg-ghana-green text-white"
      });
      queryClient.invalidateQueries({ queryKey: [`/api/customers/${id}`] });
    },
    onError: (error) => {
      toast({
        title: "Failed to Update Payment",
        description: error instanceof Error ? error.message : "Could not update payment status",
        variant: "destructive",
      });
    },
  });

  // Phone number management mutations
  const updatePhonesMutation = useMutation({
    mutationFn: async (phones: string[]) => {
      const response = await authenticatedApiRequest("PUT", `/api/customers/${id}/phones`, {
        phoneNumbers: phones
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "✅ Phone Numbers Updated",
        description: "Customer phone numbers updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/customers/${id}`] });
      setIsEditingPhones(false);
    },
    onError: (error) => {
      toast({
        title: "Failed to Update Phone Numbers",
        description: error instanceof Error ? error.message : "Could not update phone numbers",
        variant: "destructive",
      });
    },
  });

  // Credit limit management mutation
  const updateCreditLimitMutation = useMutation({
    mutationFn: async (limit: number) => {
      const response = await authenticatedApiRequest("PUT", `/api/customers/${id}/credit-limit`, {
        creditLimit: limit
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "✅ Credit Limit Updated",
        description: "Customer credit limit updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/customers/${id}`] });
      setIsEditingCreditLimit(false);
    },
    onError: (error) => {
      toast({
        title: "Failed to Update Credit Limit",
        description: error instanceof Error ? error.message : "Could not update credit limit",
        variant: "destructive",
      });
    },
  });

  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
            <p className="text-gray-600 dark:text-gray-400">Only sellers can view customer details.</p>
            <Link href="/">
              <Button className="mt-4">Go Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 pb-nav">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded w-1/3"></div>
            <div className="h-32 bg-gray-300 dark:bg-gray-700 rounded"></div>
            <div className="h-64 bg-gray-300 dark:bg-gray-700 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Customer Not Found</h2>
            <p className="text-gray-600 dark:text-gray-400">The customer you're looking for doesn't exist.</p>
            <Link href="/seller/receivables">
              <Button className="mt-4">Back to Receivables</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'overdue': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'active': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return <CheckCircle className="w-4 h-4" />;
      case 'overdue': return <AlertTriangle className="w-4 h-4" />;
      case 'active': return <Clock className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  // Provide defaults for missing credit data
  const totalCreditLimit = customer.totalCreditLimit || 0;
  const usedCredit = customer.usedCredit || 0;
  const totalTransactions = customer.totalTransactions || 0;
  const onTimePayments = customer.onTimePayments || 0;
  const creditHistory = customer.creditHistory || [];

  const creditUtilization = totalCreditLimit > 0 
    ? (usedCredit / totalCreditLimit) * 100 
    : 0;

  const paymentReliability = totalTransactions > 0 
    ? (onTimePayments / totalTransactions) * 100 
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 pb-nav" data-testid="customer-detail-page">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/seller/receivables">
            <Button variant="ghost" data-testid="back-button">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Receivables
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {customer.displayName}
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Credit history and payment profile
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Customer Info */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Customer Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Name</p>
                  <p className="font-semibold text-lg">{customer.displayName}</p>
                </div>
                
                <div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Phone Numbers</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (isEditingPhones) {
                          setIsEditingPhones(false);
                          setPhoneNumbers([customer.primaryPhone]);
                          setNewPhoneNumber("");
                        } else {
                          setIsEditingPhones(true);
                          setPhoneNumbers([customer.primaryPhone]);
                        }
                      }}
                      data-testid="edit-phones-button"
                    >
                      {isEditingPhones ? <X className="w-4 h-4" /> : <Edit className="w-4 h-4" />}
                    </Button>
                  </div>
                  
                  {isEditingPhones ? (
                    <div className="space-y-2 mt-2">
                      {phoneNumbers.map((phone, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <Input
                            value={phone}
                            onChange={(e) => {
                              const newPhones = [...phoneNumbers];
                              newPhones[index] = e.target.value;
                              setPhoneNumbers(newPhones);
                            }}
                            placeholder="Phone number"
                            className="flex-1"
                          />
                          {phoneNumbers.length > 1 && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setPhoneNumbers(phoneNumbers.filter((_, i) => i !== index));
                              }}
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          )}
                        </div>
                      ))}
                      
                      <div className="flex items-center gap-2">
                        <Input
                          value={newPhoneNumber}
                          onChange={(e) => setNewPhoneNumber(e.target.value)}
                          placeholder="Add new phone number"
                          className="flex-1"
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            if (newPhoneNumber.trim()) {
                              setPhoneNumbers([...phoneNumbers, newPhoneNumber.trim()]);
                              setNewPhoneNumber("");
                            }
                          }}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                      
                      <div className="flex gap-2 pt-2">
                        <Button
                          size="sm"
                          onClick={() => {
                            updatePhonesMutation.mutate(phoneNumbers.filter(p => p.trim()));
                          }}
                          disabled={updatePhonesMutation.isPending}
                        >
                          <Save className="w-4 h-4 mr-1" />
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setIsEditingPhones(false);
                            setPhoneNumbers([customer.primaryPhone]);
                            setNewPhoneNumber("");
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 mt-2">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        <p className="font-mono">{customer.primaryPhone}</p>
                        <Badge variant="secondary">Primary</Badge>
                      </div>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Credit Limit</span>
                    <div className="flex items-center gap-2">
                      {isEditingCreditLimit ? (
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            value={newCreditLimit}
                            onChange={(e) => setNewCreditLimit(e.target.value)}
                            className="w-24 h-8 text-sm"
                            step="0.50"
                            min="0"
                          />
                          <Button
                            size="sm"
                            onClick={() => {
                              const limit = parseFloat(newCreditLimit) || 0;
                              updateCreditLimitMutation.mutate(limit);
                            }}
                            disabled={updateCreditLimitMutation.isPending}
                          >
                            <Save className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setIsEditingCreditLimit(false);
                              setNewCreditLimit(String(totalCreditLimit));
                            }}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      ) : (
                        <>
                          <span className="font-semibold">{formatCurrency(totalCreditLimit)}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setIsEditingCreditLimit(true)}
                            data-testid="edit-credit-limit-button"
                          >
                            <Edit className="w-3 h-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Used Credit</span>
                    <span className="font-semibold text-red-600">{formatCurrency(usedCredit)}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Available</span>
                    <span className="font-semibold text-green-600">
                      {formatCurrency(totalCreditLimit - usedCredit)}
                    </span>
                  </div>

                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-red-500 h-2 rounded-full transition-all" 
                      style={{ width: `${Math.min(creditUtilization, 100)}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 text-center">
                    {creditUtilization.toFixed(1)}% utilization
                  </p>
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Total Transactions</span>
                    <span className="font-semibold">{totalTransactions}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">On-Time Payments</span>
                    <span className="font-semibold text-green-600">{onTimePayments}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Payment Reliability</span>
                    <Badge className={`${paymentReliability >= 80 ? 'bg-green-100 text-green-800' : paymentReliability >= 60 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                      {paymentReliability.toFixed(1)}%
                    </Badge>
                  </div>
                </div>

                <div className="space-y-3 mt-4">
                  <Link href="/seller-record-sale-enhanced">
                    <Button
                      className="w-full bg-green-500 hover:bg-green-600 text-white"
                      data-testid="quick-sale-button"
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Quick Sale
                    </Button>
                  </Link>
                  
                  <Button
                    className="w-full"
                    variant="outline"
                    onClick={() => {
                      // Navigate to messages
                      window.location.href = `/messages/customer-${customer.id}`;
                    }}
                    data-testid="message-customer-button"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Message Customer
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Credit History */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Credit History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {creditHistory.length === 0 ? (
                  <div className="text-center py-8">
                    <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">No credit history found</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {creditHistory.map((entry) => (
                      <div key={entry.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Badge className={getStatusColor(entry.status)}>
                              {getStatusIcon(entry.status)}
                              <span className="ml-1 capitalize">{entry.status}</span>
                            </Badge>
                            <span className="text-lg font-semibold">{formatCurrency(entry.amount)}</span>
                          </div>
                          <div className="flex gap-2">
                            {entry.status === 'active' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => sendReminderMutation.mutate(entry.id)}
                                disabled={sendReminderMutation.isPending}
                                data-testid={`send-reminder-${entry.id}`}
                              >
                                <MessageCircle className="w-4 h-4 mr-1" />
                                Send Reminder
                              </Button>
                            )}
                            {(entry.status === 'active' || entry.status === 'overdue') && (
                              <Button
                                size="sm"
                                onClick={() => markPaidMutation.mutate(entry.id)}
                                disabled={markPaidMutation.isPending}
                                className="bg-ghana-green hover:bg-ghana-green/90"
                                data-testid={`mark-paid-${entry.id}`}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Mark Paid
                              </Button>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>Due: {new Date(entry.dueDate).toLocaleDateString()}</span>
                          </div>
                          <span>•</span>
                          <span>Created: {new Date(entry.createdAt).toLocaleDateString()}</span>
                        </div>
                        
                        {entry.description && (
                          <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">
                            {entry.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}