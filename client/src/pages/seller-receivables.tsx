import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ReceivablesSkeleton, LoadingButton } from "@/components/seller-loading-states";
import { 
  ArrowLeft,
  CreditCard, 
  MessageCircle, 
  CheckCircle, 
  Phone, 
  AlertTriangle,
  DollarSign,
  User,
  Search,
  Send,
  Clock,
  Target,
  TrendingUp
} from "lucide-react";

interface Receivable {
  id: number;
  customerName: string;
  customerPhone: string;
  productName: string;
  amount: number;
  dueDate: string;
  status: 'on-time' | 'overdue' | 'paid';
  daysOverdue?: number;
  createdAt: string;
  notes?: string;
  trustScore?: number;
}

// Trust Score System - Like Uber's driver ratings (Green/Yellow/Red)
const getTrustScoreBadge = (score: number = 50) => {
  if (score >= 80) return { 
    color: 'bg-green-500', 
    text: 'text-white', 
    label: 'Excellent', 
    icon: '🟢',
    description: 'Pays on time' 
  };
  if (score >= 60) return { 
    color: 'bg-yellow-500', 
    text: 'text-white', 
    label: 'Good', 
    icon: '🟡',
    description: 'Occasional delay' 
  };
  return { 
    color: 'bg-red-500', 
    text: 'text-white', 
    label: 'Caution', 
    icon: '🔴',
    description: 'Often late' 
  };
};

const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

