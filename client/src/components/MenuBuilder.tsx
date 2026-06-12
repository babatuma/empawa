import React, { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useFeatureFlag } from '@/lib/feature-flags';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Image, 
  Clock, 
  DollarSign,
  Star,
  ChefHat,
  Eye,
  EyeOff,
  Copy,
  Upload
} from 'lucide-react';

interface FoodMenuItem {
  id?: number;
  sellerId: number;
  name: string;
  description: string;
  category: 'main_dishes' | 'snacks' | 'beverages' | 'desserts' | 'breakfast';
  price: number;
  preparationTime: number;
  imageUrl?: string;
  ingredients?: string[];
  isAvailable: boolean;
  isSpecial: boolean;
  spiceLevel?: 'mild' | 'medium' | 'hot' | 'very_hot';
  isVegetarian?: boolean;
  allergens?: string[];
  calories?: number;
  popularity: number;
  rating: number;
  reviewCount: number;
}

interface MenuBuilderProps {
  sellerId: number;
  onMenuItemCreated?: (menuItem: FoodMenuItem) => void;
}

const FOOD_CATEGORIES = [
  { value: 'main_dishes', label: 'Main Dishes', icon: '🍛' },
  { value: 'snacks', label: 'Snacks', icon: '🥨' },
  { value: 'beverages', label: 'Beverages', icon: '🥤' },
  { value: 'desserts', label: 'Desserts', icon: '🍰' },
  { value: 'breakfast', label: 'Breakfast', icon: '🍳' }
];

const SPICE_LEVELS = [
  { value: 'mild', label: 'Mild', icon: '🟢' },
  { value: 'medium', label: 'Medium', icon: '🟡' },
  { value: 'hot', label: 'Hot', icon: '🟠' },
  { value: 'very_hot', label: 'Very Hot', icon: '🔴' }
];

