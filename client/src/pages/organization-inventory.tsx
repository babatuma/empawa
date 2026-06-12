/**
 * PHASE 2: ORGANIZATION INVENTORY MANAGEMENT
 * Role-based inventory management system for Ghana organizations
 */

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

// RBAC Components and Utilities
import { 
  Permission, 
  usePermissions 
} from '@/lib/permissions/rbac';
import { 
  PermissionGuard,
  AnyPermissionGuard,
  ManagementOnlyGuard,
  KitchenGuard,
  FinancialGuard,
  NoAccess,
  OrganizationRequired
} from '@/lib/permissions/guards';

// UI Components
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';

// Icons
import { 
  Package, 
  Plus, 
  AlertTriangle, 
  TrendingUp, 
  ChefHat,
  DollarSign,
  BarChart3,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  Calendar,
  Users,
  ShoppingCart,
  AlertCircle
} from 'lucide-react';

interface InventoryItem {
  id: number;
  name: string;
  category: string;
  currentQuantity: number;
  lowStockThreshold: number;
  sellingPrice?: number;
  costPrice?: number;
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
  lastRestocked?: string;
  totalSold: number;
}

interface InventoryAlert {
  id: number;
  title: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  alertType: string;
  createdAt: string;
}

export default function OrganizationInventory() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const permissions = usePermissions(user);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTab, setActiveTab] = useState('dashboard');

  // Ensure user has organization context
  if (!user?.organizationId) {
    return (
      <OrganizationRequired 
        message="Inventory Management Requires Organization"
        description="This inventory management system is designed for team collaboration within organizations. Individual sellers can manage their inventory through the main sales interface."
      >
        <div></div>
      </OrganizationRequired>
    );
  }

  // Fetch organization inventory
  const { data: inventory = [], isLoading: inventoryLoading } = useQuery({
    queryKey: ['organization-inventory', user.organizationId],
    queryFn: () => fetch(`/api/organizations/${user.organizationId}/inventory`).then(res => res.json()),
    enabled: !!user?.organizationId && permissions.canViewInventory,
  });

  // Fetch low stock alerts
  const { data: alerts = [], isLoading: alertsLoading } = useQuery({
    queryKey: ['organization-inventory-alerts', user.organizationId],
    queryFn: () => fetch(`/api/organizations/${user.organizationId}/inventory/alerts`).then(res => res.json()),
    enabled: !!user?.organizationId,
  });

  // Filter inventory based on search and category
  const filteredInventory = inventory.filter((item: InventoryItem) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Get unique categories for filter
  const categories = Array.from(new Set(inventory.map((item: InventoryItem) => item.category)));

  // Calculate summary stats
  const totalItems = inventory.length;
  const lowStockItems = inventory.filter((item: InventoryItem) => item.currentQuantity <= item.lowStockThreshold).length;
  const outOfStockItems = inventory.filter((item: InventoryItem) => item.status === 'out_of_stock').length;
  const totalValue = inventory.reduce((sum: number, item: InventoryItem) => sum + (item.currentQuantity * (item.sellingPrice || 0)), 0);

  // Dashboard Tab - Different views based on role
  const DashboardTab = () => (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-total-items">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-items">{totalItems}</div>
          </CardContent>
        </Card>

        <Card data-testid="card-low-stock">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-500" data-testid="text-low-stock">{lowStockItems}</div>
          </CardContent>
        </Card>

        <Card data-testid="card-out-of-stock">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500" data-testid="text-out-of-stock">{outOfStockItems}</div>
          </CardContent>
        </Card>

        <FinancialGuard fallback={
          <Card data-testid="card-total-value-restricted">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground">Access Restricted</div>
            </CardContent>
          </Card>
        }>
          <Card data-testid="card-total-value">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <DollarSign className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500" data-testid="text-total-value">
                GHS {totalValue.toFixed(2)}
              </div>
            </CardContent>
          </Card>
        </FinancialGuard>
      </div>

      {/* Alerts Section */}
      {alerts.length > 0 && (
        <Card data-testid="card-alerts">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Inventory Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {alerts.slice(0, 5).map((alert: InventoryAlert) => (
                <Alert key={alert.id} variant={alert.severity === 'high' || alert.severity === 'critical' ? 'destructive' : 'default'}>
                  <AlertDescription>
                    <strong>{alert.title}</strong>: {alert.message}
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );

  // Inventory List Tab
  const InventoryListTab = () => (
    <div className="space-y-4">
      {/* Search and Filter */}
      <div className="flex gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search inventory..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-inventory"
          />
        </div>
        
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 border rounded-md"
          data-testid="select-category-filter"
        >
          <option value="all">All Categories</option>
          {categories.map(category => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>

        <ManagementOnlyGuard>
          <Button data-testid="button-add-inventory">
            <Plus className="h-4 w-4 mr-2" />
            Add Item
          </Button>
        </ManagementOnlyGuard>
      </div>

      {/* Inventory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredInventory.map((item: InventoryItem) => (
          <Card key={item.id} data-testid={`card-inventory-item-${item.id}`}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg">{item.name}</CardTitle>
                <Badge variant={
                  item.status === 'out_of_stock' ? 'destructive' : 
                  item.status === 'low_stock' ? 'secondary' : 'default'
                }>
                  {item.status.replace('_', ' ')}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Category:</span>
                  <span className="text-sm">{item.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Stock:</span>
                  <span className={`text-sm font-medium ${
                    item.currentQuantity <= item.lowStockThreshold ? 'text-yellow-600' : ''
                  }`}>
                    {item.currentQuantity}
                  </span>
                </div>
                
                <FinancialGuard fallback={
                  <div className="text-xs text-muted-foreground">Price info restricted</div>
                }>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Selling Price:</span>
                    <span className="text-sm font-medium">
                      GHS {item.sellingPrice?.toFixed(2) || 'N/A'}
                    </span>
                  </div>
                </FinancialGuard>

                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Sold:</span>
                  <span className="text-sm">{item.totalSold}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 mt-4">
                <Button variant="outline" size="sm" className="flex-1" data-testid={`button-view-item-${item.id}`}>
                  <Eye className="h-3 w-3 mr-1" />
                  View
                </Button>
                
                <PermissionGuard permission={Permission.MODIFY_INVENTORY} fallback={null}>
                  <Button variant="outline" size="sm" data-testid={`button-edit-item-${item.id}`}>
                    <Edit className="h-3 w-3" />
                  </Button>
                </PermissionGuard>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredInventory.length === 0 && (
        <div className="text-center py-8">
          <Package className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
          <p className="text-muted-foreground">No inventory items found</p>
        </div>
      )}
    </div>
  );

  // Kitchen View Tab (for restaurants)
  const KitchenViewTab = () => (
    <KitchenGuard fallback={<NoAccess message="Kitchen Access Only" description="This view is designed for kitchen staff and restaurant operations." />}>
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ChefHat className="h-5 w-5" />
              Kitchen Inventory Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Track ingredients and supplies needed for food preparation and order fulfillment.
            </p>
            
            {/* Kitchen-specific inventory view would go here */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {inventory.filter((item: InventoryItem) => 
                ['ingredients', 'spices', 'vegetables', 'meat', 'dairy'].includes(item.category.toLowerCase())
              ).map((item: InventoryItem) => (
                <Card key={item.id}>
                  <CardContent className="pt-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-medium">{item.name}</h4>
                      <Badge variant={item.currentQuantity <= item.lowStockThreshold ? 'destructive' : 'default'}>
                        {item.currentQuantity} units
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </KitchenGuard>
  );

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Organization Inventory</h1>
          <p className="text-muted-foreground">
            {permissions.getAccessLevel()} • {inventory.length} items tracked
          </p>
        </div>
        
        <PermissionGuard permission={Permission.VIEW_DETAILED_ANALYTICS}>
          <Button variant="outline" data-testid="button-analytics">
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </Button>
        </PermissionGuard>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="dashboard" data-testid="tab-dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="inventory" data-testid="tab-inventory">Inventory</TabsTrigger>
          <TabsTrigger value="kitchen" data-testid="tab-kitchen">Kitchen View</TabsTrigger>
        </TabsList>
        
        <TabsContent value="dashboard" className="space-y-4">
          <DashboardTab />
        </TabsContent>
        
        <TabsContent value="inventory" className="space-y-4">
          <InventoryListTab />
        </TabsContent>
        
        <TabsContent value="kitchen" className="space-y-4">
          <KitchenViewTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}