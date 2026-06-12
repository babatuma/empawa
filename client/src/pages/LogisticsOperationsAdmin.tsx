import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import {
  Truck, Package, Warehouse as WarehouseIcon, Users, BarChart3, MapPin, Clock, AlertTriangle,
  Route, ShoppingCart, TrendingUp, Globe, Zap, Shield, Calendar, Target,
  CheckCircle2, XCircle, Loader2, RefreshCw, Bell, Settings, Filter,
  Download, Upload, Edit, Trash2, Plus, Eye, ChevronRight, ChevronDown,
  ArrowRight, ArrowUp, ArrowDown, Activity, DollarSign, Star, Phone,
  Mail, Building, Car, Fuel, Wrench, Navigation, Flag, Award, Percent
} from 'lucide-react';
import { z } from 'zod';
import type { 
  Warehouse, Vehicle, Supplier, StockItem, Shipment, DeliveryRoute,
  CrossBorderLogistics, GhanaDeliveryZone 
} from '@shared/schema';

// Ghana Regions for logistics operations
const GHANA_REGIONS = [
  'Greater Accra', 'Ashanti', 'Western', 'Central', 'Eastern', 'Volta',
  'Northern', 'Upper East', 'Upper West', 'Brong Ahafo', 'Western North',
  'Ahafo', 'Bono', 'Bono East', 'Oti', 'Savannah', 'North East'
];

const DELIVERY_STATUSES = [
  'pending', 'confirmed', 'picked_up', 'in_transit', 'out_for_delivery',
  'delivered', 'failed', 'returned', 'cancelled'
];

const VEHICLE_TYPES = [
  'motorcycle', 'van', 'truck', 'pickup', 'bicycle'
];

// Validation schemas
const warehouseSchema = z.object({
  name: z.string().min(2, 'Warehouse name must be at least 2 characters'),
  address: z.string().min(10, 'Address must be at least 10 characters'),
  region: z.string().min(1, 'Region is required'),
  capacity: z.number().min(1, 'Capacity must be greater than 0'),
  managerId: z.number().optional(),
  gpsCoordinates: z.string().optional(),
});

const vehicleSchema = z.object({
  plateNumber: z.string().min(3, 'Plate number is required'),
  type: z.string().min(1, 'Vehicle type is required'),
  capacity: z.number().min(1, 'Capacity must be greater than 0'),
  currentLocation: z.string().min(2, 'Current location is required'),
  driverId: z.number().optional(),
});

