import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  Package, 
  Plus, 
  AlertTriangle, 
  TrendingUp, 
  Search,
  Filter,
  Edit,
  ShoppingCart,
  BarChart3,
  AlertCircle,
  CheckCircle,
  XCircle,
  Calendar,
  MapPin
} from "lucide-react";

interface InventoryItem {
  id: number;
  name: string;
  category: string;
  currentQuantity: number;
  lowStockThreshold: number;
  reorderPoint: number;
  costPrice: number;
  sellingPrice: number;
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
  totalValue: number;
  totalSold: number;
  images: string[];
  lastRestocked: string;
  supplier: {
    name: string;
    contact: string;
  };
}

interface InventoryAlert {
  id: number;
  type: 'low_stock' | 'out_of_stock';
  itemName: string;
  currentQuantity: number;
  reorderPoint?: number;
  priority: 'high' | 'urgent';
  message: string;
  suggestedAction: string;
  estimatedCost: number;
  createdAt: string;
}

export default function InventoryPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch inventory items
  const { data: inventory = [], isLoading } = useQuery<InventoryItem[]>({
    queryKey: ['/api/inventory'],
  });

  // Fetch inventory alerts
  const { data: alertsData } = useQuery<{ alerts: InventoryAlert[], totalAlerts: number }>({
    queryKey: ['/api/inventory/alerts'],
  });

  const alerts = alertsData?.alerts || [];

  // Add inventory item mutation
  const addItemMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/inventory', { method: 'POST', body: data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/inventory'] });
      setShowAddDialog(false);
      toast({ title: "Success", description: "Inventory item added successfully" });
    }
  });

  // Filter inventory items
  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Calculate summary stats
  const totalItems = inventory.length;
  const lowStockItems = inventory.filter(item => item.status === 'low_stock').length;
  const outOfStockItems = inventory.filter(item => item.status === 'out_of_stock').length;
  const totalValue = inventory.reduce((sum, item) => sum + item.totalValue, 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in_stock': return 'bg-green-100 text-green-800 hover:bg-green-100';
      case 'low_stock': return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100';
      case 'out_of_stock': return 'bg-red-100 text-red-800 hover:bg-red-100';
      default: return 'bg-gray-100 text-gray-800 hover:bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'in_stock': return <CheckCircle className="h-4 w-4" />;
      case 'low_stock': return <AlertCircle className="h-4 w-4" />;
      case 'out_of_stock': return <XCircle className="h-4 w-4" />;
      default: return <Package className="h-4 w-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Package className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-500">Loading inventory...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 pb-20">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Smart Inventory
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your stock levels and track sales
          </p>
        </div>
        
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="bg-ghana-green hover:bg-ghana-green/90" data-testid="add-inventory-button">
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add Inventory Item</DialogTitle>
            </DialogHeader>
            <AddInventoryForm 
              onSubmit={(data) => addItemMutation.mutate(data)}
              isLoading={addItemMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Alerts Section */}
      {alerts.length > 0 && (
        <Card className="mb-6 border-orange-200 bg-orange-50 dark:bg-orange-900/20">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-orange-800 dark:text-orange-200">
              <AlertTriangle className="h-5 w-5 mr-2" />
              Stock Alerts ({alerts.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {alerts.slice(0, 3).map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={alert.priority === 'urgent' ? 'destructive' : 'secondary'}>
                        {alert.priority}
                      </Badge>
                      <span className="font-medium">{alert.itemName}</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{alert.message}</p>
                    <p className="text-xs text-ghana-green font-medium">{alert.suggestedAction}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">₵{alert.estimatedCost}</p>
                    <Button size="sm" variant="outline" className="mt-1">
                      Reorder
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Items</p>
                <p className="text-2xl font-bold">{totalItems}</p>
              </div>
              <Package className="h-8 w-8 text-ghana-green" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Low Stock</p>
                <p className="text-2xl font-bold text-yellow-600">{lowStockItems}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Out of Stock</p>
                <p className="text-2xl font-bold text-red-600">{outOfStockItems}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Value</p>
                <p className="text-2xl font-bold">₵{totalValue.toLocaleString()}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-ghana-green" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search inventory..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="search-inventory"
              />
            </div>
            
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="Textiles">Textiles</SelectItem>
                <SelectItem value="Beauty Products">Beauty Products</SelectItem>
                <SelectItem value="Clothing">Clothing</SelectItem>
                <SelectItem value="Electronics">Electronics</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="in_stock">In Stock</SelectItem>
                <SelectItem value="low_stock">Low Stock</SelectItem>
                <SelectItem value="out_of_stock">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Inventory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredInventory.map((item) => (
          <Card key={item.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-1">{item.name}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{item.category}</p>
                </div>
                <Badge className={getStatusColor(item.status)}>
                  {getStatusIcon(item.status)}
                  <span className="ml-1 capitalize">{item.status.replace('_', ' ')}</span>
                </Badge>
              </div>

              {item.images.length > 0 && (
                <div className="mb-3">
                  <img 
                    src={item.images[0]} 
                    alt={item.name}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-500">In Stock</p>
                  <p className="font-semibold">{item.currentQuantity} units</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Selling Price</p>
                  <p className="font-semibold">₵{item.sellingPrice}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Total Sold</p>
                  <p className="font-semibold">{item.totalSold}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Total Value</p>
                  <p className="font-semibold">₵{item.totalValue}</p>
                </div>
              </div>

              <div className="mb-3">
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                  <MapPin className="h-3 w-3" />
                  <span>Supplier: {item.supplier.name}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Calendar className="h-3 w-3" />
                  <span>Last restocked: {new Date(item.lastRestocked).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1" data-testid={`edit-item-${item.id}`}>
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                <Button size="sm" variant="outline" className="flex-1" data-testid={`reorder-item-${item.id}`}>
                  <ShoppingCart className="h-4 w-4 mr-1" />
                  Reorder
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredInventory.length === 0 && (
        <Card className="p-8">
          <div className="text-center">
            <Package className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No inventory items found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {searchTerm || categoryFilter !== "all" || statusFilter !== "all" 
                ? "Try adjusting your filters or search term"
                : "Start by adding your first inventory item"
              }
            </p>
            {!searchTerm && categoryFilter === "all" && statusFilter === "all" && (
              <Button onClick={() => setShowAddDialog(true)} className="bg-ghana-green hover:bg-ghana-green/90">
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Item
              </Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}

// Add Inventory Form Component
function AddInventoryForm({ onSubmit, isLoading }: { onSubmit: (data: any) => void, isLoading: boolean }) {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    initialQuantity: 0,
    lowStockThreshold: 5,
    reorderPoint: 10,
    costPrice: 0,
    sellingPrice: 0,
    images: [''],
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">Product Name</label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Enter product name"
          required
          data-testid="product-name-input"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Category</label>
        <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Textiles">Textiles</SelectItem>
            <SelectItem value="Beauty Products">Beauty Products</SelectItem>
            <SelectItem value="Clothing">Clothing</SelectItem>
            <SelectItem value="Electronics">Electronics</SelectItem>
            <SelectItem value="Food Products">Food Products</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Initial Quantity</label>
          <Input
            type="number"
            value={formData.initialQuantity}
            onChange={(e) => setFormData({ ...formData, initialQuantity: parseInt(e.target.value) || 0 })}
            min="0"
            data-testid="initial-quantity-input"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Low Stock Alert</label>
          <Input
            type="number"
            value={formData.lowStockThreshold}
            onChange={(e) => setFormData({ ...formData, lowStockThreshold: parseInt(e.target.value) || 5 })}
            min="1"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Cost Price (₵)</label>
          <Input
            type="number"
            step="0.01"
            value={formData.costPrice}
            onChange={(e) => setFormData({ ...formData, costPrice: parseFloat(e.target.value) || 0 })}
            min="0"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Selling Price (₵)</label>
          <Input
            type="number"
            step="0.01"
            value={formData.sellingPrice}
            onChange={(e) => setFormData({ ...formData, sellingPrice: parseFloat(e.target.value) || 0 })}
            min="0"
          />
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="submit" disabled={isLoading} className="flex-1 bg-ghana-green hover:bg-ghana-green/90">
          {isLoading ? "Adding..." : "Add Item"}
        </Button>
      </div>
    </form>
  );
}