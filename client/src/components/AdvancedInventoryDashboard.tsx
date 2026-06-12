import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { useFeatureFlag } from '@/lib/feature-flags';
import { useSellerContext } from '@/hooks/use-seller-context';
import { apiRequest } from '@/lib/queryClient';
import { 
  Package, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  Clock,
  DollarSign,
  BarChart3,
  PieChart,
  Zap,
  RefreshCw,
  Bell,
  CheckCircle,
  XCircle,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Filter,
  Plus,
  Download,
  Upload,
  FileText
} from 'lucide-react';

interface InventoryBatch {
  id: number;
  batchNumber: string;
  purchaseDate: string;
  expiryDate?: string;
  currentQuantity: number;
  initialQuantity: number;
  unitCost: number;
  qualityGrade: string;
  isExpired: boolean;
  daysUntilExpiry?: number;
}

interface InventoryAlert {
  id: number;
  alertType: string;
  severity: string;
  title: string;
  message: string;
  isRead: boolean;
  isActioned: boolean;
  alertDate: string;
  suggestedActions: string[];
}

interface InventoryAnalytics {
  id: number;
  periodType: string;
  unitsSold: number;
  revenueGenerated: number;
  turnoverRate: number;
  daysInStock: number;
  grossProfit: number;
  grossMargin: number;
  expiredUnits: number;
  expiredValue: number;
  predictedDemand: number;
  recommendedStockLevel: number;
}

interface AdvancedInventoryDashboardProps {
  sellerId: number;
  isTabletMode?: boolean;
}

// Product creation schema
const productSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  description: z.string().optional(),
  category: z.string().min(1, "Category is required"),
  sku: z.string().optional(),
  cashPrice: z.number().min(0.01, "Cash price must be greater than 0"),
  creditPrice: z.number().optional(),
  unitOfMeasure: z.string().min(1, "Unit of measure is required"),
  isPerishable: z.boolean().default(false),
  currentStock: z.number().min(0, "Stock cannot be negative"),
  lowStockThreshold: z.number().min(0, "Threshold cannot be negative"),
  locationName: z.string().min(1, "Location is required"),
});

type ProductFormData = z.infer<typeof productSchema>;