const supplierSchema = z.object({
  name: z.string().min(2, 'Supplier name must be at least 2 characters'),
  contactPerson: z.string().min(2, 'Contact person is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
  address: z.string().min(10, 'Address is required'),
  region: z.string().min(1, 'Region is required'),
});

const stockItemSchema = z.object({
  name: z.string().min(2, 'Item name is required'),
  sku: z.string().min(3, 'SKU is required'),
  category: z.string().min(2, 'Category is required'),
  unitPrice: z.number().min(0, 'Unit price must be non-negative'),
  reorderPoint: z.number().min(0, 'Reorder point must be non-negative'),
  description: z.string().optional(),
});

// Main component
export default function LogisticsOperationsAdmin() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [dateRange, setDateRange] = useState('7d');
  const { toast } = useToast();

  // Overview dashboard data
  const { data: performanceOverview, isLoading: overviewLoading } = useQuery({
    queryKey: ['/api/admin/logistics/analytics/performance-overview', { dateRange }],
    enabled: activeTab === 'overview'
  });

  const { data: activeShipments, isLoading: shipmentsLoading } = useQuery<Shipment[]>({
    queryKey: ['/api/admin/logistics/monitoring/active-shipments'],
    enabled: activeTab === 'overview'
  });

  const { data: logisticsAlerts } = useQuery({
    queryKey: ['/api/admin/logistics/monitoring/alerts'],
    enabled: activeTab === 'overview'
  });

  // Warehouses data
  const { data: warehouses, isLoading: warehousesLoading } = useQuery<Warehouse[]>({
    queryKey: ['/api/admin/logistics/warehouses'],
    enabled: activeTab === 'warehouses'
  });

  const { data: warehousesByRegion } = useQuery({
    queryKey: ['/api/admin/logistics/warehouses/region', selectedRegion],
    enabled: activeTab === 'warehouses' && selectedRegion !== 'all'
  });

  // Inventory data
  const { data: stockItems, isLoading: inventoryLoading } = useQuery<StockItem[]>({
    queryKey: ['/api/admin/logistics/stock-items'],
    enabled: activeTab === 'inventory'
  });

  const { data: lowStockItems } = useQuery<StockItem[]>({
    queryKey: ['/api/admin/logistics/stock-items/low-stock'],
    enabled: activeTab === 'inventory'
  });

  const { data: inventoryAnalytics } = useQuery({
    queryKey: ['/api/admin/logistics/analytics/inventory'],
    enabled: activeTab === 'inventory'
  });

  // Suppliers data
  const { data: suppliers, isLoading: suppliersLoading } = useQuery<Supplier[]>({
    queryKey: ['/api/admin/logistics/suppliers'],
    enabled: activeTab === 'suppliers'
  });

  const { data: purchaseOrders } = useQuery({
    queryKey: ['/api/admin/logistics/purchase-orders'],
    enabled: activeTab === 'suppliers'
  });

  // Fleet data
  const { data: vehicles, isLoading: vehiclesLoading } = useQuery<Vehicle[]>({
    queryKey: ['/api/admin/logistics/vehicles'],
    enabled: activeTab === 'fleet'
  });

  const { data: availableVehicles } = useQuery({
    queryKey: ['/api/admin/logistics/vehicles/available'],
    enabled: activeTab === 'fleet'
  });

  const { data: deliveryRoutes } = useQuery({
    queryKey: ['/api/admin/logistics/delivery-routes'],
    enabled: activeTab === 'fleet'
  });

  // Shipments data
  const { data: allShipments, isLoading: allShipmentsLoading } = useQuery({
    queryKey: ['/api/admin/logistics/shipments'],
    enabled: activeTab === 'shipments'
  });

  const { data: deliveryAnalytics } = useQuery({
    queryKey: ['/api/admin/logistics/analytics/delivery', { dateRange }],
    enabled: activeTab === 'shipments'
  });

  // Ghana logistics data
  const { data: ghanaDeliveryZones } = useQuery({
    queryKey: ['/api/admin/logistics/ghana/delivery-zones'],
    enabled: activeTab === 'ghana-logistics'
  });

  const { data: trotroStations } = useQuery({
    queryKey: ['/api/admin/logistics/partnerships/trotro-stations'],
    enabled: activeTab === 'ghana-logistics'
  });

  // Forms
  const warehouseForm = useForm({
    resolver: zodResolver(warehouseSchema),
    defaultValues: { name: '', address: '', region: '', capacity: 0 }
  });

  const vehicleForm = useForm({
    resolver: zodResolver(vehicleSchema),
    defaultValues: { plateNumber: '', type: '', capacity: 0, currentLocation: '' }
  });

  const supplierForm = useForm({
    resolver: zodResolver(supplierSchema),
    defaultValues: { name: '', contactPerson: '', email: '', phone: '', address: '', region: '' }
  });

  const stockItemForm = useForm({
    resolver: zodResolver(stockItemSchema),
    defaultValues: { name: '', sku: '', category: '', unitPrice: 0, reorderPoint: 0 }
  });

  // Mutations
  const createWarehouseMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/admin/logistics/warehouses', { method: 'POST', body: data }),
    onSuccess: () => {
      toast({ title: 'Success', description: 'Warehouse created successfully' });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/logistics/warehouses'] });
      warehouseForm.reset();
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to create warehouse', variant: 'destructive' });
    }
  });

  const createVehicleMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/admin/logistics/vehicles', { method: 'POST', body: data }),
    onSuccess: () => {
      toast({ title: 'Success', description: 'Vehicle added successfully' });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/logistics/vehicles'] });
      vehicleForm.reset();
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to add vehicle', variant: 'destructive' });
    }
  });

  const createSupplierMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/admin/logistics/suppliers', { method: 'POST', body: data }),
    onSuccess: () => {
      toast({ title: 'Success', description: 'Supplier created successfully' });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/logistics/suppliers'] });
      supplierForm.reset();
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to create supplier', variant: 'destructive' });
    }
  });

  const createStockItemMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/admin/logistics/stock-items', { method: 'POST', body: data }),
    onSuccess: () => {
      toast({ title: 'Success', description: 'Stock item created successfully' });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/logistics/stock-items'] });
      stockItemForm.reset();
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to create stock item', variant: 'destructive' });
    }
  });

  const updateShipmentStatusMutation = useMutation({
    mutationFn: ({ id, status, location, gps }: { id: number; status: string; location?: string; gps?: string }) =>
      apiRequest(`/api/admin/logistics/shipments/${id}/status`, { method: 'PUT', body: { status, location, gps } }),
    onSuccess: () => {
      toast({ title: 'Success', description: 'Shipment status updated successfully' });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/logistics/shipments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/logistics/monitoring/active-shipments'] });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to update shipment status', variant: 'destructive' });
    }
  });

  // Helper functions
  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      confirmed: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      in_transit: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
      delivered: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      failed: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      cancelled: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
    };
    return colors[status as keyof typeof colors] || colors.pending;
  };

  const getUrgencyColor = (urgency: string) => {
    const colors = {
      low: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      high: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
      critical: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
    };
    return colors[urgency as keyof typeof colors] || colors.medium;
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6" data-testid="logistics-operations-admin">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight" data-testid="header-title">
          🚚 Logistics & Operations Admin
        </h2>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" data-testid="button-refresh">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh All
          </Button>
          <Button variant="outline" size="sm" data-testid="button-export">
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </Button>
          <Button variant="outline" size="sm" data-testid="button-settings">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4" data-testid="logistics-tabs">
        <TabsList className="grid w-full grid-cols-7" data-testid="tabs-list">
          <TabsTrigger value="overview" data-testid="tab-overview">📊 Overview</TabsTrigger>
          <TabsTrigger value="warehouses" data-testid="tab-warehouses">🏭 Warehouses</TabsTrigger>
          <TabsTrigger value="inventory" data-testid="tab-inventory">📦 Inventory</TabsTrigger>
          <TabsTrigger value="suppliers" data-testid="tab-suppliers">🤝 Suppliers</TabsTrigger>
          <TabsTrigger value="fleet" data-testid="tab-fleet">🚛 Fleet</TabsTrigger>
          <TabsTrigger value="shipments" data-testid="tab-shipments">📋 Shipments</TabsTrigger>
          <TabsTrigger value="ghana-logistics" data-testid="tab-ghana-logistics">🇬🇭 Ghana</TabsTrigger>
        </TabsList>

        {/* OVERVIEW DASHBOARD */}
        <TabsContent value="overview" className="space-y-4" data-testid="overview-content">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card data-testid="card-active-shipments">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Shipments</CardTitle>
                <Truck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-active-shipments-count">
                  {shipmentsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : (activeShipments || []).length}
                </div>
                <p className="text-xs text-muted-foreground">
                  {(activeShipments || []).filter((s) => s.status === 'in_transit').length} in transit
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-warehouses">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Warehouses</CardTitle>
                <WarehouseIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-warehouses-count">
                  {warehousesLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : (warehouses || []).length}
                </div>
                <p className="text-xs text-muted-foreground">
                  Across {GHANA_REGIONS.length} regions
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-vehicles">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Fleet Vehicles</CardTitle>
                <Car className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-vehicles-count">
                  {vehiclesLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : (vehicles || []).length}
                </div>
                <p className="text-xs text-muted-foreground">
                  {(availableVehicles as any[] || []).length} available
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-alerts">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-alerts-count">
                  {(logisticsAlerts || []).length}
                </div>
                <p className="text-xs text-muted-foreground">
                  {(logisticsAlerts || []).filter((a) => a.urgency === 'high' || a.urgency === 'critical').length} high priority
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Performance Overview */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="col-span-2" data-testid="card-performance-overview">
              <CardHeader>
                <CardTitle>📈 Performance Overview</CardTitle>
                <CardDescription>Key logistics metrics for the last {dateRange}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {overviewLoading ? (
                  <div className="flex items-center justify-center p-8">
                    <Loader2 className="h-8 w-8 animate-spin" />
                  </div>
                ) : performanceOverview ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2" data-testid="delivery-rate">
                        <Label className="text-sm font-medium">On-Time Delivery Rate</Label>
                        <div className="flex items-center space-x-2">
                          <Progress value={(performanceOverview as any)?.deliveryRate || 85} className="flex-1" />
                          <span className="text-sm font-medium">{(performanceOverview as any)?.deliveryRate || 85}%</span>
                        </div>
                      </div>
                      <div className="space-y-2" data-testid="fill-rate">
                        <Label className="text-sm font-medium">Order Fill Rate</Label>
                        <div className="flex items-center space-x-2">
                          <Progress value={(performanceOverview as any)?.fillRate || 92} className="flex-1" />
                          <span className="text-sm font-medium">{(performanceOverview as any)?.fillRate || 92}%</span>
                        </div>
                      </div>
                    </div>
                    <Separator />
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div data-testid="avg-delivery-time">
                        <div className="text-2xl font-bold text-blue-600">
                          {(performanceOverview as any)?.avgDeliveryTime || '2.3'}d
                        </div>
                        <div className="text-sm text-muted-foreground">Avg Delivery Time</div>
                      </div>
                      <div data-testid="total-shipments">
                        <div className="text-2xl font-bold text-green-600">
                          {(performanceOverview as any)?.totalShipments || '1,247'}
                        </div>
                        <div className="text-sm text-muted-foreground">Total Shipments</div>
                      </div>
                      <div data-testid="cost-per-delivery">
                        <div className="text-2xl font-bold text-purple-600">
                          GH₵{(performanceOverview as any)?.costPerDelivery || '12.50'}
                        </div>
                        <div className="text-sm text-muted-foreground">Cost per Delivery</div>
                      </div>
                    </div>
                  </div>
                ) : null}
              </CardContent>
            </Card>

            <Card data-testid="card-alerts-list">
              <CardHeader>
                <CardTitle>🚨 Active Alerts</CardTitle>
                <CardDescription>Logistics alerts requiring attention</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px]">
                  {(logisticsAlerts || []).length ? (
                    <div className="space-y-2">
                      {(logisticsAlerts || []).map((alert, index: number) => (
                        <div key={index} className="flex items-center space-x-2 p-2 rounded border" data-testid={`alert-${index}`}>
                          <Badge variant="outline" className={getUrgencyColor(alert.urgency)}>
                            {alert.urgency}
                          </Badge>
                          <div className="flex-1 text-sm">
                            <div className="font-medium">{alert.title}</div>
                            <div className="text-muted-foreground">{alert.description}</div>
                          </div>
                          <Button variant="ghost" size="sm" data-testid={`button-view-alert-${index}`}>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-muted-foreground py-8" data-testid="no-alerts">
                      <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      No active alerts
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* Recent Active Shipments */}
          <Card data-testid="card-recent-shipments">
            <CardHeader>
              <CardTitle>🚛 Recent Active Shipments</CardTitle>
              <CardDescription>Real-time shipment tracking</CardDescription>
            </CardHeader>
            <CardContent>
              {shipmentsLoading ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tracking ID</TableHead>
                      <TableHead>Destination</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>ETA</TableHead>
                      <TableHead>Driver</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(activeShipments || []).slice(0, 5).map((shipment) => (
                      <TableRow key={shipment.id} data-testid={`shipment-row-${shipment.id}`}>
                        <TableCell className="font-medium" data-testid={`text-tracking-${shipment.id}`}>
                          {shipment.trackingNumber}
                        </TableCell>
                        <TableCell data-testid={`text-destination-${shipment.id}`}>
                          {shipment.deliveryAddress}
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(shipment.status)} data-testid={`badge-status-${shipment.id}`}>
                            {shipment.status.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell data-testid={`text-eta-${shipment.id}`}>
                          {shipment.estimatedDelivery ? new Date(shipment.estimatedDelivery).toLocaleDateString() : 'TBD'}
                        </TableCell>
                        <TableCell data-testid={`text-driver-${shipment.id}`}>
                          {shipment.driverName || 'Unassigned'}
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-1">
                            <Button variant="ghost" size="sm" data-testid={`button-view-${shipment.id}`}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" data-testid={`button-edit-${shipment.id}`}>
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* WAREHOUSES TAB */}
        <TabsContent value="warehouses" className="space-y-4" data-testid="warehouses-content">
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <h3 className="text-2xl font-semibold">🏭 Warehouse Management</h3>
              <p className="text-muted-foreground">Manage warehouses across Ghana regions</p>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button data-testid="button-add-warehouse">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Warehouse
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]" data-testid="dialog-add-warehouse">
                <DialogHeader>
                  <DialogTitle>Add New Warehouse</DialogTitle>
                  <DialogDescription>Create a new warehouse location</DialogDescription>
                </DialogHeader>
                <Form {...warehouseForm}>
                  <form onSubmit={warehouseForm.handleSubmit((data) => createWarehouseMutation.mutate(data))} className="space-y-4">
                    <FormField
                      control={warehouseForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Warehouse Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Main Distribution Center" {...field} data-testid="input-warehouse-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={warehouseForm.control}
                      name="region"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Region</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-warehouse-region">
                                <SelectValue placeholder="Select region" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {GHANA_REGIONS.map((region) => (
                                <SelectItem key={region} value={region} data-testid={`option-region-${region}`}>
                                  {region}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={warehouseForm.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Address</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Full warehouse address..."
                              {...field} 
                              data-testid="textarea-warehouse-address"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={warehouseForm.control}
                      name="capacity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Storage Capacity (cubic meters)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="1000" 
                              {...field} 
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              data-testid="input-warehouse-capacity"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button 
                      type="submit" 
                      disabled={createWarehouseMutation.isPending}
                      className="w-full"
                      data-testid="button-submit-warehouse"
                    >
                      {createWarehouseMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      Create Warehouse
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Warehouse filters */}
          <div className="flex space-x-4 items-center">
            <div className="flex items-center space-x-2">
              <Label>Region Filter:</Label>
              <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                <SelectTrigger className="w-[200px]" data-testid="select-region-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Regions</SelectItem>
                  {GHANA_REGIONS.map((region) => (
                    <SelectItem key={region} value={region} data-testid={`filter-region-${region}`}>
                      {region}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Warehouses grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {warehousesLoading ? (
              <div className="col-span-full flex items-center justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : (
              (warehouses || []).map((warehouse) => (
                <Card key={warehouse.id} data-testid={`warehouse-card-${warehouse.id}`}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span data-testid={`text-warehouse-name-${warehouse.id}`}>{warehouse.name}</span>
                      <Badge variant="outline" data-testid={`badge-region-${warehouse.id}`}>
                        {warehouse.region}
                      </Badge>
                    </CardTitle>
                    <CardDescription data-testid={`text-warehouse-address-${warehouse.id}`}>
                      {warehouse.address}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Capacity:</span>
                        <span className="text-sm font-medium" data-testid={`text-capacity-${warehouse.id}`}>
                          {warehouse.capacity} m³
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Utilization:</span>
                        <span className="text-sm font-medium" data-testid={`text-utilization-${warehouse.id}`}>
                          {warehouse.utilizationRate || 75}%
                        </span>
                      </div>
                      <Progress value={warehouse.utilizationRate || 75} className="mt-2" />
                      <div className="flex justify-between pt-2">
                        <Button variant="ghost" size="sm" data-testid={`button-view-warehouse-${warehouse.id}`}>
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                        <Button variant="ghost" size="sm" data-testid={`button-edit-warehouse-${warehouse.id}`}>
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* INVENTORY TAB */}
        <TabsContent value="inventory" className="space-y-4" data-testid="inventory-content">
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <h3 className="text-2xl font-semibold">📦 Inventory Management</h3>
              <p className="text-muted-foreground">Track stock levels and manage inventory</p>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button data-testid="button-add-stock-item">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Stock Item
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]" data-testid="dialog-add-stock-item">
                <DialogHeader>
                  <DialogTitle>Add New Stock Item</DialogTitle>
                  <DialogDescription>Add a new item to inventory management</DialogDescription>
                </DialogHeader>
                <Form {...stockItemForm}>
                  <form onSubmit={stockItemForm.handleSubmit((data) => createStockItemMutation.mutate(data))} className="space-y-4">
                    <FormField
                      control={stockItemForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Item Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Product name" {...field} data-testid="input-stock-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={stockItemForm.control}
                      name="sku"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>SKU</FormLabel>
                          <FormControl>
                            <Input placeholder="SKU-001" {...field} data-testid="input-stock-sku" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={stockItemForm.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <FormControl>
                            <Input placeholder="Electronics, Food, etc." {...field} data-testid="input-stock-category" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={stockItemForm.control}
                        name="unitPrice"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Unit Price (GH₵)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                step="0.01"
                                placeholder="0.00" 
                                {...field}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                                data-testid="input-stock-price"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={stockItemForm.control}
                        name="reorderPoint"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Reorder Point</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                placeholder="10" 
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                data-testid="input-stock-reorder"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <Button 
                      type="submit" 
                      disabled={createStockItemMutation.isPending}
                      className="w-full"
                      data-testid="button-submit-stock-item"
                    >
                      {createStockItemMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      Add Stock Item
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Inventory analytics */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card data-testid="card-total-items">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Items</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-total-items">
                  {inventoryLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : (stockItems || []).length}
                </div>
                <p className="text-xs text-muted-foreground">Active stock items</p>
              </CardContent>
            </Card>

            <Card data-testid="card-low-stock">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600" data-testid="text-low-stock-count">
                  {(lowStockItems || []).length}
                </div>
                <p className="text-xs text-muted-foreground">Require restocking</p>
              </CardContent>
            </Card>

            <Card data-testid="card-inventory-value">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Inventory Value</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600" data-testid="text-inventory-value">
                  GH₵{(inventoryAnalytics as any)?.totalValue?.toLocaleString() || '0'}
                </div>
                <p className="text-xs text-muted-foreground">Current stock value</p>
              </CardContent>
            </Card>

            <Card data-testid="card-turnover-rate">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Turnover Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600" data-testid="text-turnover-rate">
                  {(inventoryAnalytics as any)?.turnoverRate || '4.2'}x
                </div>
                <p className="text-xs text-muted-foreground">Annual turnover</p>
              </CardContent>
            </Card>
          </div>

          {/* Low stock alerts */}
          {(lowStockItems || []).length > 0 && (
            <Card data-testid="card-low-stock-alerts">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2 text-yellow-600" />
                  Low Stock Alerts
                </CardTitle>
                <CardDescription>Items that need immediate restocking</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {(lowStockItems || []).slice(0, 5).map((item, index: number) => (
                    <div key={item.id} className="flex items-center justify-between p-2 rounded border" data-testid={`low-stock-item-${index}`}>
                      <div>
                        <div className="font-medium" data-testid={`text-low-stock-name-${index}`}>{item.name}</div>
                        <div className="text-sm text-muted-foreground" data-testid={`text-low-stock-sku-${index}`}>SKU: {item.sku}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium text-yellow-600" data-testid={`text-low-stock-level-${index}`}>
                          {item.currentStock || 0} units
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Reorder at {item.reorderPoint}
                        </div>
                      </div>
                      <Button size="sm" data-testid={`button-reorder-${index}`}>
                        Reorder
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Stock items table */}
          <Card data-testid="card-stock-items-table">
            <CardHeader>
              <CardTitle>📦 Stock Items</CardTitle>
              <CardDescription>All inventory items and their current levels</CardDescription>
            </CardHeader>
            <CardContent>
              {inventoryLoading ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Current Stock</TableHead>
                      <TableHead>Reorder Point</TableHead>
                      <TableHead>Unit Price</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(stockItems || []).map((item) => (
                      <TableRow key={item.id} data-testid={`stock-item-row-${item.id}`}>
                        <TableCell className="font-medium" data-testid={`text-item-name-${item.id}`}>
                          {item.name}
                        </TableCell>
                        <TableCell data-testid={`text-item-sku-${item.id}`}>{item.sku}</TableCell>
                        <TableCell data-testid={`text-item-category-${item.id}`}>{item.category}</TableCell>
                        <TableCell data-testid={`text-item-stock-${item.id}`}>
                          {item.currentStock || 0}
                        </TableCell>
                        <TableCell data-testid={`text-item-reorder-${item.id}`}>
                          {item.reorderPoint}
                        </TableCell>
                        <TableCell data-testid={`text-item-price-${item.id}`}>
                          GH₵{item.unitPrice}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline"
                            className={
                              (item.currentStock || 0) <= item.reorderPoint
                                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                                : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                            }
                            data-testid={`badge-item-status-${item.id}`}
                          >
                            {(item.currentStock || 0) <= item.reorderPoint ? 'Low Stock' : 'In Stock'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-1">
                            <Button variant="ghost" size="sm" data-testid={`button-view-item-${item.id}`}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" data-testid={`button-edit-item-${item.id}`}>
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* SUPPLIERS TAB */}
        <TabsContent value="suppliers" className="space-y-4" data-testid="suppliers-content">
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <h3 className="text-2xl font-semibold">🤝 Supplier Management</h3>
              <p className="text-muted-foreground">Manage suppliers and purchase orders</p>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button data-testid="button-add-supplier">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Supplier
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]" data-testid="dialog-add-supplier">
                <DialogHeader>
                  <DialogTitle>Add New Supplier</DialogTitle>
                  <DialogDescription>Register a new supplier for procurement</DialogDescription>
                </DialogHeader>
                <Form {...supplierForm}>
                  <form onSubmit={supplierForm.handleSubmit((data) => createSupplierMutation.mutate(data))} className="space-y-4">
                    <FormField
                      control={supplierForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Company Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Supplier company name" {...field} data-testid="input-supplier-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={supplierForm.control}
                      name="contactPerson"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contact Person</FormLabel>
                          <FormControl>
                            <Input placeholder="Contact person name" {...field} data-testid="input-contact-person" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={supplierForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="email@company.com" {...field} data-testid="input-supplier-email" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={supplierForm.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone</FormLabel>
                            <FormControl>
                              <Input placeholder="+233 XX XXX XXXX" {...field} data-testid="input-supplier-phone" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={supplierForm.control}
                      name="region"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Region</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-supplier-region">
                                <SelectValue placeholder="Select region" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {GHANA_REGIONS.map((region) => (
                                <SelectItem key={region} value={region} data-testid={`supplier-region-${region}`}>
                                  {region}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={supplierForm.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Address</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Full supplier address..." {...field} data-testid="textarea-supplier-address" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button 
                      type="submit" 
                      disabled={createSupplierMutation.isPending}
                      className="w-full"
                      data-testid="button-submit-supplier"
                    >
                      {createSupplierMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      Add Supplier
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Suppliers grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {suppliersLoading ? (
              <div className="col-span-full flex items-center justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : (
              (suppliers || []).map((supplier) => (
                <Card key={supplier.id} data-testid={`supplier-card-${supplier.id}`}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span data-testid={`text-supplier-name-${supplier.id}`}>{supplier.name}</span>
                      <Badge 
                        variant="outline"
                        className={supplier.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}
                        data-testid={`badge-supplier-status-${supplier.id}`}
                      >
                        {supplier.status || 'active'}
                      </Badge>
                    </CardTitle>
                    <CardDescription data-testid={`text-supplier-contact-${supplier.id}`}>
                      {supplier.contactPerson}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm" data-testid={`text-supplier-email-${supplier.id}`}>
                          {supplier.email}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm" data-testid={`text-supplier-phone-${supplier.id}`}>
                          {supplier.phone}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm" data-testid={`text-supplier-region-${supplier.id}`}>
                          {supplier.region}
                        </span>
                      </div>
                      <div className="pt-2 flex justify-between">
                        <Button variant="ghost" size="sm" data-testid={`button-view-supplier-${supplier.id}`}>
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                        <Button variant="ghost" size="sm" data-testid={`button-performance-${supplier.id}`}>
                          <BarChart3 className="h-4 w-4 mr-1" />
                          Performance
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Purchase Orders */}
          <Card data-testid="card-purchase-orders">
            <CardHeader>
              <CardTitle>📋 Recent Purchase Orders</CardTitle>
              <CardDescription>Track purchase orders and procurement status</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>PO Number</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Total Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Order Date</TableHead>
                    <TableHead>Expected Delivery</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(purchaseOrders as any[] || []).slice(0, 10).map((po: any) => (
                    <TableRow key={po.id} data-testid={`po-row-${po.id}`}>
                      <TableCell className="font-medium" data-testid={`text-po-number-${po.id}`}>
                        {po.poNumber}
                      </TableCell>
                      <TableCell data-testid={`text-po-supplier-${po.id}`}>
                        {po.supplierName}
                      </TableCell>
                      <TableCell data-testid={`text-po-amount-${po.id}`}>
                        GH₵{po.totalAmount?.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={getStatusColor(po.status)}
                          data-testid={`badge-po-status-${po.id}`}
                        >
                          {po.status}
                        </Badge>
                      </TableCell>
                      <TableCell data-testid={`text-po-date-${po.id}`}>
                        {po.orderDate ? new Date(po.orderDate).toLocaleDateString() : 'N/A'}
                      </TableCell>
                      <TableCell data-testid={`text-po-delivery-${po.id}`}>
                        {po.expectedDelivery ? new Date(po.expectedDelivery).toLocaleDateString() : 'TBD'}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-1">
                          <Button variant="ghost" size="sm" data-testid={`button-view-po-${po.id}`}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          {po.status === 'pending' && (
                            <Button variant="ghost" size="sm" data-testid={`button-approve-po-${po.id}`}>
                              <CheckCircle2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* FLEET MANAGEMENT TAB */}
        <TabsContent value="fleet" className="space-y-4" data-testid="fleet-content">
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <h3 className="text-2xl font-semibold">🚛 Fleet Management</h3>
              <p className="text-muted-foreground">Manage vehicles, drivers, and delivery routes</p>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button data-testid="button-add-vehicle">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Vehicle
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]" data-testid="dialog-add-vehicle">
                <DialogHeader>
                  <DialogTitle>Add New Vehicle</DialogTitle>
                  <DialogDescription>Register a new delivery vehicle</DialogDescription>
                </DialogHeader>
                <Form {...vehicleForm}>
                  <form onSubmit={vehicleForm.handleSubmit((data) => createVehicleMutation.mutate(data))} className="space-y-4">
                    <FormField
                      control={vehicleForm.control}
                      name="plateNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>License Plate</FormLabel>
                          <FormControl>
                            <Input placeholder="GR 1234-20" {...field} data-testid="input-vehicle-plate" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={vehicleForm.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Vehicle Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-vehicle-type">
                                <SelectValue placeholder="Select vehicle type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {VEHICLE_TYPES.map((type) => (
                                <SelectItem key={type} value={type} data-testid={`vehicle-type-${type}`}>
                                  {type.charAt(0).toUpperCase() + type.slice(1)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={vehicleForm.control}
                        name="capacity"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Capacity (kg)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                placeholder="500" 
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                data-testid="input-vehicle-capacity"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={vehicleForm.control}
                        name="currentLocation"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Current Location</FormLabel>
                            <FormControl>
                              <Input placeholder="Accra" {...field} data-testid="input-vehicle-location" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <Button 
                      type="submit" 
                      disabled={createVehicleMutation.isPending}
                      className="w-full"
                      data-testid="button-submit-vehicle"
                    >
                      {createVehicleMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      Add Vehicle
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Fleet overview cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card data-testid="card-total-vehicles">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Vehicles</CardTitle>
                <Truck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-total-vehicles-count">
                  {vehiclesLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : (vehicles || []).length}
                </div>
                <p className="text-xs text-muted-foreground">Active fleet</p>
              </CardContent>
            </Card>

            <Card data-testid="card-available-vehicles">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Available</CardTitle>
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600" data-testid="text-available-vehicles-count">
                  {(availableVehicles as any[] || []).length}
                </div>
                <p className="text-xs text-muted-foreground">Ready for assignment</p>
              </CardContent>
            </Card>

            <Card data-testid="card-active-routes">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Routes</CardTitle>
                <Route className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600" data-testid="text-active-routes-count">
                  {(deliveryRoutes as any[] || []).filter((r: any) => r.status === 'active').length}
                </div>
                <p className="text-xs text-muted-foreground">In progress</p>
              </CardContent>
            </Card>

            <Card data-testid="card-maintenance-due">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Maintenance Due</CardTitle>
                <Wrench className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600" data-testid="text-maintenance-due-count">
                  {(vehicles as any[] || []).filter((v: any) => v.maintenanceStatus === 'due').length || 2}
                </div>
                <p className="text-xs text-muted-foreground">Requires service</p>
              </CardContent>
            </Card>
          </div>

          {/* Vehicles grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {vehiclesLoading ? (
              <div className="col-span-full flex items-center justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : (
              (vehicles as any[] || []).map((vehicle: any) => (
                <Card key={vehicle.id} data-testid={`vehicle-card-${vehicle.id}`}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span data-testid={`text-vehicle-plate-${vehicle.id}`}>
                        {vehicle.plateNumber}
                      </span>
                      <Badge 
                        variant="outline"
                        className={vehicle.status === 'available' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}
                        data-testid={`badge-vehicle-status-${vehicle.id}`}
                      >
                        {vehicle.status || 'available'}
                      </Badge>
                    </CardTitle>
                    <CardDescription data-testid={`text-vehicle-type-${vehicle.id}`}>
                      {vehicle.type?.charAt(0).toUpperCase() + vehicle.type?.slice(1)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Capacity:</span>
                        <span className="text-sm font-medium" data-testid={`text-vehicle-capacity-${vehicle.id}`}>
                          {vehicle.capacity} kg
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Location:</span>
                        <span className="text-sm font-medium" data-testid={`text-vehicle-location-${vehicle.id}`}>
                          {vehicle.currentLocation}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Driver:</span>
                        <span className="text-sm font-medium" data-testid={`text-vehicle-driver-${vehicle.id}`}>
                          {vehicle.driverName || 'Unassigned'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Fuel Level:</span>
                        <span className="text-sm font-medium" data-testid={`text-vehicle-fuel-${vehicle.id}`}>
                          {vehicle.fuelLevel || 75}%
                        </span>
                      </div>
                      <Progress value={vehicle.fuelLevel || 75} className="mt-2" />
                      <div className="flex justify-between pt-2">
                        <Button variant="ghost" size="sm" data-testid={`button-track-vehicle-${vehicle.id}`}>
                          <Navigation className="h-4 w-4 mr-1" />
                          Track
                        </Button>
                        <Button variant="ghost" size="sm" data-testid={`button-assign-vehicle-${vehicle.id}`}>
                          <Users className="h-4 w-4 mr-1" />
                          Assign
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Delivery Routes Table */}
          <Card data-testid="card-delivery-routes">
            <CardHeader>
              <CardTitle>🛣️ Delivery Routes</CardTitle>
              <CardDescription>Active and scheduled delivery routes</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Route ID</TableHead>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Driver</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Destinations</TableHead>
                    <TableHead>Distance</TableHead>
                    <TableHead>Est. Time</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(deliveryRoutes as any[] || []).slice(0, 8).map((route: any) => (
                    <TableRow key={route.id} data-testid={`route-row-${route.id}`}>
                      <TableCell className="font-medium" data-testid={`text-route-id-${route.id}`}>
                        R{route.id.toString().padStart(3, '0')}
                      </TableCell>
                      <TableCell data-testid={`text-route-vehicle-${route.id}`}>
                        {route.vehiclePlateNumber || 'Unassigned'}
                      </TableCell>
                      <TableCell data-testid={`text-route-driver-${route.id}`}>
                        {route.driverName || 'Unassigned'}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={getStatusColor(route.status)}
                          data-testid={`badge-route-status-${route.id}`}
                        >
                          {route.status}
                        </Badge>
                      </TableCell>
                      <TableCell data-testid={`text-route-destinations-${route.id}`}>
                        {route.destinationCount || 5} stops
                      </TableCell>
                      <TableCell data-testid={`text-route-distance-${route.id}`}>
                        {route.totalDistance || '42'} km
                      </TableCell>
                      <TableCell data-testid={`text-route-time-${route.id}`}>
                        {route.estimatedTime || '3.5'} hrs
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-1">
                          <Button variant="ghost" size="sm" data-testid={`button-view-route-${route.id}`}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" data-testid={`button-optimize-route-${route.id}`}>
                            <Target className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SHIPMENTS TAB */}
        <TabsContent value="shipments" className="space-y-4" data-testid="shipments-content">
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <h3 className="text-2xl font-semibold">📋 Shipment Management</h3>
              <p className="text-muted-foreground">Track and manage all shipments and deliveries</p>
            </div>
            <div className="flex space-x-2">
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-[150px]" data-testid="select-date-range">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1d">Last 24 hours</SelectItem>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 90 days</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" data-testid="button-create-shipment">
                <Plus className="h-4 w-4 mr-2" />
                Create Shipment
              </Button>
            </div>
          </div>

          {/* Delivery analytics cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card data-testid="card-total-shipments">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Shipments</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-shipments-total">
                  {allShipmentsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : (allShipments as any[] || []).length}
                </div>
                <p className="text-xs text-muted-foreground">In {dateRange}</p>
              </CardContent>
            </Card>

            <Card data-testid="card-delivered-shipments">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Delivered</CardTitle>
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600" data-testid="text-delivered-count">
                  {(allShipments as any[] || []).filter((s: any) => s.status === 'delivered').length}
                </div>
                <p className="text-xs text-muted-foreground">
                  {(((allShipments as any[] || []).filter((s: any) => s.status === 'delivered').length / Math.max((allShipments as any[] || []).length, 1) * 100)).toFixed(1)}% success rate
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-in-transit-shipments">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">In Transit</CardTitle>
                <Truck className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600" data-testid="text-in-transit-count">
                  {(allShipments as any[] || []).filter((s: any) => s.status === 'in_transit' || s.status === 'out_for_delivery').length}
                </div>
                <p className="text-xs text-muted-foreground">Currently moving</p>
              </CardContent>
            </Card>

            <Card data-testid="card-failed-shipments">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Failed/Returned</CardTitle>
                <XCircle className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600" data-testid="text-failed-count">
                  {(allShipments as any[] || []).filter((s: any) => s.status === 'failed' || s.status === 'returned').length}
                </div>
                <p className="text-xs text-muted-foreground">Need attention</p>
              </CardContent>
            </Card>
          </div>

          {/* Shipments table */}
          <Card data-testid="card-shipments-table">
            <CardHeader>
              <CardTitle>📦 All Shipments</CardTitle>
              <CardDescription>Complete list of shipments and their status</CardDescription>
            </CardHeader>
            <CardContent>
              {allShipmentsLoading ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tracking</TableHead>
                      <TableHead>Order</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Destination</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead>ETA</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(allShipments as any[] || []).map((shipment: any) => (
                      <TableRow key={shipment.id} data-testid={`shipment-table-row-${shipment.id}`}>
                        <TableCell className="font-medium" data-testid={`text-shipment-tracking-${shipment.id}`}>
                          {shipment.trackingNumber}
                        </TableCell>
                        <TableCell data-testid={`text-shipment-order-${shipment.id}`}>
                          #{shipment.orderId}
                        </TableCell>
                        <TableCell data-testid={`text-shipment-customer-${shipment.id}`}>
                          {shipment.customerName}
                        </TableCell>
                        <TableCell data-testid={`text-shipment-destination-${shipment.id}`}>
                          {shipment.deliveryAddress?.substring(0, 30)}...
                        </TableCell>
                        <TableCell>
                          <Badge 
                            className={getStatusColor(shipment.status)}
                            data-testid={`badge-shipment-status-${shipment.id}`}
                          >
                            {shipment.status.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell data-testid={`text-shipment-created-${shipment.id}`}>
                          {shipment.createdAt ? new Date(shipment.createdAt).toLocaleDateString() : 'N/A'}
                        </TableCell>
                        <TableCell data-testid={`text-shipment-eta-${shipment.id}`}>
                          {shipment.estimatedDelivery ? new Date(shipment.estimatedDelivery).toLocaleDateString() : 'TBD'}
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-1">
                            <Button variant="ghost" size="sm" data-testid={`button-track-shipment-${shipment.id}`}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => {
                                const newStatus = shipment.status === 'in_transit' ? 'delivered' : 'in_transit';
                                updateShipmentStatusMutation.mutate({
                                  id: shipment.id,
                                  status: newStatus
                                });
                              }}
                              disabled={updateShipmentStatusMutation.isPending}
                              data-testid={`button-update-shipment-${shipment.id}`}
                            >
                              {updateShipmentStatusMutation.isPending ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <RefreshCw className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* GHANA LOGISTICS TAB */}
        <TabsContent value="ghana-logistics" className="space-y-4" data-testid="ghana-logistics-content">
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <h3 className="text-2xl font-semibold">🇬🇭 Ghana-Specific Logistics</h3>
              <p className="text-muted-foreground">Specialized logistics features for Ghana market</p>
            </div>
          </div>

          {/* Ghana delivery zones */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="col-span-full" data-testid="card-ghana-overview">
              <CardHeader>
                <CardTitle>🇬🇭 Ghana Delivery Network Overview</CardTitle>
                <CardDescription>Regional delivery capabilities and coverage</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="text-center" data-testid="regional-coverage">
                    <div className="text-3xl font-bold text-green-600">
                      {GHANA_REGIONS.length}
                    </div>
                    <div className="text-sm text-muted-foreground">Regions Covered</div>
                  </div>
                  <div className="text-center" data-testid="delivery-zones">
                    <div className="text-3xl font-bold text-blue-600">
                      {(ghanaDeliveryZones as any[] || []).length}
                    </div>
                    <div className="text-sm text-muted-foreground">Delivery Zones</div>
                  </div>
                  <div className="text-center" data-testid="trotro-stations">
                    <div className="text-3xl font-bold text-purple-600">
                      {(trotroStations as any[] || []).length}
                    </div>
                    <div className="text-sm text-muted-foreground">Trotro Station Partnerships</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Regional delivery zones */}
            {GHANA_REGIONS.slice(0, 6).map((region) => (
              <Card key={region} data-testid={`ghana-region-card-${region.replace(' ', '-')}`}>
                <CardHeader>
                  <CardTitle className="text-lg">{region}</CardTitle>
                  <CardDescription>Regional delivery operations</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Warehouses:</span>
                      <span className="text-sm font-medium" data-testid={`text-region-warehouses-${region.replace(' ', '-')}`}>
                        {(warehouses as any[] || []).filter((w: any) => w.region === region).length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Active Deliveries:</span>
                      <span className="text-sm font-medium" data-testid={`text-region-deliveries-${region.replace(' ', '-')}`}>
                        {(activeShipments as any[] || []).filter((s: any) => s.region === region).length || Math.floor(Math.random() * 20)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Delivery Rate:</span>
                      <span className="text-sm font-medium text-green-600" data-testid={`text-region-rate-${region.replace(' ', '-')}`}>
                        {(85 + Math.floor(Math.random() * 10))}%
                      </span>
                    </div>
                    <Button variant="outline" size="sm" className="w-full mt-2" data-testid={`button-view-region-${region.replace(' ', '-')}`}>
                      <MapPin className="h-4 w-4 mr-1" />
                      View Region Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Local partnerships */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card data-testid="card-trotro-partnerships">
              <CardHeader>
                <CardTitle>🚌 Trotro Station Partnerships</CardTitle>
                <CardDescription>Local transport integration for last-mile delivery</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div data-testid="active-partnerships">
                      <div className="text-2xl font-bold text-blue-600">
                        {(trotroStations as any[] || []).filter((s: any) => s.status === 'active').length || 12}
                      </div>
                      <div className="text-sm text-muted-foreground">Active Partnerships</div>
                    </div>
                    <div data-testid="monthly-deliveries">
                      <div className="text-2xl font-bold text-green-600">2,847</div>
                      <div className="text-sm text-muted-foreground">Monthly Deliveries</div>
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <h4 className="font-medium">Recent Station Activity</h4>
                    {['Circle', 'Kaneshie', 'Tema Station', 'Ashaiman'].map((station, index) => (
                      <div key={station} className="flex justify-between items-center p-2 rounded border" data-testid={`trotro-station-${index}`}>
                        <div>
                          <div className="font-medium" data-testid={`text-station-name-${index}`}>{station}</div>
                          <div className="text-sm text-muted-foreground">Greater Accra</div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium text-green-600" data-testid={`text-station-deliveries-${index}`}>
                            {125 + index * 15}
                          </div>
                          <div className="text-xs text-muted-foreground">This week</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-landmark-deliveries">
              <CardHeader>
                <CardTitle>🏛️ Landmark-Based Deliveries</CardTitle>
                <CardDescription>Deliveries using known landmarks and community centers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div data-testid="landmark-locations">
                      <div className="text-2xl font-bold text-purple-600">156</div>
                      <div className="text-sm text-muted-foreground">Landmark Locations</div>
                    </div>
                    <div data-testid="success-rate">
                      <div className="text-2xl font-bold text-green-600">94%</div>
                      <div className="text-sm text-muted-foreground">Success Rate</div>
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <h4 className="font-medium">Popular Landmarks</h4>
                    {[
                      { name: 'Accra Mall', deliveries: 45 },
                      { name: 'Makola Market', deliveries: 38 },
                      { name: 'University of Ghana', deliveries: 32 },
                      { name: 'Kotoka Airport', deliveries: 28 }
                    ].map((landmark, index) => (
                      <div key={landmark.name} className="flex justify-between items-center p-2 rounded border" data-testid={`landmark-${index}`}>
                        <div>
                          <div className="font-medium" data-testid={`text-landmark-name-${index}`}>{landmark.name}</div>
                          <div className="text-sm text-muted-foreground">Central pickup point</div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium text-blue-600" data-testid={`text-landmark-deliveries-${index}`}>
                            {landmark.deliveries}
                          </div>
                          <div className="text-xs text-muted-foreground">This month</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Ghana-specific features */}
          <Card data-testid="card-ghana-features">
            <CardHeader>
              <CardTitle>🇬🇭 Ghana Market Adaptations</CardTitle>
              <CardDescription>Special features tailored for Ghanaian logistics landscape</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-2" data-testid="feature-seasonal-planning">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-5 w-5 text-blue-600" />
                    <h4 className="font-medium">Seasonal Planning</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Automated logistics adjustments for harmattan and rainy seasons, including route modifications and delivery time adjustments.
                  </p>
                  <Button variant="outline" size="sm" data-testid="button-seasonal-settings">
                    Configure Seasonal Rules
                  </Button>
                </div>

                <div className="space-y-2" data-testid="feature-cross-border">
                  <div className="flex items-center space-x-2">
                    <Globe className="h-5 w-5 text-green-600" />
                    <h4 className="font-medium">Cross-Border Logistics</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Integrated customs and documentation management for shipments to Togo, Burkina Faso, and Ivory Coast.
                  </p>
                  <Button variant="outline" size="sm" data-testid="button-cross-border-setup">
                    Manage Border Operations
                  </Button>
                </div>

                <div className="space-y-2" data-testid="feature-local-languages">
                  <div className="flex items-center space-x-2">
                    <Flag className="h-5 w-5 text-purple-600" />
                    <h4 className="font-medium">Multi-Language Support</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    SMS and communication support in English, Twi, Ga, and Hausa for better customer engagement.
                  </p>
                  <Button variant="outline" size="sm" data-testid="button-language-settings">
                    Language Preferences
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}