export default function SellerReceivables() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch receivables data with loading state
  const { data: receivablesData, isLoading } = useQuery({
    queryKey: ['/api/seller/receivables'],
    queryFn: () => Promise.resolve({
      receivables: [
        {
          id: 1,
          customerName: "Afia Serwaa",
          customerPhone: "+233244123456",
          productName: "Gari (2 bowls)",
          amount: 45.00,
          dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'overdue' as const,
          daysOverdue: 2,
          createdAt: new Date(Date.now() - 16 * 24 * 60 * 60 * 1000).toISOString(),
          notes: "Regular customer",
          trustScore: 82
        },
        {
          id: 2,
          customerName: "Kojo Mensah",
          customerPhone: "+233501987654",
          productName: "Rice (Local, 3kg)",
          amount: 28.50,
          dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'overdue' as const,
          daysOverdue: 5,
          createdAt: new Date(Date.now() - 19 * 24 * 60 * 60 * 1000).toISOString(),
          trustScore: 45
        },
        {
          id: 3,
          customerName: "Ama Boateng",
          customerPhone: "+233277456789",
          productName: "Plantain (1 bunch)",
          amount: 67.25,
          dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'on-time' as const,
          createdAt: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000).toISOString(),
          trustScore: 78
        },
        {
          id: 4,
          customerName: "Emmanuel Darko",
          customerPhone: "+233208765432",
          productName: "Tomatoes (2kg)",
          amount: 22.75,
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'on-time' as const,
          createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
          trustScore: 91
        }
      ]
    })
  });

  // Show loading skeleton while fetching data
  if (isLoading) {
    return <ReceivablesSkeleton />;
  }

  const receivables = receivablesData?.receivables || [];

  // Send reminder mutation
  const sendReminderMutation = useMutation({
    mutationFn: async (receivableId: number) => {
      return apiRequest(`/api/receivables/${receivableId}/remind`, 'POST');
    },
    onSuccess: () => {
      toast({
        title: "📱 Reminder Sent",
        description: "SMS reminder sent to customer",
      });
    },
  });

  // Mark as paid mutation
  const markPaidMutation = useMutation({
    mutationFn: async (receivableId: number) => {
      return apiRequest(`/api/receivables/${receivableId}/mark-paid`, 'POST');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/receivables'] });
      toast({
        title: "✅ Payment Recorded",
        description: "Customer payment has been recorded",
      });
    },
  });

  // Filter receivables
  const filteredReceivables = receivables.filter(r => 
    r.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.productName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate totals
  const totalOwed = receivables.reduce((sum, r) => r.status === 'overdue' || r.status === 'on-time' ? sum + r.amount : sum, 0);
  const overdueAmount = receivables.filter(r => r.status === 'overdue').reduce((sum, r) => sum + r.amount, 0);
  const overdueCount = receivables.filter(r => r.status === 'overdue').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Header - Like CashApp's transaction overview */}
        <Card className="bg-gradient-to-r from-orange-500 to-red-500 text-white border-0 rounded-none md:rounded-b-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Link href="/seller">
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <h1 className="text-xl font-bold">Who Owes Me</h1>
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                <Search className="w-5 h-5" />
              </Button>
            </div>
            
            {/* Money Overview - Like CashApp's balance cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold">{formatCurrency(totalOwed)}</div>
                <div className="text-orange-100 text-sm">Total Owed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{overdueCount}</div>
                <div className="text-red-100 text-sm">Overdue</div>
              </div>
            </div>
            
            {/* Search Bar */}
            <div className="relative mt-4">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search customers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white/20 border-white/30 text-white placeholder:text-white/70 focus:bg-white/30"
                data-testid="search-receivables"
              />
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats Alert */}
        {overdueCount > 0 && (
          <Card className="mx-4 -mt-4 shadow-xl border-2 border-red-200 bg-red-50 dark:bg-red-900/20 relative z-10">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-red-800 dark:text-red-200">
                    {overdueCount} Overdue Payment{overdueCount > 1 ? 's' : ''}
                  </h3>
                  <p className="text-sm text-red-700 dark:text-red-300">
                    {formatCurrency(overdueAmount)} needs to be collected
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="p-4 space-y-4">
          
          {/* Receivables List - Like WhatsApp chat list but for payments */}
          {filteredReceivables.map((receivable) => {
            const trustBadge = getTrustScoreBadge(receivable.trustScore);
            const isOverdue = receivable.status === 'overdue';
            const dueDate = new Date(receivable.dueDate);
            const isToday = dueDate.toDateString() === new Date().toDateString();
            
            return (
              <Card 
                key={receivable.id} 
                className={`border-2 transition-all hover:shadow-md ${
                  isOverdue 
                    ? 'border-red-200 bg-red-50 dark:bg-red-900/20' 
                    : 'border-gray-200 hover:border-green-200'
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">{receivable.customerName}</h3>
                        <div className="flex items-center space-x-2">
                          <Badge className={`${trustBadge.color} ${trustBadge.text} text-xs`}>
                            {trustBadge.icon} {receivable.trustScore}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {trustBadge.description}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-xl font-bold ${isOverdue ? 'text-red-600' : 'text-foreground'}`}>
                        {formatCurrency(receivable.amount)}
                      </div>
                      {isOverdue && (
                        <Badge variant="destructive" className="text-xs">
                          {receivable.daysOverdue} days late
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                    <span>{receivable.productName}</span>
                    <div className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>
                        Due {isToday ? 'today' : dueDate.toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  
                  {/* Action Buttons - Like Uber's quick actions */}
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => sendReminderMutation.mutate(receivable.id)}
                      disabled={sendReminderMutation.isPending}
                      className="flex-1 border-blue-200 text-blue-600 hover:bg-blue-50"
                      data-testid="send-reminder-button"
                    >
                      <MessageCircle className="w-4 h-4 mr-1" />
                      Remind
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-green-200 text-green-600 hover:bg-green-50"
                      data-testid="call-customer-button"
                    >
                      <Phone className="w-4 h-4 mr-1" />
                      Call
                    </Button>
                    
                    <Button
                      size="sm"
                      onClick={() => markPaidMutation.mutate(receivable.id)}
                      disabled={markPaidMutation.isPending}
                      className="bg-green-500 hover:bg-green-600"
                      data-testid="mark-paid-button"
                    >
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Paid
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {filteredReceivables.length === 0 && (
            <div className="text-center py-12">
              <CreditCard className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No Outstanding Credits</h3>
              <p className="text-muted-foreground mb-4">
                Great job! All your customers have paid up.
              </p>
              <Link href="/seller/record-sale">
                <Button className="bg-green-500 hover:bg-green-600">
                  Record New Sale
                </Button>
              </Link>
            </div>
          )}

          {/* Trust Score Insights - Like financial apps' credit insights */}
          <Card className="bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/20 dark:to-purple-900/20 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-blue-800 dark:text-blue-200">Credit Insights</h3>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    Track payments to build stronger customer relationships
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}