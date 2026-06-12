import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Clock, CheckCircle, AlertCircle, Phone, User, MapPin, MessageSquare, Download, FileText, MoreVertical } from 'lucide-react';

interface OrderItem {
  menuItemId: number;
  name?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  notes?: string;
}

interface Order {
  id: number;
  sellerId: number;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  totalAmount: number;
  orderType: 'pickup' | 'delivery';
  status: 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  notes?: string;
  estimatedTime?: number;
  createdAt: string;
  updatedAt: string;
}

interface SellerOrderManagementProps {
  sellerId: number;
  sellerName: string;
  mode?: 'restaurant' | 'retail' | 'wholesale' | 'mini_supermarket';
}

const ORDER_STATUSES = {
  pending: { label: 'New Order', color: 'bg-yellow-100 text-yellow-800', icon: AlertCircle },
  preparing: { label: 'Preparing', color: 'bg-blue-100 text-blue-800', icon: Clock },
  ready: { label: 'Ready', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  completed: { label: 'Completed', color: 'bg-gray-100 text-gray-800', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800', icon: AlertCircle }
};

export function SellerOrderManagement({ sellerId, sellerName, mode = 'restaurant' }: SellerOrderManagementProps) {
  const [selectedTab, setSelectedTab] = useState('active');
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const { toast } = useToast();

  // Export functionality for retail mode
  const exportTransactions = (format: 'csv' | 'pdf') => {
    const isRetail = mode === 'retail' || mode === 'wholesale' || mode === 'mini_supermarket';
    
    if (!isRetail) {
      toast({
        title: "Export Not Available",
        description: "Export feature is only available for retail transactions",
        variant: "destructive"
      });
      return;
    }

    // Get all transactions for export
    const allTransactions = [...(activeOrders || []), ...(completedOrders || [])];
    
    if (allTransactions.length === 0) {
      toast({
        title: "No Data to Export",
        description: "No transactions found to export",
        variant: "destructive"
      });
      return;
    }

    if (format === 'csv') {
      exportToCSV(allTransactions);
    } else {
      exportToPDF(allTransactions);
    }
  };

  // Security: Escape CSV fields to prevent injection attacks
  const escapeCSVField = (field: string): string => {
    const stringField = String(field || '');
    
    // Prevent CSV injection by neutralizing formula characters
    const dangerousChars = ['=', '+', '-', '@'];
    let sanitizedField = stringField;
    
    if (dangerousChars.some(char => sanitizedField.startsWith(char))) {
      sanitizedField = `'${sanitizedField}`; // Prefix with single quote to neutralize
    }
    
    // Escape double quotes by doubling them and wrap in quotes if needed
    if (sanitizedField.includes('"') || sanitizedField.includes(',') || sanitizedField.includes('\n')) {
      sanitizedField = `"${sanitizedField.replace(/"/g, '""')}"`;
    } else if (sanitizedField.includes(' ')) {
      sanitizedField = `"${sanitizedField}"`;
    }
    
    return sanitizedField;
  };

  const exportToCSV = (transactions: Order[]) => {
    const headers = ['Date', 'Transaction ID', 'Customer', 'Items', 'Payment Method', 'Total Amount', 'Status'];
    
    // Sort transactions by date for consistent output
    const sortedTransactions = [...transactions].sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    
    const csvData = sortedTransactions.map(transaction => [
      new Date(transaction.createdAt).toLocaleDateString(),
      `#${String(transaction.id).slice(-4)}`,
      transaction.customerName || 'Walk-in Customer',
      transaction.items.map(item => `${item.quantity}x ${item.name || 'Product'}`).join('; '),
      'Cash', // Default payment method since it's not in the current schema
      `GHS ${transaction.totalAmount.toFixed(2)}`,
      transaction.status
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => escapeCSVField(field)).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    // Sanitize filename to prevent path traversal
    const sanitizedSellerName = sellerName.replace(/[<>:"/\\|?*]/g, '_').slice(0, 50);
    const timestamp = new Date().toISOString().split('T')[0];
    
    link.setAttribute('href', url);
    link.setAttribute('download', `${sanitizedSellerName}_transactions_${timestamp}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "Export Successful",
      description: `Downloaded ${transactions.length} transactions as CSV`,
    });
  };

  // Security: Escape HTML to prevent XSS attacks
  const escapeHTML = (str: string): string => {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  };

  const exportToPDF = (transactions: Order[]) => {
    // For now, create a simple HTML report that can be printed to PDF
    const reportWindow = window.open('', '_blank');
    
    if (!reportWindow) {
      toast({
        title: "Export Failed", 
        description: "Please allow popups and try again",
        variant: "destructive"
      });
      return;
    }

    // Sort transactions by date for consistent output and proper period calculation
    const sortedTransactions = [...transactions].sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${escapeHTML(sellerName)} - Transaction Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #333; border-bottom: 2px solid #333; padding-bottom: 10px; }
            .summary { background: #f5f5f5; padding: 15px; margin: 20px 0; border-radius: 5px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; font-weight: bold; }
            .total { font-weight: bold; color: #28a745; }
            .print-date { text-align: right; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <h1>${escapeHTML(sellerName)} - Transaction Report</h1>
          <div class="print-date">Generated on: ${escapeHTML(new Date().toLocaleString())}</div>
          
          <div class="summary">
            <h3>Summary</h3>
            <p><strong>Total Transactions:</strong> ${sortedTransactions.length}</p>
            <p><strong>Total Revenue:</strong> GHS ${sortedTransactions.reduce((sum, t) => sum + t.totalAmount, 0).toFixed(2)}</p>
            <p><strong>Period:</strong> ${sortedTransactions.length > 0 ? 
              `${new Date(sortedTransactions[0].createdAt).toLocaleDateString()} - ${new Date(sortedTransactions[sortedTransactions.length-1].createdAt).toLocaleDateString()}` : 
              'No transactions'}</p>
          </div>

          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${sortedTransactions.map(transaction => `
                <tr>
                  <td>${escapeHTML(new Date(transaction.createdAt).toLocaleDateString())}</td>
                  <td>${escapeHTML(`#${String(transaction.id).slice(-4)}`)}</td>
                  <td>${escapeHTML(transaction.customerName || 'Walk-in Customer')}</td>
                  <td>${transaction.items.map(item => 
                    escapeHTML(`${item.quantity}x ${item.name || 'Product'}`)
                  ).join('<br>')}</td>
                  <td class="total">GHS ${transaction.totalAmount.toFixed(2)}</td>
                  <td>${escapeHTML(transaction.status)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `;

    reportWindow.document.write(htmlContent);
    reportWindow.document.close();
    
    // Auto-trigger print dialog after a short delay
    setTimeout(() => {
      reportWindow.print();
    }, 500);
    
    toast({
      title: "Report Generated",
      description: `PDF report opened in new window with ${sortedTransactions.length} transactions`,
    });
  };

  // Determine API endpoint based on mode
  const getApiEndpoint = () => {
    switch (mode) {
      case 'retail':
      case 'wholesale':
      case 'mini_supermarket':
        return '/api/pos/transactions/seller';
      case 'restaurant':
      default:
        return '/api/food/orders/seller';
    }
  };

  // Fetch orders/transactions for seller based on mode
  const { data: orders = [], isLoading, refetch } = useQuery<Order[]>({
    queryKey: [getApiEndpoint(), sellerId],
    refetchInterval: mode === 'restaurant' ? 10000 : 30000, // Restaurant needs faster updates
  });

  // Update order status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, status, estimatedTime }: { orderId: number, status: string, estimatedTime?: number }) => {
      const response = await apiRequest(`/api/food/orders/${orderId}/status`, 'PATCH', { 
        status, 
        estimatedTime 
      });
      return response.json();
    },
    onSuccess: (result, variables) => {
      queryClient.invalidateQueries({ queryKey: [getApiEndpoint(), sellerId] });
      toast({
        title: "Order Updated",
        description: `Order #${variables.orderId} status changed to ${variables.status}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error?.message || "Failed to update order status",
        variant: "destructive",
      });
    }
  });

  // Filter orders by status
  const activeOrders = orders.filter(order => ['pending', 'preparing', 'ready'].includes(order.status));
  const completedOrders = orders.filter(order => ['completed', 'cancelled'].includes(order.status));

  // Sort active orders by priority and calculate queue positions
  const sortedActiveOrders = activeOrders.sort((a, b) => {
    const statusPriority = { 'pending': 0, 'preparing': 1, 'ready': 2 };
    const priorityA = statusPriority[a.status as keyof typeof statusPriority];
    const priorityB = statusPriority[b.status as keyof typeof statusPriority];
    
    if (priorityA !== priorityB) {
      return priorityA - priorityB;
    }
    
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });

  // Calculate queue positions for preparing orders
  const preparingOrders = sortedActiveOrders.filter(order => order.status === 'preparing');
  const getQueuePosition = (orderId: string | number) => {
    const index = preparingOrders.findIndex(order => String(order.id) === String(orderId));
    return index >= 0 ? index + 1 : undefined;
  };

  const handleStatusChange = (orderId: number, newStatus: string, estimatedTime?: number) => {
    updateStatusMutation.mutate({ orderId, status: newStatus, estimatedTime });
  };

  // Format time ago
  const getTimeAgo = (dateString: string) => {
    const diff = Date.now() - new Date(dateString).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  // Retail transaction card renderer - for proper retail UI instead of restaurant orders
  const RetailTransactionCard = ({ transaction }: { transaction: any }) => {
    return (
      <Card key={transaction.id} className="w-full border border-gray-200 rounded-lg">
        <div className="bg-gray-50 border-b border-gray-200 px-3 py-2">
          <div className="flex items-center justify-between">
            <Badge variant="outline" className="text-xs font-medium">
              Sale #{String(transaction.id).slice(-4)}
            </Badge>
            <Badge className="bg-green-100 text-green-800">
              <CheckCircle className="w-3 h-3 mr-1" />
              Completed
            </Badge>
          </div>
        </div>
        
        <CardContent className="space-y-3 p-3">
          {/* Customer & Payment Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-blue-600" />
                <div>
                  <p className="font-bold text-gray-900">{transaction.customerName || 'Walk-in Customer'}</p>
                  <div className="flex items-center space-x-3 text-sm">
                    {transaction.customerPhone && (
                      <a 
                        href={`tel:${transaction.customerPhone}`}
                        className="flex items-center text-blue-600 hover:text-blue-800 font-medium"
                      >
                        <Phone className="w-3 h-3 mr-1" />
                        {transaction.customerPhone}
                      </a>
                    )}
                    <span className="text-gray-600 flex items-center">
                      <span className="w-3 h-3 mr-1">💳</span>
                      {transaction.paymentMethod || 'Cash'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-green-600 text-lg">GH₵{transaction.totalAmount?.toFixed(2) || '0.00'}</p>
                <p className="text-xs text-gray-600">{transaction.items?.length || 0} items • {getTimeAgo(transaction.createdAt)}</p>
              </div>
            </div>
          </div>

          {/* Product Items - NO kitchen/cooking UI */}
          <div className="bg-white border border-gray-200 rounded-lg p-3">
            <h4 className="font-bold text-gray-900 mb-2 flex items-center text-sm">
              🛍️ Products Sold
            </h4>
            <div className="space-y-2">
              {(transaction.items || []).map((item: any, index: number) => (
                <div key={index} className="bg-gray-50 rounded-lg p-2 border-l-4 border-l-blue-400">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">📦</span>
                      <div>
                        <p className="font-bold text-gray-900 text-sm">
                          {item.quantity}x {item.name || `Product ${item.productId}`}
                        </p>
                        {item.sku && (
                          <p className="text-xs text-blue-600 font-medium">
                            SKU: {item.sku}
                          </p>
                        )}
                        {item.category && (
                          <p className="text-xs text-gray-600">Category: {item.category}</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900 text-sm">GH₵{item.totalPrice?.toFixed(2) || '0.00'}</p>
                      <p className="text-xs text-gray-600">Unit: GH₵{item.unitPrice?.toFixed(2) || '0.00'}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Transaction Notes */}
          {transaction.notes && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-2">
              <p className="text-xs text-yellow-900 flex items-center">
                <span className="mr-1">📝</span>
                <strong>Notes:</strong> {transaction.notes}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const OrderCard = ({ order, queuePosition }: { order: Order, queuePosition?: number }) => {
    const status = ORDER_STATUSES[order.status];
    const StatusIcon = status.icon;
    const orderNumber = String(order.id).split('-')[1] || order.id;
    
    // Calculate if order is urgent (over 30 minutes)
    const orderAge = Date.now() - new Date(order.createdAt).getTime();
    const isUrgent = orderAge > 30 * 60 * 1000; // 30 minutes
    
    // Calculate priority based on order time and type
    const getPriorityLevel = () => {
      if (isUrgent) return { level: 'HIGH', color: 'bg-red-100 text-red-800', icon: '🔥' };
      if (orderAge > 15 * 60 * 1000) return { level: 'MEDIUM', color: 'bg-yellow-100 text-yellow-800', icon: '⚡' };
      return { level: 'NORMAL', color: 'bg-green-100 text-green-800', icon: '✅' };
    };
    
    const priority = getPriorityLevel();
    
    return (
      <Card className={`mb-3 border-l-4 ${isUrgent ? 'border-l-red-500 bg-red-50' : 'border-l-blue-500'}`}>
        {/* Compact Header with Order Number */}
        <div className="bg-gray-100 px-4 py-2 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <h2 className="text-xl font-bold text-black">Order #{orderNumber}</h2>
            {queuePosition && order.status === 'preparing' && (
              <Badge className="bg-orange-500 text-white font-bold text-sm px-2 py-1">
                Queue #{queuePosition}
              </Badge>
            )}
            {isUrgent && (
              <Badge className="bg-red-100 text-red-800 text-xs">
                <AlertCircle className="w-3 h-3 mr-1" />
                URGENT
              </Badge>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <Badge className={priority.color}>
              <span className="mr-1">{priority.icon}</span>
              {priority.level}
            </Badge>
            <Badge className={status.color}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {status.label}
            </Badge>
          </div>
        </div>
        
        <CardContent className="space-y-3 p-3">
          {/* Compact Customer Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-blue-600" />
                <div>
                  <p className="font-bold text-gray-900">{order.customerName}</p>
                  <div className="flex items-center space-x-3 text-sm">
                    <a 
                      href={`tel:${order.customerPhone}`}
                      className="flex items-center text-blue-600 hover:text-blue-800 font-medium"
                    >
                      <Phone className="w-3 h-3 mr-1" />
                      {order.customerPhone}
                    </a>
                    <span className="text-gray-600 flex items-center">
                      <MapPin className="w-3 h-3 mr-1" />
                      {order.orderType === 'pickup' ? '🏪 Pickup' : '🛵 Delivery'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-green-600 text-lg">GH₵{order.totalAmount.toFixed(2)}</p>
                <p className="text-xs text-gray-600">{order.items.reduce((sum, item) => sum + item.quantity, 0)} items • {getTimeAgo(order.createdAt)}</p>
              </div>
            </div>
          </div>

          {/* Compact Kitchen Orders */}
          <div className="bg-white border border-gray-200 rounded-lg p-3">
            <h4 className="font-bold text-gray-900 mb-2 flex items-center text-sm">
              🍽️ Kitchen Orders
            </h4>
            <div className="space-y-2">
              {order.items.map((item, index) => {
                const menuItemNames: { [key: number]: { name: string, emoji: string, cookTime: string, instructions?: string } } = {
                  1: { name: "Special Jollof Rice", emoji: "🍛", cookTime: "20 min", instructions: "Extra spicy, chicken pieces" },
                  2: { name: "Kelewele (Spiced Plantain)", emoji: "🍌", cookTime: "10 min", instructions: "Hot spices, crispy" },
                  3: { name: "Fresh Sobolo", emoji: "🥤", cookTime: "5 min", instructions: "Extra ginger, cucumber" },
                  4: { name: "Banku with Tilapia", emoji: "🐟", cookTime: "25 min", instructions: "Grilled fish, hot pepper" },
                  5: { name: "Bofrot (Puff Puff)", emoji: "🍩", cookTime: "15 min", instructions: "Sweet, fluffy" },
                };
                
                const menuItem = menuItemNames[item.menuItemId] || { 
                  name: `Item ${item.menuItemId}`, 
                  emoji: "🍽️", 
                  cookTime: "15 min" 
                };
                
                return (
                  <div key={index} className="bg-gray-50 rounded-lg p-2 border-l-4 border-l-orange-400">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg">{menuItem.emoji}</span>
                        <div>
                          <p className="font-bold text-gray-900 text-sm">
                            {item.quantity}x {menuItem.name}
                          </p>
                          {menuItem.instructions && (
                            <p className="text-xs text-orange-600 font-medium">
                              👨‍🍳 {menuItem.instructions}
                            </p>
                          )}
                          <p className="text-xs text-gray-600">⏱️ {menuItem.cookTime} each</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900 text-sm">GH₵{item.totalPrice.toFixed(2)}</p>
                        <p className="text-xs text-gray-600">Unit: GH₵{item.unitPrice}</p>
                      </div>
                    </div>
                    {item.notes && (
                      <div className="mt-1 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs">
                        <span className="text-yellow-800">📝 <strong>Special:</strong> {item.notes}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Compact Special Notes */}
          {order.notes && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-2">
              <p className="text-xs text-blue-900 flex items-center">
                <span className="mr-1">📋</span>
                <strong>Special instructions:</strong> {order.notes}
              </p>
            </div>
          )}

          {/* Compact Action Buttons */}
          <div className="flex space-x-2">
            {order.status === 'pending' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
                <Button
                  size="sm"
                  className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 min-h-10"
                  onClick={() => handleStatusChange(Number(order.id), 'preparing', order.estimatedTime || 20)}
                  disabled={updateStatusMutation.isPending}
                  data-testid={`accept-order-${order.id}`}
                >
                  🍳 <span className="hidden sm:inline">Start </span>Cooking
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-red-300 text-red-600 hover:bg-red-50 font-medium py-2 min-h-10"
                  onClick={() => handleStatusChange(Number(order.id), 'cancelled')}
                  disabled={updateStatusMutation.isPending}
                  data-testid={`reject-order-${order.id}`}
                >
                  ❌ <span className="hidden sm:inline">Can't Do</span><span className="sm:hidden">Reject</span>
                </Button>
              </div>
            )}
            
            {order.status === 'preparing' && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 w-full">
                <Button
                  size="sm"
                  className="col-span-3 sm:col-span-5 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 min-h-10"
                  onClick={() => handleStatusChange(Number(order.id), 'ready')}
                  disabled={updateStatusMutation.isPending}
                  data-testid={`mark-ready-${order.id}`}
                >
                  ✅ <span className="hidden sm:inline">Food Ready → Call Customer</span><span className="sm:hidden">Ready</span>
                </Button>
                <a href={`tel:${order.customerPhone}`} className="col-span-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full border-blue-300 text-blue-600 hover:bg-blue-50 py-2 min-h-10"
                  >
                    📞
                  </Button>
                </a>
              </div>
            )}
            
            {order.status === 'ready' && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 w-full">
                <Button
                  size="sm"
                  className="col-span-3 sm:col-span-5 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 min-h-10"
                  onClick={() => handleStatusChange(Number(order.id), 'completed')}
                  disabled={updateStatusMutation.isPending}
                  data-testid={`mark-completed-${order.id}`}
                >
                  ✅ <span className="hidden sm:inline">Customer Collected</span><span className="sm:hidden">Done</span>
                </Button>
                <a href={`tel:${order.customerPhone}`} className="col-span-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full border-green-300 text-green-600 hover:bg-green-50 py-2 min-h-10"
                  >
                    📞
                  </Button>
                </a>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4 mb-4 sm:mb-6">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">
            {mode === 'restaurant' ? 'Order Management' : 'Transaction History'}
          </h1>
        </div>
        
        <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-4">
          <div className="text-sm text-gray-600 truncate min-w-0">
            <span className="whitespace-nowrap">{sellerName}</span>
            <span className="hidden sm:inline"> • </span>
            <span className="block sm:inline text-xs sm:text-sm">
              {activeOrders.length} active {mode === 'restaurant' ? 'orders' : 'transactions'}
            </span>
          </div>
          
          {/* Export Controls for Retail */}
          {(mode === 'retail' || mode === 'wholesale' || mode === 'mini_supermarket') && (
            <>
              {/* Mobile: Dropdown Menu */}
              <div className="sm:hidden">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      data-testid="export-menu-mobile"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => exportTransactions('csv')}
                      data-testid="export-csv-mobile"
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Export CSV
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => exportTransactions('pdf')}
                      data-testid="export-pdf-mobile"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export PDF
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              
              {/* Desktop: Button Row */}
              <div className="hidden sm:flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportTransactions('csv')}
                  className="flex items-center gap-2"
                  data-testid="export-csv"
                >
                  <FileText className="h-4 w-4" />
                  <span className="hidden md:inline">Export </span>CSV
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportTransactions('pdf')}
                  className="flex items-center gap-2"
                  data-testid="export-pdf"
                >
                  <Download className="h-4 w-4" />
                  <span className="hidden md:inline">Export </span>PDF
                </Button>
              </div>
            </>
          )}
        </div>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b grid w-full grid-cols-2">
          <TabsTrigger value="active" className="relative text-sm sm:text-base">
            <span className="hidden sm:inline">Active </span>
            <span className="sm:hidden">Active</span>
            <span className="hidden sm:inline">{mode === 'restaurant' ? 'Orders' : 'Sales'}</span>
            {activeOrders.length > 0 && (
              <Badge className="ml-1 sm:ml-2 bg-red-500 text-white text-xs h-4 w-4 sm:h-5 sm:w-5 rounded-full p-0 flex items-center justify-center">
                {activeOrders.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="completed" className="text-sm sm:text-base">
            <span className="hidden sm:inline">Completed </span>
            <span className="sm:hidden">Done</span>
            <span className="hidden sm:inline">{mode === 'restaurant' ? 'Orders' : 'Sales'}</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-6">
          {activeOrders.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Active {mode === 'restaurant' ? 'Orders' : 'Transactions'}</h3>
              <p className="text-gray-500">New {mode === 'restaurant' ? 'orders' : 'sales'} will appear here automatically</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedActiveOrders.map(order => (
                mode === 'retail' || mode === 'wholesale' || mode === 'mini_supermarket' ? (
                  <RetailTransactionCard key={order.id} transaction={order} />
                ) : (
                  <OrderCard 
                    key={order.id} 
                    order={order} 
                    queuePosition={getQueuePosition(order.id)}
                  />
                )
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed" className="mt-6">
          {completedOrders.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Completed {mode === 'restaurant' ? 'Orders' : 'Transactions'}</h3>
              <p className="text-gray-500">Completed {mode === 'restaurant' ? 'orders' : 'sales'} will appear here</p>
            </div>
          ) : (
            <div className="space-y-4">
              {completedOrders
                .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
                .slice(0, 20) // Show last 20 completed orders
                .map(order => (
                  mode === 'retail' || mode === 'wholesale' || mode === 'mini_supermarket' ? (
                    <RetailTransactionCard key={order.id} transaction={order} />
                  ) : (
                    <OrderCard key={order.id} order={order} />
                  )
                ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}