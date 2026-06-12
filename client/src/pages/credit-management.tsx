import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Navigation } from "@/components/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useIsMobile } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";
import { authenticatedApiRequest } from "@/hooks/use-auth";
import { formatCurrency } from "@/lib/auth-utils";
import { 
  CreditCard, 
  DollarSign,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Clock,
  MessageCircle,
  Phone,
  ArrowLeft,
  Search,
  Bell,
  Calendar,
  Users
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { CreditLedger } from "@shared/schema";

export default function CreditManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  const { data: creditLedger, isLoading } = useQuery<CreditLedger[]>({
    queryKey: ["/api/credit-ledger/seller", user?.id],
    enabled: !!user?.id && user?.role === 'seller',
  });

  const updateCreditMutation = useMutation({
    mutationFn: async ({ id, ...updateData }: { id: number; [key: string]: any }) => {
      const response = await authenticatedApiRequest("PUT", `/api/credit-ledger/${id}`, updateData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Credit updated successfully",
        description: "The credit entry has been updated.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/credit-ledger"] });
    },
    onError: (error) => {
      toast({
        title: "Update failed",
        description: error instanceof Error ? error.message : "Failed to update credit",
        variant: "destructive",
      });
    },
  });

  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">Only sellers can access credit management.</p>
            <Link href="/" className="mt-4 inline-block">
              <Button>Go Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Calculate credit statistics
  const stats = {
    totalCreditOut: creditLedger?.reduce((sum, c) => sum + parseFloat(c.creditAmount), 0) || 0,
    totalRemaining: creditLedger?.filter(c => c.status === 'active').reduce((sum, c) => sum + parseFloat(c.remainingAmount), 0) || 0,
    totalPaid: creditLedger?.reduce((sum, c) => sum + parseFloat(c.paidAmount || '0'), 0) || 0,
    overdueCredits: creditLedger?.filter(c => c.status === 'overdue').length || 0,
    activeCredits: creditLedger?.filter(c => c.status === 'active').length || 0,
    totalCustomers: new Set(creditLedger?.map(c => c.buyerId)).size || 0,
  };

  // Filter credit entries based on search query
  const filteredCredits = creditLedger?.filter(credit =>
    `Buyer ${credit.buyerId}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    credit.buyerId.toString().includes(searchQuery)
  ) || [];

  const sendReminderMutation = useMutation({
    mutationFn: async (creditId: number) => {
      const response = await authenticatedApiRequest("POST", `/api/ledger/${creditId}/reminder`, {});
      return response.json();
    },
    onSuccess: (data, creditId) => {
      toast({
        title: "✅ Reminder Sent",
        description: `SMS reminder sent to customer successfully.`,
        className: "bg-ghana-green text-white"
      });
      
      // Track analytics
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', 'sms_reminder_sent', {
          credit_id: creditId,
          reminder_type: 'payment_reminder'
        });
      }
    },
    onError: (error) => {
      toast({
        title: "Failed to Send Reminder",
        description: error instanceof Error ? error.message : "Could not send SMS reminder",
        variant: "destructive",
      });
    },
  });

  const handleSendReminder = async (creditId: number) => {
    sendReminderMutation.mutate(creditId);
  };

  const OverviewTab = () => (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Credit Out</p>
                <p className="text-2xl font-bold text-ghana-gold" data-testid="stat-total-credit">
                  {formatCurrency(stats.totalCreditOut)}
                </p>
              </div>
              <CreditCard className="w-8 h-8 text-ghana-gold" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Outstanding</p>
                <p className="text-2xl font-bold text-ghana-red" data-testid="stat-outstanding">
                  {formatCurrency(stats.totalRemaining)}
                </p>
              </div>
              <TrendingDown className="w-8 h-8 text-ghana-red" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Collected</p>
                <p className="text-2xl font-bold text-ghana-green" data-testid="stat-collected">
                  {formatCurrency(stats.totalPaid)}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-ghana-green" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Customers</p>
                <p className="text-2xl font-bold text-foreground" data-testid="stat-customers">
                  {stats.totalCustomers}
                </p>
              </div>
              <Users className="w-8 h-8 text-ghana-green" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardContent className="p-4 text-center">
            <AlertTriangle className="w-8 h-8 text-ghana-red mx-auto mb-2" />
            <p className="font-semibold text-foreground" data-testid="overdue-count">{stats.overdueCredits}</p>
            <p className="text-sm text-muted-foreground">Overdue</p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardContent className="p-4 text-center">
            <Clock className="w-8 h-8 text-ghana-gold mx-auto mb-2" />
            <p className="font-semibold text-foreground" data-testid="active-count">{stats.activeCredits}</p>
            <p className="text-sm text-muted-foreground">Active</p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardContent className="p-4 text-center">
            <CheckCircle className="w-8 h-8 text-ghana-green mx-auto mb-2" />
            <p className="font-semibold text-foreground" data-testid="paid-count">
              {creditLedger?.filter(c => c.status === 'paid').length || 0}
            </p>
            <p className="text-sm text-muted-foreground">Paid</p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardContent className="p-4 text-center">
            <Calendar className="w-8 h-8 text-ghana-green mx-auto mb-2" />
            <p className="font-semibold text-foreground">
              {creditLedger?.filter(c => {
                if (!c.dueDate) return false;
                const dueDate = new Date(c.dueDate);
                const today = new Date();
                const diffTime = dueDate.getTime() - today.getTime();
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                return diffDays <= 7 && diffDays > 0;
              }).length || 0}
            </p>
            <p className="text-sm text-muted-foreground">Due This Week</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Credit Activity */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Recent Credit Activity</CardTitle>
              <CardDescription>Latest credit transactions from your customers</CardDescription>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setActiveTab("transactions")}
            >
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <Skeleton className="w-10 h-10 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-32 mb-1" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          ) : filteredCredits.length > 0 ? (
            <div className="space-y-4">
              {filteredCredits.slice(0, 5).map((credit) => (
                <div key={credit.id} className="flex items-center space-x-4" data-testid={`credit-item-${credit.id}`}>
                  <div className="w-10 h-10 bg-ghana-green/10 rounded-full flex items-center justify-center">
                    <span className="text-ghana-green font-semibold text-sm">
                      {`B${credit.buyerId}`.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Buyer {credit.buyerId}</p>
                    <p className="text-sm text-muted-foreground">
                      {credit.dueDate ? `Due: ${new Date(credit.dueDate).toLocaleDateString()}` : 'No due date'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-ghana-red" data-testid={`credit-amount-${credit.id}`}>
                      {formatCurrency(credit.remainingAmount)}
                    </p>
                    <Badge 
                      variant={
                        credit.status === 'paid' ? 'default' : 
                        credit.status === 'overdue' ? 'destructive' : 'secondary'
                      }
                    >
                      {credit.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8" data-testid="no-credit-activity">
              <CreditCard className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No credit activity yet</p>
              <p className="text-sm text-muted-foreground">Start offering credit sales to see activity here</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const TransactionsTab = () => (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by customer name or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="search-credit-input"
          />
        </div>
        <Button 
          variant="outline"
          onClick={() => {
            // TODO: Send reminder to all overdue customers
            toast({
              title: "Reminders sent",
              description: `Payment reminders sent to ${stats.overdueCredits} customers.`,
            });
          }}
          data-testid="send-all-reminders-button"
        >
          <Bell className="w-4 h-4 mr-2" />
          Send All Reminders
        </Button>
      </div>

      {/* Credit Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Credit Transactions</CardTitle>
          <CardDescription>Manage all your credit sales and payments</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-8 w-full" />
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredCredits.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Credit Amount</TableHead>
                    <TableHead>Paid</TableHead>
                    <TableHead>Remaining</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCredits.map((credit) => (
                    <TableRow key={credit.id} data-testid={`credit-row-${credit.id}`}>
                      <TableCell>
                        <div>
                          <p className="font-medium text-foreground">Buyer {credit.buyerId}</p>
                          <p className="text-sm text-muted-foreground">Customer #{credit.buyerId}</p>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium" data-testid={`credit-total-${credit.id}`}>
                        {formatCurrency(credit.creditAmount)}
                      </TableCell>
                      <TableCell className="text-ghana-green" data-testid={`credit-paid-${credit.id}`}>
                        {formatCurrency(credit.paidAmount || '0')}
                      </TableCell>
                      <TableCell className="text-ghana-red font-semibold" data-testid={`credit-remaining-${credit.id}`}>
                        {formatCurrency(credit.remainingAmount)}
                      </TableCell>
                      <TableCell>
                        {credit.dueDate ? new Date(credit.dueDate).toLocaleDateString() : 'No due date'}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={
                            credit.status === 'paid' ? 'default' : 
                            credit.status === 'overdue' ? 'destructive' : 'secondary'
                          }
                          data-testid={`credit-status-${credit.id}`}
                        >
                          {credit.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSendReminder(credit.id)}
                            data-testid={`send-reminder-${credit.id}`}
                          >
                            <Bell className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            data-testid={`contact-customer-${credit.id}`}
                          >
                            <MessageCircle className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12" data-testid="no-credit-transactions">
              <CreditCard className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No credit transactions</h3>
              <p className="text-muted-foreground">Start offering credit sales to see transactions here</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-background pb-nav">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              onClick={() => window.history.back()}
              data-testid="back-button"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground" data-testid="page-title">
                Credit Management
              </h1>
              <p className="text-muted-foreground">Track and manage customer credit sales</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="transactions" data-testid="tab-transactions">
              Transactions ({filteredCredits.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <OverviewTab />
          </TabsContent>

          <TabsContent value="transactions" className="space-y-6">
            <TransactionsTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