export function MenuBuilder({ sellerId, onMenuItemCreated }: MenuBuilderProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FoodMenuItem | null>(null);
  const [menuItem, setMenuItem] = useState<Partial<FoodMenuItem>>({
    sellerId,
    name: '',
    description: '',
    category: 'main_dishes',
    price: 0,
    preparationTime: 15,
    isAvailable: true,
    isSpecial: false,
    isVegetarian: false,
    ingredients: [],
    allergens: [],
    popularity: 0,
    rating: 0,
    reviewCount: 0
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const menuBuilderEnabled = useFeatureFlag('FF_MENU_BUILDER');

  if (!menuBuilderEnabled) {
    return null;
  }

  // Fetch existing menu items
  const { data: menuItems = [], isLoading } = useQuery({
    queryKey: ['/api/menu', sellerId],
    queryFn: async () => {
      const response = await fetch(`/api/menu/${sellerId}`, {
        headers: {
          'Authorization': `Bearer ${sessionStorage.getItem('sessionId') || ''}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch menu items');
      return response.json() as Promise<FoodMenuItem[]>;
    }
  });

  // Create or update menu item
  const saveMenuItemMutation = useMutation({
    mutationFn: async (data: Partial<FoodMenuItem>) => {
      const url = data.id ? `/api/menu/${data.id}` : '/api/menu';
      const method = data.id ? 'PUT' : 'POST';
      const response = await apiRequest(url, method, data);
      return response.json();
    },
    onSuccess: (savedItem: FoodMenuItem) => {
      toast({
        title: "Menu item saved! 🎉",
        description: `${menuItem.name} has been ${editingItem ? 'updated' : 'added to'} your menu`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/menu', sellerId] });
      onMenuItemCreated?.(savedItem);
      resetForm();
      setIsDialogOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to save menu item",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    }
  });

  // Delete menu item
  const deleteMenuItemMutation = useMutation({
    mutationFn: async (itemId: number) => {
      return apiRequest(`/api/menu/${itemId}`, 'DELETE');
    },
    onSuccess: () => {
      toast({
        title: "Menu item deleted",
        description: "Item has been removed from your menu",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/menu', sellerId] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to delete item",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    }
  });

  const resetForm = () => {
    setMenuItem({
      sellerId,
      name: '',
      description: '',
      category: 'main_dishes',
      price: 0,
      preparationTime: 15,
      isAvailable: true,
      isSpecial: false,
      isVegetarian: false,
      ingredients: [],
      allergens: [],
      popularity: 0,
      rating: 0,
      reviewCount: 0
    });
    setEditingItem(null);
  };

  const handleEditItem = (item: FoodMenuItem) => {
    setMenuItem(item);
    setEditingItem(item);
    setIsDialogOpen(true);
  };

  const handleSaveItem = () => {
    if (!menuItem.name || !menuItem.description || !menuItem.price) {
      toast({
        title: "Missing information",
        description: "Please fill in name, description, and price",
        variant: "destructive",
      });
      return;
    }

    saveMenuItemMutation.mutate(menuItem);
  };

  const handleToggleAvailability = async (itemId: number, isAvailable: boolean) => {
    try {
      await apiRequest(`/api/menu/${itemId}`, 'PUT', { isAvailable });
      queryClient.invalidateQueries({ queryKey: ['/api/menu', sellerId] });
      toast({
        title: `Item ${isAvailable ? 'enabled' : 'disabled'}`,
        description: `Customers ${isAvailable ? 'can now' : 'cannot'} order this item`,
      });
    } catch (error) {
      toast({
        title: "Failed to update item",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const getCategoryIcon = (category: string) => {
    return FOOD_CATEGORIES.find(cat => cat.value === category)?.icon || '🍽️';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <ChefHat className="w-6 h-6" />
            Menu Builder
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Create and manage your restaurant menu items
          </p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              onClick={resetForm}
              className="bg-green-600 hover:bg-green-700 text-white"
              data-testid="button-add-menu-item"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Menu Item
            </Button>
          </DialogTrigger>
          
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Dish Name *</Label>
                  <Input
                    id="name"
                    value={menuItem.name || ''}
                    onChange={(e) => setMenuItem(prev => ({...prev, name: e.target.value}))}
                    placeholder="e.g., Jollof Rice"
                    data-testid="input-dish-name"
                  />
                </div>
                
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={menuItem.category}
                    onValueChange={(value) => setMenuItem(prev => ({...prev, category: value as any}))}
                  >
                    <SelectTrigger data-testid="select-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FOOD_CATEGORIES.map(cat => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.icon} {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={menuItem.description || ''}
                  onChange={(e) => setMenuItem(prev => ({...prev, description: e.target.value}))}
                  placeholder="Describe your dish, ingredients, and what makes it special..."
                  className="min-h-[80px]"
                  data-testid="textarea-description"
                />
              </div>

              {/* Pricing and Time */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Price (GH₵) *</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      id="price"
                      type="number"
                      min="0"
                      step="0.5"
                      value={menuItem.price || ''}
                      onChange={(e) => setMenuItem(prev => ({...prev, price: parseFloat(e.target.value) || 0}))}
                      className="pl-10"
                      placeholder="0.00"
                      data-testid="input-price"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="prep-time">Prep Time (minutes)</Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      id="prep-time"
                      type="number"
                      min="1"
                      value={menuItem.preparationTime || 15}
                      onChange={(e) => setMenuItem(prev => ({...prev, preparationTime: parseInt(e.target.value) || 15}))}
                      className="pl-10"
                      data-testid="input-prep-time"
                    />
                  </div>
                </div>
              </div>

              {/* Spice Level and Dietary Options */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="spice-level">Spice Level</Label>
                  <Select
                    value={menuItem.spiceLevel || ''}
                    onValueChange={(value) => setMenuItem(prev => ({...prev, spiceLevel: value as any}))}
                  >
                    <SelectTrigger data-testid="select-spice-level">
                      <SelectValue placeholder="Select spice level" />
                    </SelectTrigger>
                    <SelectContent>
                      {SPICE_LEVELS.map(level => (
                        <SelectItem key={level.value} value={level.value}>
                          {level.icon} {level.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex items-center space-x-4 pt-6">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="vegetarian"
                      checked={menuItem.isVegetarian || false}
                      onCheckedChange={(checked) => setMenuItem(prev => ({...prev, isVegetarian: checked}))}
                      data-testid="switch-vegetarian"
                    />
                    <Label htmlFor="vegetarian">Vegetarian</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="special"
                      checked={menuItem.isSpecial || false}
                      onCheckedChange={(checked) => setMenuItem(prev => ({...prev, isSpecial: checked}))}
                      data-testid="switch-special"
                    />
                    <Label htmlFor="special">Special Item</Label>
                  </div>
                </div>
              </div>

              {/* Photo Upload Placeholder */}
              <div>
                <Label>Photo (Optional)</Label>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
                  <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Photo upload will be available soon
                  </p>
                  <p className="text-xs text-gray-500">
                    For now, you can add photos later through your settings
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Button 
                variant="outline" 
                onClick={() => setIsDialogOpen(false)}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSaveItem}
                disabled={saveMenuItemMutation.isPending}
                className="bg-green-600 hover:bg-green-700 text-white"
                data-testid="button-save-menu-item"
              >
                {saveMenuItemMutation.isPending ? 'Saving...' : 'Save Menu Item'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Menu Items List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Loading your menu...</p>
          </div>
        ) : menuItems.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <ChefHat className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No menu items yet
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Create your first menu item to start taking orders
              </p>
              <Button 
                onClick={() => {
                  resetForm();
                  setIsDialogOpen(true);
                }}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Item
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {menuItems.map((item) => (
              <Card key={item.id} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                        <span className="text-lg">{getCategoryIcon(item.category)}</span>
                        {item.name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {item.description.length > 80 
                          ? `${item.description.substring(0, 80)}...` 
                          : item.description
                        }
                      </p>
                    </div>
                    <div className="flex flex-col items-end space-y-1">
                      {item.isSpecial && (
                        <Badge variant="outline" className="text-xs bg-yellow-50 dark:bg-yellow-900/20">
                          <Star className="w-3 h-3 mr-1" />
                          Special
                        </Badge>
                      )}
                      {item.isVegetarian && (
                        <Badge variant="outline" className="text-xs bg-green-50 dark:bg-green-900/20">
                          🌱 Veg
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <div className="space-y-1">
                      <p className="text-lg font-semibold text-green-600 dark:text-green-400">
                        GH₵{item.price.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500 flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {item.preparationTime} mins
                      </p>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={item.isAvailable}
                        onCheckedChange={(checked) => handleToggleAvailability(item.id!, checked)}
                        data-testid={`switch-availability-${item.id}`}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditItem(item)}
                        data-testid={`button-edit-${item.id}`}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteMenuItemMutation.mutate(item.id!)}
                        disabled={deleteMenuItemMutation.isPending}
                        className="text-red-600 hover:text-red-700"
                        data-testid={`button-delete-${item.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-2 pt-2 border-t">
                    <div className="flex items-center text-xs text-gray-500">
                      {item.isAvailable ? (
                        <>
                          <Eye className="w-3 h-3 mr-1 text-green-500" />
                          Available
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3 h-3 mr-1 text-gray-400" />
                          Hidden
                        </>
                      )}
                    </div>
                    
                    <Badge variant="outline" className="text-xs">
                      {FOOD_CATEGORIES.find(cat => cat.value === item.category)?.label}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}