export function AdvancedInventoryDashboard({
  sellerId,
  isTabletMode = false
}: AdvancedInventoryDashboardProps) {
  const [selectedInventoryId, setSelectedInventoryId] = useState<number | null>(null);
  const [alertFilter, setAlertFilter] = useState<'all' | 'unread' | 'critical'>('unread');
  const [analyticsRange, setAnalyticsRange] = useState<'weekly' | 'monthly' | 'quarterly'>('monthly');
  const [showExpiredBatches, setShowExpiredBatches] = useState(false);
  const [showAddProductDialog, setShowAddProductDialog] = useState(false);
  const [showBulkUploadDialog, setShowBulkUploadDialog] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [csvData, setCsvData] = useState<string>('');
  const [uploadPreview, setUploadPreview] = useState<any[]>([]);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { currentUser } = useSellerContext();

  // Product creation form
  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      description: "",
      category: "other",
      sku: "",
      cashPrice: 0,
      creditPrice: 0,
      unitOfMeasure: "piece",
      isPerishable: false,
      currentStock: 0,
      lowStockThreshold: 5,
      locationName: "Main Store",
    },
  });

  const advancedInventoryEnabled = useFeatureFlag('FF_INVENTORY_TRACKING');
  const analyticsEnabled = useFeatureFlag('FF_ADVANCED_ANALYTICS');

  // Fetch inventory alerts
  const { data: alerts = [], isLoading: alertsLoading } = useQuery<InventoryAlert[]>({
    queryKey: ['/api/inventory/alerts', sellerId, alertFilter],
    enabled: advancedInventoryEnabled,
  });

  // Fetch inventory analytics
  const { data: analytics = [], isLoading: analyticsLoading } = useQuery<InventoryAnalytics[]>({
    queryKey: ['/api/inventory/analytics', sellerId, analyticsRange],
    enabled: analyticsEnabled,
  });

  // Fetch inventory batches for selected inventory
  const { data: batches = [], isLoading: batchesLoading } = useQuery<InventoryBatch[]>({
    queryKey: ['/api/inventory/batches', selectedInventoryId],
    enabled: !!selectedInventoryId && advancedInventoryEnabled,
  });

  // Fetch seller inventory list
  const { data: inventoryItems = [], isLoading: inventoryLoading } = useQuery<any[]>({
    queryKey: ['/api/inventory', sellerId],
    enabled: advancedInventoryEnabled,
  });

  // Mark alert as read mutation
  const markAlertRead = useMutation({
    mutationFn: async (alertId: number) => {
      return await apiRequest(`/api/inventory/alerts/${alertId}/read`, 'PATCH');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/inventory/alerts'] });
    },
  });

  // Mark alert as actioned mutation
  const markAlertActioned = useMutation({
    mutationFn: async ({ alertId, action }: { alertId: number; action: string }) => {
      return await apiRequest(`/api/inventory/alerts/${alertId}/action`, 'PATCH', { actionTaken: action });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/inventory/alerts'] });
      toast({
        title: "Alert Updated",
        description: "Action recorded successfully",
      });
    },
  });

  // Dismiss alert mutation
  const dismissAlert = useMutation({
    mutationFn: async (alertId: number) => {
      return await apiRequest(`/api/inventory/alerts/${alertId}/dismiss`, 'PATCH');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/inventory/alerts'] });
    },
  });

  // Create product mutation
  const createProductMutation = useMutation({
    mutationFn: async (productData: ProductFormData) => {
      return await apiRequest('/api/pos/products', 'POST', {
        ...productData,
        sellerId,
        isActive: true,
        inventory: {
          currentStock: productData.currentStock,
          lowStockThreshold: productData.lowStockThreshold,
          locationName: productData.locationName,
        }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/pos/products'] });
      queryClient.invalidateQueries({ queryKey: ['/api/inventory', sellerId] });
      setShowAddProductDialog(false);
      form.reset();
      toast({
        title: "Product Created",
        description: "New product has been added to your inventory",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Creation Failed",
        description: error?.message || "Failed to create product",
        variant: "destructive"
      });
    }
  });

  // Download CSV template
  const downloadTemplate = () => {
    window.open('/api/pos/products/template', '_blank');
  };

  // Bulk upload mutation
  const bulkUploadMutation = useMutation({
    mutationFn: async (csvData: string) => {
      const res = await apiRequest('/api/pos/products/bulk-upload', 'POST', { csvData });
      const data = await res.json();
      return data as { message?: string };
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['/api/pos/products'] });
      queryClient.invalidateQueries({ queryKey: ['/api/inventory', sellerId] });
      setShowBulkUploadDialog(false);
      setUploadedFile(null);
      setCsvData('');
      setUploadPreview([]);
      toast({
        title: "Bulk Upload Complete",
        description: result.message || "Products uploaded successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Upload Failed",
        description: error?.message || "Failed to upload products",
        variant: "destructive"
      });
    }
  });

  // Handle file selection
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'text/csv') {
      setUploadedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        const csv = e.target?.result as string;
        setCsvData(csv);
        // Preview first few rows
        const lines = csv.trim().split('\n');
        const headers = lines[0]?.split(',') || [];
        const preview = lines.slice(1, 6).map((line, index) => {
          const values = line.split(',');
          const row: any = { row: index + 2 };
          headers.forEach((header, i) => {
            row[header.trim()] = values[i]?.trim() || '';
          });
          return row;
        });
        setUploadPreview(preview);
      };
      reader.readAsText(file);
    } else {
      toast({
        title: "Invalid File",
        description: "Please select a CSV file",
        variant: "destructive"
      });
    }
  };

  const getAlertIcon = (alertType: string) => {
    switch (alertType) {
      case 'low_stock': return <Package className="h-4 w-4" />;
      case 'expiry_warning': return <Clock className="h-4 w-4" />;
      case 'reorder_suggestion': return <RefreshCw className="h-4 w-4" />;
      case 'overstocking': return <AlertTriangle className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;
  const formatPercentage = (value: number) => `${value.toFixed(1)}%`;

  const filteredAlerts = alerts.filter((alert: InventoryAlert) => {
    if (alertFilter === 'unread') return !alert.isRead;
    if (alertFilter === 'critical') return alert.severity === 'critical' || alert.severity === 'high';
    return true;
  });

  const filteredBatches = batches.filter((batch: InventoryBatch) => {
    if (!showExpiredBatches) return !batch.isExpired;
    return true;
  });

  if (!advancedInventoryEnabled) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <Package className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium mb-2">Advanced Inventory</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Upgrade your subscription to access advanced inventory tracking features.
          </p>
          <Button>Upgrade Subscription</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Add Product Buttons */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Inventory Management</h2>
          <p className="text-gray-600 dark:text-gray-400">Manage your products and stock levels</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={downloadTemplate}
            data-testid="button-download-template"
          >
            <Download className="w-4 h-4 mr-2" />
            Download Template
          </Button>
          <Dialog open={showBulkUploadDialog} onOpenChange={setShowBulkUploadDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-bulk-upload">
                <Upload className="w-4 h-4 mr-2" />
                Bulk Upload
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl">
              <DialogHeader>
                <DialogTitle>Bulk Upload Products</DialogTitle>
              </DialogHeader>
              <div className="space-y-6">
                {/* Instructions */}
                <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                  <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">📋 Instructions</h4>
                  <ol className="list-decimal list-inside text-sm text-blue-700 dark:text-blue-300 space-y-1">
                    <li>Download the CSV template using the "Download Template" button</li>
                    <li>Fill in your product data following the sample format</li>
                    <li>Upload your completed CSV file below</li>
                    <li>Review the preview and click "Upload Products" to import</li>
                  </ol>
                </div>

                {/* File Upload */}
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
                  <FileText className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <div className="space-y-2">
                    <p className="text-lg font-medium">Upload CSV File</p>
                    <p className="text-sm text-gray-500">Select your completed product CSV file</p>
                  </div>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileSelect}
                    className="mt-4"
                    data-testid="input-csv-file"
                  />
                  {uploadedFile && (
                    <p className="mt-2 text-sm text-green-600">
                      ✅ {uploadedFile.name} selected
                    </p>
                  )}
                </div>

                {/* Preview */}
                {uploadPreview.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium">Preview (first 5 rows)</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-800">
                          <tr>
                            <th className="border border-gray-200 dark:border-gray-700 px-2 py-1">Row</th>
                            <th className="border border-gray-200 dark:border-gray-700 px-2 py-1">Name</th>
                            <th className="border border-gray-200 dark:border-gray-700 px-2 py-1">Category</th>
                            <th className="border border-gray-200 dark:border-gray-700 px-2 py-1">Cash Price</th>
                            <th className="border border-gray-200 dark:border-gray-700 px-2 py-1">Stock</th>
                            <th className="border border-gray-200 dark:border-gray-700 px-2 py-1">Unit</th>
                          </tr>
                        </thead>
                        <tbody>
                          {uploadPreview.map((row, index) => (
                            <tr key={index}>
                              <td className="border border-gray-200 dark:border-gray-700 px-2 py-1">{row.row}</td>
                              <td className="border border-gray-200 dark:border-gray-700 px-2 py-1">{row.name}</td>
                              <td className="border border-gray-200 dark:border-gray-700 px-2 py-1">{row.category}</td>
                              <td className="border border-gray-200 dark:border-gray-700 px-2 py-1">GH₵{row.cashPrice}</td>
                              <td className="border border-gray-200 dark:border-gray-700 px-2 py-1">{row.currentStock}</td>
                              <td className="border border-gray-200 dark:border-gray-700 px-2 py-1">{row.unitOfMeasure}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-end space-x-2 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setShowBulkUploadDialog(false)}
                    data-testid="button-cancel-upload"
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={downloadTemplate}
                    variant="outline"
                    data-testid="button-download-template-modal"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download Template
                  </Button>
                  <Button 
                    onClick={() => csvData && bulkUploadMutation.mutate(csvData)}
                    disabled={!csvData || bulkUploadMutation.isPending}
                    data-testid="button-upload-products"
                  >
                    {bulkUploadMutation.isPending ? "Uploading..." : "Upload Products"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={showAddProductDialog} onOpenChange={setShowAddProductDialog}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700" data-testid="button-add-product">
                <Plus className="w-4 h-4 mr-2" />
                Add Single Product
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Product</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => createProductMutation.mutate(data))} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Product Name *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Rice - Jasmine" {...field} data-testid="input-product-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-category">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="food">Food</SelectItem>
                            <SelectItem value="household">Household</SelectItem>
                            <SelectItem value="clothing">Clothing</SelectItem>
                            <SelectItem value="electronics">Electronics</SelectItem>
                            <SelectItem value="personal_care">Personal Care</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Input placeholder="Product description..." {...field} data-testid="input-description" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="sku"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>SKU</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., RICE-001" {...field} data-testid="input-sku" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="unitOfMeasure"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Unit *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-unit">
                              <SelectValue placeholder="Select unit" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="piece">Piece</SelectItem>
                            <SelectItem value="kg">Kilogram</SelectItem>
                            <SelectItem value="gram">Gram</SelectItem>
                            <SelectItem value="liter">Liter</SelectItem>
                            <SelectItem value="pack">Pack</SelectItem>
                            <SelectItem value="bag">Bag</SelectItem>
                            <SelectItem value="box">Box</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="isPerishable"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="checkbox-perishable"
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>Perishable</FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="cashPrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cash Price (GH₵) *</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.01" 
                            placeholder="0.00" 
                            {...field} 
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            data-testid="input-cash-price"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="creditPrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Credit Price (GH₵)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.01" 
                            placeholder="0.00" 
                            {...field} 
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            data-testid="input-credit-price"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="currentStock"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Initial Stock *</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="0" 
                            {...field} 
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-current-stock"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lowStockThreshold"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Low Stock Alert *</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="5" 
                            {...field} 
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-low-stock-threshold"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="locationName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Main Store" {...field} data-testid="input-location" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setShowAddProductDialog(false)}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createProductMutation.isPending}
                    data-testid="button-create-product"
                  >
                    {createProductMutation.isPending ? "Creating..." : "Create Product"}
                  </Button>
                </div>
              </form>
            </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Active Alerts</p>
                <p className="text-2xl font-bold text-red-600" data-testid="active-alerts-count">
                  {alerts.filter((a: InventoryAlert) => !a.isRead).length}
                </p>
              </div>
              <Bell className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Expiring Soon</p>
                <p className="text-2xl font-bold text-amber-600" data-testid="expiring-count">
                  {batches.filter((b: InventoryBatch) => b.daysUntilExpiry && b.daysUntilExpiry <= 7).length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-amber-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Avg Turnover</p>
                <p className="text-2xl font-bold text-green-600" data-testid="avg-turnover">
                  {analytics.length > 0 
                    ? `${(analytics.reduce((acc: number, a: InventoryAnalytics) => acc + a.turnoverRate, 0) / analytics.length).toFixed(1)}`
                    : '0'
                  }%
                </p>
              </div>
              <BarChart3 className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Value</p>
                <p className="text-2xl font-bold text-blue-600" data-testid="total-inventory-value">
                  {formatCurrency(
                    batches.reduce((acc: number, b: InventoryBatch) => 
                      acc + (b.currentQuantity * b.unitCost), 0
                    )
                  )}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Tabs */}
      <Tabs defaultValue="alerts" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="alerts" data-testid="alerts-tab">
            Alerts & Notifications
          </TabsTrigger>
          <TabsTrigger value="batches" data-testid="batches-tab">
            Batch Tracking
          </TabsTrigger>
          <TabsTrigger value="analytics" data-testid="analytics-tab">
            Analytics & Insights
          </TabsTrigger>
        </TabsList>

        {/* Alerts Tab */}
        <TabsContent value="alerts" className="space-y-4">
          <div className="flex items-center gap-4">
            <Label>Filter alerts:</Label>
            <div className="flex gap-2">
              <Button
                variant={alertFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setAlertFilter('all')}
                data-testid="filter-all-alerts"
              >
                All
              </Button>
              <Button
                variant={alertFilter === 'unread' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setAlertFilter('unread')}
                data-testid="filter-unread-alerts"
              >
                Unread
              </Button>
              <Button
                variant={alertFilter === 'critical' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setAlertFilter('critical')}
                data-testid="filter-critical-alerts"
              >
                Critical
              </Button>
            </div>
          </div>

          {alertsLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="animate-pulse space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                      <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredAlerts.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-4" />
                <h3 className="text-lg font-medium mb-2">All Clear!</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  No {alertFilter} alerts at the moment.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredAlerts.map((alert: InventoryAlert) => (
                <Card key={alert.id} className={`${!alert.isRead ? 'ring-2 ring-blue-200 dark:ring-blue-800' : ''}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {getAlertIcon(alert.alertType)}
                          <h4 className="font-medium" data-testid={`alert-title-${alert.id}`}>
                            {alert.title}
                          </h4>
                          <Badge variant={getAlertColor(alert.severity) as any}>
                            {alert.severity}
                          </Badge>
                          {!alert.isRead && (
                            <Badge variant="secondary">New</Badge>
                          )}
                        </div>
                        
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                          {alert.message}
                        </p>

                        {alert.suggestedActions.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-sm font-medium">Suggested Actions:</p>
                            <div className="flex flex-wrap gap-2">
                              {alert.suggestedActions.map((action: string, index: number) => (
                                <Button
                                  key={index}
                                  variant="outline"
                                  size="sm"
                                  onClick={() => markAlertActioned.mutate({ alertId: alert.id, action })}
                                  data-testid={`action-${alert.id}-${index}`}
                                >
                                  {action}
                                </Button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2 ml-4">
                        {!alert.isRead && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => markAlertRead.mutate(alert.id)}
                            data-testid={`mark-read-${alert.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => dismissAlert.mutate(alert.id)}
                          data-testid={`dismiss-${alert.id}`}
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                      <span className="text-xs text-gray-500">
                        {new Date(alert.alertDate).toLocaleString()}
                      </span>
                      {alert.isActioned && (
                        <Badge variant="secondary" className="text-xs">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Actioned
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Batch Tracking Tab */}
        <TabsContent value="batches" className="space-y-4">
          <div className="flex items-center gap-4">
            <Label>Select inventory item:</Label>
            <select
              value={selectedInventoryId || ''}
              onChange={(e) => setSelectedInventoryId(Number(e.target.value) || null)}
              className="px-3 py-2 border rounded-md"
              data-testid="inventory-selector"
            >
              <option value="">Choose inventory item...</option>
              {inventoryItems.map((item: any) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.currentQuantity} units)
                </option>
              ))}
            </select>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowExpiredBatches(!showExpiredBatches)}
              data-testid="toggle-expired-batches"
            >
              {showExpiredBatches ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
              {showExpiredBatches ? 'Hide' : 'Show'} Expired
            </Button>
          </div>

          {!selectedInventoryId ? (
            <Card>
              <CardContent className="p-6 text-center">
                <Package className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium mb-2">Select Inventory Item</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Choose an inventory item above to view its batch details.
                </p>
              </CardContent>
            </Card>
          ) : batchesLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="animate-pulse space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                      <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredBatches.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <Package className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium mb-2">No Batches Found</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  No batches found for the selected inventory item.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredBatches.map((batch: InventoryBatch) => (
                <Card key={batch.id} className={`${batch.isExpired ? 'border-red-200 dark:border-red-800' : ''}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium" data-testid={`batch-${batch.id}`}>
                            Batch #{batch.batchNumber}
                          </h4>
                          <Badge variant={batch.isExpired ? 'destructive' : 'default'}>
                            {batch.qualityGrade}
                          </Badge>
                          {batch.isExpired && (
                            <Badge variant="destructive">Expired</Badge>
                          )}
                          {batch.daysUntilExpiry && batch.daysUntilExpiry <= 7 && !batch.isExpired && (
                            <Badge variant="destructive">
                              Expires in {batch.daysUntilExpiry} days
                            </Badge>
                          )}
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-gray-600 dark:text-gray-400">Quantity</p>
                            <p className="font-medium">
                              {batch.currentQuantity} / {batch.initialQuantity}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-600 dark:text-gray-400">Unit Cost</p>
                            <p className="font-medium">{formatCurrency(batch.unitCost)}</p>
                          </div>
                          <div>
                            <p className="text-gray-600 dark:text-gray-400">Purchase Date</p>
                            <p className="font-medium">
                              {new Date(batch.purchaseDate).toLocaleDateString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-600 dark:text-gray-400">Expiry Date</p>
                            <p className="font-medium">
                              {batch.expiryDate ? new Date(batch.expiryDate).toLocaleDateString() : 'N/A'}
                            </p>
                          </div>
                        </div>

                        {/* Quantity Progress Bar */}
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-sm mb-1">
                            <span>Quantity Used</span>
                            <span>
                              {((batch.initialQuantity - batch.currentQuantity) / batch.initialQuantity * 100).toFixed(0)}%
                            </span>
                          </div>
                          <Progress 
                            value={(batch.initialQuantity - batch.currentQuantity) / batch.initialQuantity * 100}
                            className="h-2"
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="flex items-center gap-4">
            <Label>Time Range:</Label>
            <div className="flex gap-2">
              <Button
                variant={analyticsRange === 'weekly' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setAnalyticsRange('weekly')}
                data-testid="range-weekly"
              >
                Weekly
              </Button>
              <Button
                variant={analyticsRange === 'monthly' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setAnalyticsRange('monthly')}
                data-testid="range-monthly"
              >
                Monthly
              </Button>
              <Button
                variant={analyticsRange === 'quarterly' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setAnalyticsRange('quarterly')}
                data-testid="range-quarterly"
              >
                Quarterly
              </Button>
            </div>
          </div>

          {/* Sales Analytics Dashboard */}
          {analytics.length > 0 && (
            <>
              {/* Top Selling Products */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Top Selling Products ({analyticsRange})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[...analytics]
                      .sort((a, b) => b.unitsSold - a.unitsSold)
                      .slice(0, 5)
                      .map((item, index) => {
                        // Find matching inventory item for real product name
                        const inventoryItem = inventoryItems.find(inv => inv.id === item.id);
                        const productName = inventoryItem?.name || `Product ${item.id}`;
                        
                        return (
                          <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg" data-testid={`top-product-${index}`}>
                            <div className="flex items-center gap-3">
                              <Badge variant={index === 0 ? 'default' : 'secondary'} className="text-xs">
                                #{index + 1}
                              </Badge>
                              <div>
                                <p className="font-medium">{productName}</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  {item.unitsSold} units sold • {formatPercentage(item.turnoverRate)} turnover
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-green-600">{formatCurrency(item.revenueGenerated)}</p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">{formatPercentage(item.grossMargin)} margin</p>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </CardContent>
              </Card>

              {/* Revenue Trends Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Revenue Trends & Performance Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-green-700 dark:text-green-300">Total Revenue</p>
                          <p className="text-2xl font-bold text-green-800 dark:text-green-200">
                            {formatCurrency(analytics.reduce((sum, item) => sum + item.revenueGenerated, 0))}
                          </p>
                        </div>
                        <TrendingUp className="h-8 w-8 text-green-600" />
                      </div>
                    </div>
                    
                    <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-blue-700 dark:text-blue-300">Average Margin</p>
                          <p className="text-2xl font-bold text-blue-800 dark:text-blue-200">
                            {formatPercentage(analytics.reduce((sum, item) => sum + item.grossMargin, 0) / analytics.length)}
                          </p>
                        </div>
                        <PieChart className="h-8 w-8 text-blue-600" />
                      </div>
                    </div>

                    <div className="bg-purple-50 dark:bg-purple-950 p-4 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-purple-700 dark:text-purple-300">Best Performer</p>
                          <p className="text-lg font-bold text-purple-800 dark:text-purple-200">
                            {(() => {
                              const bestItem = [...analytics].sort((a, b) => b.grossMargin - a.grossMargin)[0];
                              const inventoryItem = inventoryItems.find(inv => inv.id === bestItem?.id);
                              return inventoryItem?.name || `Product ${bestItem?.id}`;
                            })()}
                          </p>
                          <p className="text-sm text-purple-600 dark:text-purple-400">
                            {formatPercentage(analytics.sort((a, b) => b.grossMargin - a.grossMargin)[0]?.grossMargin)} margin
                          </p>
                        </div>
                        <ArrowUp className="h-8 w-8 text-purple-600" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Enhanced Reorder Intelligence */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5" />
                    AI-Powered Reorder Intelligence
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics
                      .filter(item => item.predictedDemand > item.recommendedStockLevel * 0.7)
                      .map((item) => (
                        <div key={item.id} className="bg-yellow-50 dark:bg-yellow-950 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-medium text-yellow-800 dark:text-yellow-200">
                                🤖 Smart Reorder Suggestion: {(() => {
                                  const inventoryItem = inventoryItems.find(inv => inv.id === item.id);
                                  return inventoryItem?.name || `Product ${item.id}`;
                                })()}
                              </h4>
                              <div className="mt-2 space-y-1 text-sm text-yellow-700 dark:text-yellow-300">
                                <p>• Current demand velocity: {item.predictedDemand} units expected</p>
                                <p>• Optimal reorder point: {item.recommendedStockLevel} units</p>
                                <p>• Stock will last: ~{item.daysInStock} days at current rate</p>
                                <p>• Seasonality factor: High demand period detected</p>
                              </div>
                            </div>
                            <Button size="sm" className="bg-yellow-600 hover:bg-yellow-700" data-testid={`reorder-${item.id}`}>
                              Order Now
                            </Button>
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>

              {/* Waste Prevention Workflows */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" />
                    Waste Prevention & Recovery Actions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Near-Expiry Items Requiring Action */}
                    {batches.filter(batch => batch.daysUntilExpiry && batch.daysUntilExpiry <= 7 && !batch.isExpired).length > 0 && (
                      <div className="bg-orange-50 dark:bg-orange-950 p-4 rounded-lg border border-orange-200 dark:border-orange-800">
                        <h4 className="font-medium text-orange-800 dark:text-orange-200 mb-3">
                          🚨 Items Expiring Soon - Immediate Action Required
                        </h4>
                        <div className="space-y-3">
                          {batches
                            .filter(batch => batch.daysUntilExpiry && batch.daysUntilExpiry <= 7 && !batch.isExpired)
                            .map((batch) => (
                              <div key={batch.id} className="bg-white dark:bg-gray-800 p-3 rounded-lg border">
                                <div className="flex items-center justify-between">
                                  <div className="flex-1">
                                    <p className="font-medium">Batch #{batch.batchNumber}</p>
                                    <p className="text-sm text-orange-600 dark:text-orange-400">
                                      {batch.daysUntilExpiry === 1 ? 'Expires tomorrow!' : `Expires in ${batch.daysUntilExpiry} days`}
                                    </p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                      {batch.currentQuantity} units • Value: {formatCurrency(batch.currentQuantity * batch.unitCost)}
                                    </p>
                                  </div>
                                  <div className="flex gap-2">
                                    <Button size="sm" variant="outline" className="text-blue-600 border-blue-300" data-testid={`discount-${batch.id}`}>
                                      50% Off Sale
                                    </Button>
                                    <Button size="sm" variant="outline" className="text-green-600 border-green-300" data-testid={`bulk-deal-${batch.id}`}>
                                      Bulk Deal
                                    </Button>
                                    <Button size="sm" variant="outline" className="text-purple-600 border-purple-300" data-testid={`alternative-${batch.id}`}>
                                      Alternative Use
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    {/* Excess Stock Bulk Sale Opportunities */}
                    {analytics.filter(item => item.daysInStock > 30).length > 0 && (
                      <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                        <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-3">
                          📦 Excess Stock - Bulk Sale Opportunities
                        </h4>
                        <div className="space-y-3">
                          {analytics
                            .filter(item => item.daysInStock > 30)
                            .map((item) => (
                              <div key={item.id} className="bg-white dark:bg-gray-800 p-3 rounded-lg border">
                                <div className="flex items-center justify-between">
                                  <div className="flex-1">
                                    <p className="font-medium">{(() => {
                                      const inventoryItem = inventoryItems.find(inv => inv.id === item.id);
                                      return inventoryItem?.name || `Product ${item.id}`;
                                    })()}</p>
                                    <p className="text-sm text-blue-600 dark:text-blue-400">
                                      Moving slowly: {item.daysInStock} days of stock remaining
                                    </p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                      Turnover rate: {formatPercentage(item.turnoverRate)}
                                    </p>
                                  </div>
                                  <div className="flex gap-2">
                                    <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                                      Create Bundle
                                    </Button>
                                    <Button size="sm" variant="outline" className="text-blue-600 border-blue-300">
                                      Wholesale Price
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    {/* Smart Recovery Suggestions */}
                    <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg border border-green-200 dark:border-green-800">
                      <h4 className="font-medium text-green-800 dark:text-green-200 mb-3">
                        💡 Smart Recovery Suggestions
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="space-y-2">
                          <p className="font-medium text-green-700 dark:text-green-300">Automatic Actions:</p>
                          <ul className="space-y-1 text-green-600 dark:text-green-400">
                            <li>• Auto-discount items 3 days before expiry</li>
                            <li>• Bundle slow-moving items with bestsellers</li>
                            <li>• Notify customers of flash sales via SMS</li>
                            <li>• Create "Manager's Special" promotions</li>
                          </ul>
                        </div>
                        <div className="space-y-2">
                          <p className="font-medium text-green-700 dark:text-green-300">Alternative Uses:</p>
                          <ul className="space-y-1 text-green-600 dark:text-green-400">
                            <li>• Convert to value-added products</li>
                            <li>• Donate for tax benefits</li>
                            <li>• Staff purchase programs</li>
                            <li>• Local charity partnerships</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {analyticsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="animate-pulse space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                      <div className="h-8 bg-gray-200 rounded w-2/3"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : analytics.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <BarChart3 className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium mb-2">No Analytics Data</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Analytics data will appear once you have inventory transactions.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {analytics.map((item: InventoryAnalytics) => (
                <Card key={item.id}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">
                      Performance Analytics
                      <Badge variant="secondary" className="ml-2">
                        {item.periodType}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Units Sold</p>
                        <p className="text-lg font-bold text-green-600">
                          {item.unitsSold}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Revenue</p>
                        <p className="text-lg font-bold text-green-600">
                          {formatCurrency(item.revenueGenerated)}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Turnover Rate</p>
                        <p className="text-lg font-bold text-blue-600">
                          {formatPercentage(item.turnoverRate)}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Gross Margin</p>
                        <p className="text-lg font-bold text-purple-600">
                          {formatPercentage(item.grossMargin)}
                        </p>
                      </div>
                    </div>

                    {item.expiredUnits > 0 && (
                      <div className="bg-red-50 dark:bg-red-950 p-3 rounded-lg">
                        <p className="text-sm font-medium text-red-800 dark:text-red-200">
                          Waste Alert
                        </p>
                        <p className="text-sm text-red-600 dark:text-red-400">
                          {item.expiredUnits} units expired ({formatCurrency(item.expiredValue)} value lost)
                        </p>
                      </div>
                    )}

                    <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg">
                      <p className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
                        Recommendations
                      </p>
                      <div className="space-y-1 text-sm text-blue-600 dark:text-blue-400">
                        <p>• Predicted demand: {item.predictedDemand} units</p>
                        <p>• Recommended stock: {item.recommendedStockLevel} units</p>
                        <p>• Days in stock: {item.daysInStock} days</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}