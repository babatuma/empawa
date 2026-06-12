import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { 
  ArrowLeft, 
  Search,
  Calendar,
  DollarSign,
  User,
  Phone,
  CreditCard,
  Banknote,
  Clock,
  CheckCircle,
  AlertCircle,
  Users,
  MessageSquare,
  RefreshCw,
  Loader2,
  XCircle,
  RotateCcw,
  AlertTriangle
} from "lucide-react";

// Phase 2: RBAC for cancellation permissions
import { 
  Permission, 
  usePermissions 
} from '@/lib/permissions/rbac';
import { 
  PermissionGuard 
} from '@/lib/permissions/guards';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";

interface SaleRecord {
  id: number;
  productName: string;
  amount: number;
  customerName?: string;
  customerPhone?: string;
  customerId?: number;
  paymentType: 'cash' | 'mobile_money' | 'credit';
  status: 'completed' | 'pending' | 'overdue' | 'cancelled' | 'voided' | 'refunded';
  createdAt: string;
  description?: string;
  dueDate?: string;
}

const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

export default function SalesHistory() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const permissions = usePermissions(user);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPayment, setFilterPayment] = useState<string>("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Phase 2: Cancellation state management
  const [cancelReason, setCancelReason] = useState("");
  const [refundReason, setRefundReason] = useState("");
  const [pendingAction, setPendingAction] = useState<{saleId: number, action: 'cancel' | 'void' | 'refund'} | null>(null);

  // 🔒 Phase 2: Real sales data from backend API
  const { data: salesHistory = [], isLoading } = useQuery<SaleRecord[]>({
    queryKey: ['/api/sales/history'],
    enabled: !!user // Only fetch when user is authenticated
  });

  // Receipt Management Hooks - Get all receipt logs for this seller
  const { data: receiptLogsResponse } = useQuery({
    queryKey: ['/api/receipts'],
    queryFn: () => apiRequest('/api/receipts', 'GET'),
    staleTime: 30 * 1000, // Fresh for 30 seconds
  });

  // Extract receipt logs array from response
  const allReceiptLogs = (receiptLogsResponse as any)?.receipts || [];

  // Create a map of sale ID to receipt status for quick lookup
  const receiptStatusMap = allReceiptLogs.reduce((map: Record<string, any>, receipt: any) => {
    map[receipt.saleId] = receipt;
    return map;
  }, {});

  // Resend receipt mutation
  const resendReceiptMutation = useMutation({
    mutationFn: async (saleId: string) => {
      return apiRequest(`/api/receipts/resend/${saleId}`, 'POST', {});
    },
    onSuccess: () => {
      toast({
        title: "Receipt Resent! 📱",
        description: "SMS receipt sent successfully",
        duration: 3000,
      });
      // Refresh receipt logs after resend
      queryClient.invalidateQueries({ queryKey: ['/api/receipts'] });
    },
    onError: (error: any) => {
      const message = error?.message || "Failed to resend receipt";
      toast({
        title: "Resend Failed",
        description: message,
        variant: "destructive",
        duration: 4000,
      });
    }
  });

  // Phase 2: Cancellation mutations with audit trail
  const cancelSaleMutation = useMutation({
    mutationFn: async ({ saleId, reason }: { saleId: number, reason: string }) => {
      return apiRequest(`/api/sales/${saleId}/cancel`, 'POST', { 
        reason, action: 'CANCEL', userId: user?.id 
      });
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/sales/history'] });
      queryClient.invalidateQueries({ queryKey: [`/api/organizations/${user?.organizationId}/audit-logs`] });
      toast({
        title: "Sale Cancelled ✅",
        description: `Sale #${variables.saleId} has been cancelled and logged in audit trail`
      });
      setPendingAction(null);
      setCancelReason("");
    },
    onError: (error) => {
      toast({
        title: "Cancellation Failed",
        description: error.message || "Unable to cancel sale. Please try again.",
        variant: "destructive"
      });
    }
  });

  const voidSaleMutation = useMutation({
    mutationFn: async ({ saleId, reason }: { saleId: number, reason: string }) => {
      return apiRequest(`/api/sales/${saleId}/void`, 'POST', { 
        reason, action: 'VOID', userId: user?.id 
      });
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/sales/history'] });
      queryClient.invalidateQueries({ queryKey: [`/api/organizations/${user?.organizationId}/audit-logs`] });
      toast({
        title: "Sale Voided ✅",
        description: `Sale #${variables.saleId} has been voided and audit trail updated`
      });
      setPendingAction(null);
      setCancelReason("");
    },
    onError: (error) => {
      toast({
        title: "Void Failed",
        description: error.message || "Unable to void sale. Please try again.",
        variant: "destructive"
      });
    }
  });

  const refundSaleMutation = useMutation({
    mutationFn: async ({ saleId, reason }: { saleId: number, reason: string }) => {
      return apiRequest(`/api/sales/${saleId}/refund`, 'POST', { 
        reason, action: 'REFUND', userId: user?.id 
      });
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/sales/history'] });
      queryClient.invalidateQueries({ queryKey: [`/api/organizations/${user?.organizationId}/audit-logs`] });
      toast({
        title: "Sale Refunded ✅",
        description: `Sale #${variables.saleId} has been refunded and recorded in audit logs`
      });
      setPendingAction(null);
      setRefundReason("");
    },
    onError: (error) => {
      toast({
        title: "Refund Failed",
        description: error.message || "Unable to process refund. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Filter sales based on search and payment type
  const filteredSales = salesHistory.filter(sale => {
    const matchesSearch = searchTerm === "" || 
      sale.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.customerPhone?.includes(searchTerm);
    
    const matchesPayment = filterPayment === "all" || sale.paymentType === filterPayment;
    
    return matchesSearch && matchesPayment;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'overdue': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'cancelled': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
      case 'voided': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      case 'refunded': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getPaymentIcon = (paymentType: string) => {
    switch (paymentType) {
      case 'cash': return <Banknote className="w-4 h-4" />;
      case 'mobile_money': return <Phone className="w-4 h-4" />;
      case 'credit': return <CreditCard className="w-4 h-4" />;
      default: return <DollarSign className="w-4 h-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
        <div className="max-w-md mx-auto p-4 space-y-4">
          <div className="animate-pulse space-y-4">
            <div className="h-12 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-24 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto space-y-4">
        
        {/* Header */}
        <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0 rounded-none md:rounded-b-xl">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/sales')}
                className="text-white hover:bg-white/20 p-2"
                data-testid="button-back"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold">Sales History</h1>
                <p className="text-blue-100">All your recorded sales</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Search and Filters */}
        <Card>
          <CardContent className="p-4 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search sales, customers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search"
              />
            </div>
            
            <div className="flex space-x-2">
              <Button
                variant={filterPayment === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterPayment("all")}
                data-testid="filter-all"
              >
                All
              </Button>
              <Button
                variant={filterPayment === "cash" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterPayment("cash")}
                data-testid="filter-cash"
              >
                Cash
              </Button>
              <Button
                variant={filterPayment === "mobile_money" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterPayment("mobile_money")}
                data-testid="filter-momo"
              >
                MoMo
              </Button>
              <Button
                variant={filterPayment === "credit" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterPayment("credit")}
                data-testid="filter-credit"
              >
                Credit
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Sales Summary */}
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {filteredSales.length}
                </div>
                <div className="text-sm text-gray-600">Total Sales</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {formatCurrency(filteredSales.reduce((sum, sale) => sum + sale.amount, 0))}
                </div>
                <div className="text-sm text-gray-600">Total Value</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sales List */}
        {filteredSales.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="text-gray-500">
                <DollarSign className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No sales found</p>
                <p className="text-sm">Try adjusting your search or filters</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredSales.map((sale) => (
              <Card key={sale.id} className="border-l-4 border-l-blue-500">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900" data-testid={`text-product-${sale.id}`}>
                        {sale.productName}
                      </h3>
                      <div className="flex items-center space-x-2 mt-1">
                        {getPaymentIcon(sale.paymentType)}
                        <span className="text-xl font-bold text-green-600">
                          {formatCurrency(sale.amount)}
                        </span>
                        <Badge className={getStatusColor(sale.status)}>
                          {sale.status}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Customer Info - THIS IS THE KEY CONNECTION POINT */}
                  {sale.customerName && sale.customerId ? (
                    <div className="flex items-center justify-between mt-3 p-2 bg-gray-50 dark:bg-gray-800 rounded">
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <Link 
                          href={`/customer-detail/${sale.customerId}`}
                          className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
                          data-testid={`link-customer-${sale.customerId}`}
                        >
                          {sale.customerName}
                        </Link>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600 font-mono">
                          {sale.customerPhone}
                        </span>
                      </div>
                    </div>
                  ) : sale.customerPhone ? (
                    <div className="flex items-center space-x-2 mt-3 p-2 bg-gray-50 dark:bg-gray-800 rounded">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600 font-mono">
                        {sale.customerPhone}
                      </span>
                      <span className="text-xs text-gray-500">(Guest)</span>
                    </div>
                  ) : null}

                  {/* 📱 Receipt Management - Show receipt status for each sale */}
                  {sale.customerPhone && (() => {
                    const receiptStatus = receiptStatusMap[sale.id.toString()];
                    return (
                      <div className="mt-3 p-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <MessageSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            {receiptStatus ? (
                              <>
                                <div className={`w-2 h-2 rounded-full ${
                                  receiptStatus.status === 'sent' 
                                    ? 'bg-green-500' 
                                    : 'bg-red-500'
                                }`} />
                                <span className="text-xs text-blue-800 dark:text-blue-200">
                                  Receipt {receiptStatus.status === 'sent' ? 'sent' : 'failed'}
                                  {receiptStatus.sentAt && (
                                    <span className="text-blue-600 dark:text-blue-300 ml-1">
                                      • {new Date(receiptStatus.sentAt).toLocaleDateString()}
                                    </span>
                                  )}
                                </span>
                              </>
                            ) : (
                              <span className="text-xs text-blue-600 dark:text-blue-300">No receipt record</span>
                            )}
                          </div>
                          
                          <Button
                            onClick={() => resendReceiptMutation.mutate(sale.id.toString())}
                            disabled={resendReceiptMutation.isPending}
                            variant="outline"
                            size="sm"
                            className="text-xs h-6 px-2 border-blue-300 text-blue-700 hover:bg-blue-100 dark:border-blue-700 dark:text-blue-300 dark:hover:bg-blue-900"
                            data-testid={`button-resend-receipt-${sale.id}`}
                          >
                            {resendReceiptMutation.isPending ? (
                              <>
                                <Loader2 className="w-3 h-3 animate-spin mr-1" />
                                Sending...
                              </>
                            ) : (
                              <>
                                <RefreshCw className="w-3 h-3 mr-1" />
                                Resend
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Sale Details */}
                  <div className="flex items-center justify-between mt-3 text-sm text-gray-500">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(sale.createdAt)}</span>
                    </div>
                    {sale.dueDate && sale.status !== 'completed' && (
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4" />
                        <span>Due: {formatDate(sale.dueDate)}</span>
                      </div>
                    )}
                  </div>

                  {sale.description && (
                    <p className="text-sm text-gray-600 mt-2 italic">
                      {sale.description}
                    </p>
                  )}

                  {/* 🔒 Phase 2: Cancellation Actions - Only show if user has PROCESS_REFUNDS permission */}
                  <PermissionGuard permission={Permission.PROCESS_REFUNDS} fallback={null}>
                    <div className="mt-3 p-3 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <AlertTriangle className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                          <span className="text-sm font-medium text-orange-700 dark:text-orange-300">Transaction Actions</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Cancel - only for pending/overdue sales */}
                        {(sale.status === 'pending' || sale.status === 'overdue') && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 px-3 text-xs border-red-200 text-red-700 hover:bg-red-50 dark:border-red-700 dark:text-red-400 dark:hover:bg-red-900/20"
                                data-testid={`button-cancel-sale-${sale.id}`}
                              >
                                <XCircle className="w-3 h-3 mr-1" />
                                Cancel
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Cancel Sale #{sale.id}?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently cancel this {sale.paymentType} sale for {formatCurrency(sale.amount)}.
                                  This action will be logged in the audit trail.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <div className="my-4">
                                <label className="text-sm font-medium">Reason for cancellation:</label>
                                <Textarea
                                  value={cancelReason}
                                  onChange={(e) => setCancelReason(e.target.value)}
                                  placeholder="Enter reason for cancelling this sale..."
                                  className="mt-2"
                                  data-testid="textarea-cancel-reason"
                                />
                              </div>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Keep Sale</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => {
                                    if (cancelReason.trim()) {
                                      cancelSaleMutation.mutate({ saleId: sale.id, reason: cancelReason });
                                    }
                                  }}
                                  disabled={!cancelReason.trim() || cancelSaleMutation.isPending}
                                  className="bg-red-600 hover:bg-red-700"
                                  data-testid={`button-confirm-cancel-${sale.id}`}
                                >
                                  {cancelSaleMutation.isPending ? (
                                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                  ) : null}
                                  Cancel Sale
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                        
                        {/* Void - only for completed cash/mobile_money sales */}
                        {sale.status === 'completed' && (sale.paymentType === 'cash' || sale.paymentType === 'mobile_money') && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 px-3 text-xs border-yellow-200 text-yellow-700 hover:bg-yellow-50 dark:border-yellow-700 dark:text-yellow-400 dark:hover:bg-yellow-900/20"
                                data-testid={`button-void-sale-${sale.id}`}
                              >
                                <RotateCcw className="w-3 h-3 mr-1" />
                                Void
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Void Sale #{sale.id}?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will mark this {sale.paymentType} sale as void but keep it in records.
                                  Useful for same-day corrections. This action creates an audit trail entry.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <div className="my-4">
                                <label className="text-sm font-medium">Reason for void:</label>
                                <Textarea
                                  value={cancelReason}
                                  onChange={(e) => setCancelReason(e.target.value)}
                                  placeholder="Enter reason for voiding this sale..."
                                  className="mt-2"
                                  data-testid="textarea-void-reason"
                                />
                              </div>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Keep Sale</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => {
                                    if (cancelReason.trim()) {
                                      voidSaleMutation.mutate({ saleId: sale.id, reason: cancelReason });
                                    }
                                  }}
                                  disabled={!cancelReason.trim() || voidSaleMutation.isPending}
                                  className="bg-yellow-600 hover:bg-yellow-700"
                                  data-testid={`button-confirm-void-${sale.id}`}
                                >
                                  {voidSaleMutation.isPending ? (
                                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                  ) : null}
                                  Void Sale
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}

                        {/* Refund - only for completed sales */}
                        {sale.status === 'completed' && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 px-3 text-xs border-purple-200 text-purple-700 hover:bg-purple-50 dark:border-purple-700 dark:text-purple-400 dark:hover:bg-purple-900/20"
                                data-testid={`button-refund-sale-${sale.id}`}
                              >
                                <RotateCcw className="w-3 h-3 mr-1" />
                                Refund
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Refund Sale #{sale.id}?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will process a refund for {formatCurrency(sale.amount)} via {sale.paymentType}.
                                  Money will need to be returned to customer. Creates full audit trail.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <div className="my-4">
                                <label className="text-sm font-medium">Reason for refund:</label>
                                <Textarea
                                  value={refundReason}
                                  onChange={(e) => setRefundReason(e.target.value)}
                                  placeholder="Enter reason for refunding this sale..."
                                  className="mt-2"
                                  data-testid="textarea-refund-reason"
                                />
                              </div>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Keep Sale</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => {
                                    if (refundReason.trim()) {
                                      refundSaleMutation.mutate({ saleId: sale.id, reason: refundReason });
                                    }
                                  }}
                                  disabled={!refundReason.trim() || refundSaleMutation.isPending}
                                  className="bg-purple-600 hover:bg-purple-700"
                                  data-testid={`button-confirm-refund-${sale.id}`}
                                >
                                  {refundSaleMutation.isPending ? (
                                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                  ) : null}
                                  Process Refund
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </div>
                  </PermissionGuard>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-2 gap-3">
              <Link href="/seller-record-sale-enhanced">
                <Button className="w-full bg-green-500 hover:bg-green-600" data-testid="button-new-sale">
                  <DollarSign className="w-4 h-4 mr-2" />
                  New Sale
                </Button>
              </Link>
              <Link href="/customers">
                <Button variant="outline" className="w-full" data-testid="button-view-customers">
                  <Users className="w-4 h-4 mr-2" />
                  Customers
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}