import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { 
  Calendar, 
  Search, 
  Download, 
  FileText, 
  Users, 
  CreditCard, 
  TrendingUp, 
  MoreVertical,
  Clock,
  CheckCircle,
  AlertCircle,
  DollarSign,
  Phone,
  User
} from 'lucide-react';
import type { SelectPosTransaction } from '@shared/schema';

interface RetailTransactionHistoryProps {
  sellerId: number;
  sellerName: string;
}

const PAYMENT_METHOD_COLORS = {
  cash: 'bg-green-100 text-green-800',
  momo: 'bg-blue-100 text-blue-800', 
  card: 'bg-purple-100 text-purple-800',
  credit: 'bg-orange-100 text-orange-800'
};

const STATUS_COLORS = {
  completed: 'bg-green-100 text-green-800',
  credit: 'bg-orange-100 text-orange-800',
  refunded: 'bg-red-100 text-red-800'
};

export function RetailTransactionHistory({ sellerId, sellerName }: RetailTransactionHistoryProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'credit' | 'customers' | 'performance'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selectedPeriod, setSelectedPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  // Fetch all transactions with filters  
  const { data: transactions = [], isLoading, refetch } = useQuery<SelectPosTransaction[]>({
    queryKey: ['/api/pos/transactions/seller', sellerId, dateRange, searchTerm, paymentMethodFilter, statusFilter],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch sales summary for performance tab
  const { data: salesSummary } = useQuery<{
    revenue: number;
    transactionCount: number; 
    periodData: Array<{ period: string; revenue: number; count: number }>;
  }>({
    queryKey: ['/api/pos/transactions/summary'],
    enabled: activeTab === 'performance',
  });

  // Fetch outstanding credit
  const { data: creditTransactions = [] } = useQuery<SelectPosTransaction[]>({
    queryKey: ['/api/pos/transactions/credit'],
    enabled: activeTab === 'credit',
    refetchInterval: 30000,
  });

  // Filter transactions based on active tab
  const filteredTransactions = useMemo(() => {
    switch (activeTab) {
      case 'credit':
        return creditTransactions;
      case 'all':
      default:
        return transactions;
    }
  }, [transactions, creditTransactions, activeTab]);

  // Customer analytics for customers tab
  const customerStats = useMemo(() => {
    const customerMap = new Map<string, {
      name: string;
      phone: string;
      totalSpent: number;
      transactionCount: number;
      lastPurchase: string;
      averageOrderValue: number;
      outstandingCredit: number;
    }>();

    transactions.forEach(transaction => {
      const key = transaction.customerPhone || transaction.customerName || 'Walk-in';
      const existing = customerMap.get(key) || {
        name: transaction.customerName || 'Walk-in Customer',
        phone: transaction.customerPhone || '',
        totalSpent: 0,
        transactionCount: 0,
        lastPurchase: transaction.createdAt ? String(transaction.createdAt) : new Date().toISOString(),
        averageOrderValue: 0,
        outstandingCredit: 0
      };

      existing.totalSpent += Number(transaction.amountPaid);
      existing.transactionCount += 1;
      existing.outstandingCredit += transaction.status === 'credit' ? Number(transaction.outstandingAmount) : 0;
      
      const transactionDate = transaction.createdAt ? new Date(transaction.createdAt) : new Date();
      const existingDate = existing.lastPurchase ? new Date(existing.lastPurchase) : new Date(0);
      if (transactionDate > existingDate) {
        existing.lastPurchase = transaction.createdAt ? String(transaction.createdAt) : new Date().toISOString();
      }

      customerMap.set(key, existing);
    });

    // Calculate average order value
    customerMap.forEach(customer => {
      customer.averageOrderValue = customer.totalSpent / customer.transactionCount;
    });

    return Array.from(customerMap.values())
      .sort((a, b) => b.totalSpent - a.totalSpent);
  }, [transactions]);

  // Export functionality
  const exportTransactions = (format: 'csv' | 'pdf') => {
    if (filteredTransactions.length === 0) {
      return;
    }

    if (format === 'csv') {
      exportToCSV(filteredTransactions);
    } else {
      exportToPDF(filteredTransactions);
    }
  };

  const exportToCSV = (data: SelectPosTransaction[]) => {
    const headers = ['Date', 'Transaction ID', 'Customer Name', 'Customer Phone', 'Items', 'Total Amount', 'Amount Paid', 'Outstanding', 'Payment Method', 'Status'];
    
    const csvData = data.map(transaction => [
      transaction.createdAt ? new Date(transaction.createdAt).toLocaleDateString() : 'N/A',
      `#${String(transaction.id).slice(-4)}`,
      transaction.customerName || 'Walk-in Customer',
      transaction.customerPhone || '',
      Array.isArray(transaction.items) ? transaction.items.map((item: any) => `${item.quantity}x ${item.name}`).join('; ') : 'N/A',
      `GHS ${Number(transaction.totalAmount).toFixed(2)}`,
      `GHS ${Number(transaction.amountPaid).toFixed(2)}`,
      `GHS ${Number(transaction.outstandingAmount).toFixed(2)}`,
      transaction.paymentMethod,
      transaction.status
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `retail-transactions-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const exportToPDF = (data: SelectPosTransaction[]) => {
    // Simple PDF export using browser print
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Retail Transaction History - ${sellerName}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f5f5f5; }
            .header { margin-bottom: 20px; }
            .badge { padding: 2px 8px; border-radius: 4px; font-size: 12px; }
            .completed { background-color: #dcfce7; color: #166534; }
            .credit { background-color: #fed7aa; color: #9a3412; }
            .refunded { background-color: #fecaca; color: #991b1b; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Retail Transaction History</h1>
            <p><strong>Seller:</strong> ${sellerName}</p>
            <p><strong>Generated:</strong> ${new Date().toLocaleDateString()}</p>
            <p><strong>Total Transactions:</strong> ${data.length}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>ID</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Total Amount</th>
                <th>Amount Paid</th>
                <th>Outstanding</th>
                <th>Payment Method</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${data.map(transaction => `
                <tr>
                  <td>${transaction.createdAt ? new Date(transaction.createdAt).toLocaleDateString() : 'N/A'}</td>
                  <td>#${String(transaction.id).slice(-4)}</td>
                  <td>${transaction.customerName || 'Walk-in Customer'}</td>
                  <td>${transaction.customerPhone || ''}</td>
                  <td>GHS ${Number(transaction.totalAmount).toFixed(2)}</td>
                  <td>GHS ${Number(transaction.amountPaid).toFixed(2)}</td>
                  <td>GHS ${Number(transaction.outstandingAmount).toFixed(2)}</td>
                  <td>${transaction.paymentMethod}</td>
                  <td><span class="badge ${transaction.status}">${transaction.status}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  const clearFilters = () => {
    setSearchTerm('');
    setDateRange({ from: '', to: '' });
    setPaymentMethodFilter('all');
    setStatusFilter('all');
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
        <div className="h-64 bg-gray-200 rounded animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Transaction History</h2>
          <p className="text-sm text-gray-600">Manage your retail sales and customer transactions</p>
        </div>
        
        {/* Export Actions */}
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" data-testid="button-export">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => exportTransactions('csv')} data-testid="button-export-csv">
                <FileText className="w-4 h-4 mr-2" />
                Export CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportTransactions('pdf')} data-testid="button-export-pdf">
                <FileText className="w-4 h-4 mr-2" />
                Export PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-xl font-bold text-green-600" data-testid="text-total-revenue">
                  GHS {transactions.reduce((sum, t) => sum + (t.status === 'completed' ? Number(t.amountPaid) : 0), 0).toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CreditCard className="w-5 h-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">Outstanding Credit</p>
                <p className="text-xl font-bold text-orange-600" data-testid="text-outstanding-credit">
                  GHS {transactions.reduce((sum, t) => sum + (t.status === 'credit' ? Number(t.outstandingAmount) : 0), 0).toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">Total Transactions</p>
                <p className="text-xl font-bold text-blue-600" data-testid="text-transaction-count">
                  {transactions.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Order Value</p>
                <p className="text-xl font-bold text-purple-600" data-testid="text-avg-order">
                  GHS {transactions.length > 0 ? (transactions.reduce((sum, t) => sum + Number(t.totalAmount), 0) / transactions.length).toFixed(2) : '0.00'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search customers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search"
              />
            </div>

            {/* Date From */}
            <Input
              type="date"
              value={dateRange.from}
              onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
              data-testid="input-date-from"
            />

            {/* Date To */}
            <Input
              type="date"
              value={dateRange.to}
              onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
              data-testid="input-date-to"
            />

            {/* Payment Method Filter */}
            <Select value={paymentMethodFilter} onValueChange={setPaymentMethodFilter}>
              <SelectTrigger data-testid="select-payment-method">
                <SelectValue placeholder="Payment Method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Payment Methods</SelectItem>
                <SelectItem value="cash">Cash</SelectItem>
                <SelectItem value="momo">Mobile Money</SelectItem>
                <SelectItem value="card">Card</SelectItem>
                <SelectItem value="credit">Credit</SelectItem>
              </SelectContent>
            </Select>

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger data-testid="select-status">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="credit">Credit</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Clear Filters */}
          {(searchTerm || dateRange.from || dateRange.to || (paymentMethodFilter && paymentMethodFilter !== 'all') || (statusFilter && statusFilter !== 'all')) && (
            <div className="mt-3 flex justify-end">
              <Button variant="ghost" size="sm" onClick={clearFilters} data-testid="button-clear-filters">
                Clear Filters
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all" data-testid="tab-all">
            All Transactions ({transactions.length})
          </TabsTrigger>
          <TabsTrigger value="credit" data-testid="tab-credit">
            Credit ({creditTransactions.length})
          </TabsTrigger>
          <TabsTrigger value="customers" data-testid="tab-customers">
            Customers ({customerStats.length})
          </TabsTrigger>
          <TabsTrigger value="performance" data-testid="tab-performance">
            Performance
          </TabsTrigger>
        </TabsList>

        {/* All Transactions Tab */}
        <TabsContent value="all" className="space-y-4">
          {filteredTransactions.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions found</h3>
                <p className="text-gray-600">No transactions match your current filters.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredTransactions.map((transaction) => (
                <Card key={transaction.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-3 lg:space-y-0">
                      {/* Transaction Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-sm font-mono text-gray-500">#{String(transaction.id).slice(-4)}</span>
                          <Badge className={STATUS_COLORS[transaction.status as keyof typeof STATUS_COLORS] || 'bg-gray-100 text-gray-800'} data-testid={`badge-status-${transaction.id}`}>
                            {transaction.status}
                          </Badge>
                          <Badge className={PAYMENT_METHOD_COLORS[transaction.paymentMethod] || 'bg-gray-100 text-gray-800'} data-testid={`badge-payment-${transaction.id}`}>
                            {transaction.paymentMethod}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-gray-400" />
                            <span data-testid={`text-customer-${transaction.id}`}>
                              {transaction.customerName || 'Walk-in Customer'}
                            </span>
                          </div>
                          
                          {transaction.customerPhone && (
                            <div className="flex items-center gap-2">
                              <Phone className="w-4 h-4 text-gray-400" />
                              <span data-testid={`text-phone-${transaction.id}`}>{transaction.customerPhone}</span>
                            </div>
                          )}
                          
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-gray-400" />
                            <span>{transaction.createdAt ? new Date(transaction.createdAt).toLocaleDateString() : 'N/A'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Amount Info */}
                      <div className="text-right space-y-1">
                        <div className="text-lg font-bold" data-testid={`text-total-${transaction.id}`}>
                          GHS {Number(transaction.totalAmount).toFixed(2)}
                        </div>
                        <div className="text-sm text-gray-600">
                          Paid: GHS {Number(transaction.amountPaid).toFixed(2)}
                        </div>
                        {Number(transaction.outstandingAmount) > 0 && (
                          <div className="text-sm text-orange-600 font-medium">
                            Outstanding: GHS {Number(transaction.outstandingAmount).toFixed(2)}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Items */}
                    {Array.isArray(transaction.items) && transaction.items.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <div className="text-xs text-gray-600 space-y-1">
                          {transaction.items.map((item: any, idx: number) => (
                            <span key={idx} className="inline-block mr-3">
                              {item.quantity}x {item.name} (GHS {Number(item.unitPrice).toFixed(2)})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Notes */}
                    {transaction.notes && (
                      <div className="mt-2 text-xs text-gray-600 italic">
                        Note: {transaction.notes}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Credit Tab */}
        <TabsContent value="credit" className="space-y-4">
          {creditTransactions.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">All caught up!</h3>
                <p className="text-gray-600">No outstanding credit transactions.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {creditTransactions.map((transaction) => (
                <Card key={transaction.id} className="border-l-4 border-l-orange-500">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-mono text-gray-500">#{String(transaction.id).slice(-4)}</span>
                          <Badge className="bg-orange-100 text-orange-800">Credit Outstanding</Badge>
                        </div>
                        
                        <div className="text-lg font-medium">
                          {transaction.customerName || 'Walk-in Customer'}
                        </div>
                        
                        {transaction.customerPhone && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Phone className="w-4 h-4" />
                            <span>{transaction.customerPhone}</span>
                          </div>
                        )}
                        
                        <div className="text-sm text-gray-600">
                          Transaction Date: {transaction.createdAt ? new Date(transaction.createdAt).toLocaleDateString() : 'N/A'}
                        </div>
                      </div>
                      
                      <div className="text-right space-y-1">
                        <div className="text-lg font-bold text-orange-600">
                          GHS {Number(transaction.outstandingAmount).toFixed(2)}
                        </div>
                        <div className="text-sm text-gray-600">
                          Total: GHS {Number(transaction.totalAmount).toFixed(2)}
                        </div>
                        <div className="text-sm text-gray-600">
                          Paid: GHS {Number(transaction.amountPaid).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Customers Tab */}
        <TabsContent value="customers" className="space-y-4">
          {customerStats.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No customer data</h3>
                <p className="text-gray-600">Start making sales to see customer insights.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {customerStats.map((customer, index) => (
                <Card key={customer.phone || `customer-${index}`}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <div className="text-lg font-medium">{customer.name}</div>
                        
                        {customer.phone && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Phone className="w-4 h-4" />
                            <span>{customer.phone}</span>
                          </div>
                        )}
                        
                        <div className="text-sm text-gray-600">
                          Last Purchase: {customer.lastPurchase ? new Date(customer.lastPurchase).toLocaleDateString() : 'N/A'}
                        </div>
                        
                        <div className="text-sm text-gray-600">
                          {customer.transactionCount} transaction{customer.transactionCount !== 1 ? 's' : ''}
                        </div>
                      </div>
                      
                      <div className="text-right space-y-1">
                        <div className="text-lg font-bold text-green-600">
                          GHS {customer.totalSpent.toFixed(2)}
                        </div>
                        <div className="text-sm text-gray-600">
                          Avg: GHS {customer.averageOrderValue.toFixed(2)}
                        </div>
                        {customer.outstandingCredit > 0 && (
                          <div className="text-sm text-orange-600 font-medium">
                            Credit: GHS {customer.outstandingCredit.toFixed(2)}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Sales Performance</h3>
            <Select value={selectedPeriod} onValueChange={(value) => setSelectedPeriod(value as any)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {salesSummary?.revenue !== undefined && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-8 h-8 text-green-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                      <p className="text-2xl font-bold text-green-600">
                        GHS {(salesSummary?.revenue || 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-8 h-8 text-blue-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-600">Transactions</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {salesSummary?.transactionCount || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2">
                    <Users className="w-8 h-8 text-purple-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-600">Avg Order Value</p>
                      <p className="text-2xl font-bold text-purple-600">
                        GHS {(salesSummary?.transactionCount || 0) > 0 ? ((salesSummary?.revenue || 0) / (salesSummary?.transactionCount || 1)).toFixed(2) : '0.00'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {salesSummary?.periodData && salesSummary.periodData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Sales Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {salesSummary.periodData.map((period: any, index: number) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                      <div>
                        <p className="font-medium">{period.period}</p>
                        <p className="text-sm text-gray-600">{period.count} transactions</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-green-600">
                          GHS {period.revenue.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}