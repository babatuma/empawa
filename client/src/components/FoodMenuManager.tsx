import React, { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { usePOSCart } from '@/hooks/usePOSCart';
import { 
  ChefHat, 
  Plus, 
  Edit, 
  Trash2, 
  Camera, 
  Clock,
  DollarSign,
  Tag,
  Star,
  Users,
  Utensils,
  Coffee,
  Cookie,
  Eye,
  EyeOff
} from 'lucide-react';

interface FoodMenuItem {
  id: number;
  sellerId: number;
  name: string;
  description: string;
  category: 'main_dishes' | 'snacks' | 'beverages' | 'desserts' | 'breakfast';
  price: number;
  preparationTime: number; // in minutes
  imageUrl?: string;
  ingredients?: string[];
  isAvailable: boolean;
  isSpecial: boolean; // Featured/special dish
  spiceLevel?: 'mild' | 'medium' | 'hot' | 'very_hot';
  isVegetarian?: boolean;
  allergens?: string[];
  calories?: number;
  popularity: number; // Order count
  rating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

interface FoodMenuManagerProps {
  sellerId: number;
  isEditable?: boolean;
  displayMode?: 'grid' | 'list';
  showStats?: boolean;
  isPOSMode?: boolean; // Enable POS add-to-cart functionality
}

const FOOD_CATEGORIES = [
  { id: 'main_dishes', name: 'Main Dishes', icon: '🍛', description: 'Rice, banku, fufu, etc.' },
  { id: 'snacks', name: 'Snacks', icon: '🥙', description: 'Kelewele, bofrot, etc.' },
  { id: 'beverages', name: 'Beverages', icon: '🥤', description: 'Sobolo, fresh juices, etc.' },
  { id: 'desserts', name: 'Desserts', icon: '🍰', description: 'Sweet treats' },
  { id: 'breakfast', name: 'Breakfast', icon: '🍳', description: 'Waakye, porridge, etc.' },
];

const SPICE_LEVELS = [
  { id: 'mild', name: 'Mild', icon: '🌶️', color: 'text-green-600' },
  { id: 'medium', name: 'Medium', icon: '🌶️🌶️', color: 'text-yellow-600' },
  { id: 'hot', name: 'Hot', icon: '🌶️🌶️🌶️', color: 'text-orange-600' },
  { id: 'very_hot', name: 'Very Hot', icon: '🌶️🌶️🌶️🌶️', color: 'text-red-600' },
];

export function FoodMenuManager({ 
  sellerId, 
  isEditable = true, 
  displayMode = 'grid',
  showStats = true,
  isPOSMode = false
}: FoodMenuManagerProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingItem, setEditingItem] = useState<FoodMenuItem | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(displayMode);
  const { toast } = useToast();
  const { addItem } = usePOSCart(); // POS cart integration
  const queryClient = useQueryClient();

  // Form state for adding/editing menu items
  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    category: 'main_dishes' | 'snacks' | 'beverages' | 'desserts' | 'breakfast';
    price: string;
    preparationTime: string;
    imageUrl: string;
    ingredients: string;
    spiceLevel: 'mild' | 'medium' | 'hot' | 'very_hot';
    isVegetarian: boolean;
    allergens: string;
    calories: string;
    isSpecial: boolean;
  }>({
    name: '',
    description: '',
    category: 'main_dishes',
    price: '',
    preparationTime: '',
    imageUrl: '',
    ingredients: '',
    spiceLevel: 'mild',
    isVegetarian: false,
    allergens: '',
    calories: '',
    isSpecial: false
  });

  // Fetch menu items
  const { data: menuItems = [], isLoading, error } = useQuery<FoodMenuItem[]>({
    queryKey: ['/api/food/menu', sellerId],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Mock menu data for food sellers
  const mockMenuItems: FoodMenuItem[] = [
    {
      id: 1,
      sellerId: sellerId,
      name: "Special Jollof Rice",
      description: "Aromatic jollof rice with chicken, vegetables, and our special blend of spices",
      category: 'main_dishes',
      price: 25.00,
      preparationTime: 20,
      imageUrl: '🍛',
      ingredients: ['Rice', 'Chicken', 'Tomatoes', 'Onions', 'Spices'],
      isAvailable: true,
      isSpecial: true,
      spiceLevel: 'medium',
      isVegetarian: false,
      allergens: [],
      calories: 450,
      popularity: 89,
      rating: 4.8,
      reviewCount: 42,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 2,
      sellerId: sellerId,
      name: "Kelewele (Spiced Plantain)",
      description: "Crispy fried plantain cubes seasoned with ginger, chili, and traditional spices",
      category: 'snacks',
      price: 8.00,
      preparationTime: 10,
      imageUrl: '🍌',
      ingredients: ['Plantain', 'Ginger', 'Chili', 'Onion powder'],
      isAvailable: true,
      isSpecial: false,
      spiceLevel: 'hot',
      isVegetarian: true,
      allergens: [],
      calories: 180,
      popularity: 67,
      rating: 4.6,
      reviewCount: 28,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 3,
      sellerId: sellerId,
      name: "Fresh Sobolo",
      description: "Refreshing hibiscus drink with ginger, cucumber, and mint. Perfect for hot weather",
      category: 'beverages',
      price: 5.00,
      preparationTime: 5,
      imageUrl: '🥤',
      ingredients: ['Hibiscus leaves', 'Ginger', 'Cucumber', 'Mint'],
      isAvailable: true,
      isSpecial: false,
      spiceLevel: 'mild',
      isVegetarian: true,
      allergens: [],
      calories: 35,
      popularity: 123,
      rating: 4.9,
      reviewCount: 67,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  const displayItems = menuItems.length > 0 ? menuItems : mockMenuItems;

  // Filter items by category
  const filteredItems = React.useMemo(() => {
    if (selectedCategory === 'all') return displayItems;
    return displayItems.filter(item => item.category === selectedCategory);
  }, [displayItems, selectedCategory]);

  // Add/Update menu item mutation
  const menuItemMutation = useMutation({
    mutationFn: async (data: Partial<FoodMenuItem>) => {
      const endpoint = editingItem 
        ? `/api/food/menu/${editingItem.id}` 
        : '/api/food/menu';
      const method = editingItem ? 'PUT' : 'POST';
      
      return apiRequest(endpoint, method, {
        ...data,
        sellerId,
        price: parseFloat(data.price as any),
        preparationTime: parseInt(data.preparationTime as any),
        calories: data.calories ? parseInt(data.calories as any) : undefined,
        ingredients: typeof data.ingredients === 'string' 
          ? (data.ingredients as string).split(',').map(i => i.trim()).filter(Boolean)
          : data.ingredients,
        allergens: typeof data.allergens === 'string'
          ? (data.allergens as string).split(',').map(a => a.trim()).filter(Boolean)
          : data.allergens
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/food/menu'] });
      setShowAddDialog(false);
      setEditingItem(null);
      resetForm();
      toast({
        title: editingItem ? "Menu Updated" : "Menu Item Added",
        description: editingItem 
          ? "Your menu item has been updated successfully"
          : "New item added to your menu",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to save menu item. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Delete menu item mutation
  const deleteMutation = useMutation({
    mutationFn: async (itemId: number) => {
      return apiRequest(`/api/food/menu/${itemId}`, 'DELETE', {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/food/menu'] });
      toast({
        title: "Item Deleted",
        description: "Menu item has been removed from your menu",
      });
    }
  });

  // Toggle availability mutation
  const toggleAvailabilityMutation = useMutation({
    mutationFn: async ({ itemId, isAvailable }: { itemId: number, isAvailable: boolean }) => {
      return apiRequest(`/api/food/menu/${itemId}/availability`, 'PATCH', { isAvailable });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/food/menu'] });
    }
  });

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      category: 'main_dishes',
      price: '',
      preparationTime: '',
      imageUrl: '',
      ingredients: '',
      spiceLevel: 'mild',
      isVegetarian: false,
      allergens: '',
      calories: '',
      isSpecial: false
    });
  };

  const handleEdit = (item: FoodMenuItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description,
      category: item.category,
      price: item.price.toString(),
      preparationTime: item.preparationTime.toString(),
      imageUrl: item.imageUrl || '',
      ingredients: item.ingredients?.join(', ') || '',
      spiceLevel: item.spiceLevel || 'mild',
      isVegetarian: item.isVegetarian || false,
      allergens: item.allergens?.join(', ') || '',
      calories: item.calories?.toString() || '',
      isSpecial: item.isSpecial
    });
    setShowAddDialog(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Convert form data to proper types before sending
    const submitData = {
      ...formData,
      price: parseFloat(formData.price),
      preparationTime: parseInt(formData.preparationTime),
      calories: formData.calories ? parseInt(formData.calories) : undefined,
      ingredients: formData.ingredients.split(',').map(i => i.trim()).filter(Boolean),
      allergens: formData.allergens.split(',').map(a => a.trim()).filter(Boolean)
    };
    menuItemMutation.mutate(submitData);
  };

  // Add to cart handler for POS mode
  const handleAddToCart = (item: FoodMenuItem) => {
    if (!item.isAvailable) {
      toast({
        title: "Item Unavailable",
        description: `${item.name} is currently not available`,
        variant: "destructive"
      });
      return;
    }
    
    addItem({
      id: item.id,
      name: item.name,
      cashPrice: item.price,
      unitOfMeasure: 'per serving',
      category: item.category,
      isPerishable: false,
      description: item.description,
      sku: `FOOD-${item.id}`
    });
    
    toast({
      title: "Added to Cart! 🛒",
      description: `${item.name} - GH₵${item.price.toFixed(2)}`,
      duration: 2000,
    });
  };

  const MenuItemCard = ({ item }: { item: FoodMenuItem }) => (
    <Card 
      className={`group transition-all duration-200 ${
        !item.isAvailable ? 'opacity-60' : ''
      } ${item.isSpecial ? 'ring-2 ring-yellow-400' : ''} ${
        isPOSMode && item.isAvailable ? 'cursor-pointer hover:shadow-lg hover:ring-2 hover:ring-orange-300' : 'hover:shadow-md'
      }`}
      onClick={isPOSMode && item.isAvailable ? () => handleAddToCart(item) : undefined}
      data-testid={`menu-item-${item.id}`}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <div className="text-2xl">{item.imageUrl}</div>
              <div>
                <h3 className="font-semibold text-base leading-tight">{item.name}</h3>
                {item.isSpecial && (
                  <Badge className="mt-1 bg-yellow-500 text-white text-xs">
                    <Star className="w-3 h-3 mr-1" />
                    Special
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          {isEditable && (
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleEdit(item)}
                className="h-8 w-8 p-0"
                data-testid={`edit-item-${item.id}`}
              >
                <Edit className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => 
                  toggleAvailabilityMutation.mutate({
                    itemId: item.id,
                    isAvailable: !item.isAvailable
                  })
                }
                className="h-8 w-8 p-0"
                data-testid={`toggle-availability-${item.id}`}
              >
                {item.isAvailable ? (
                  <Eye className="w-4 h-4 text-green-600" />
                ) : (
                  <EyeOff className="w-4 h-4 text-gray-400" />
                )}
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>
        
        {/* Price and Time */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-xl font-bold text-green-600">GH₵{item.price.toFixed(2)}</span>
            <Badge variant="outline" className="text-xs">
              <Clock className="w-3 h-3 mr-1" />
              {item.preparationTime}min
            </Badge>
          </div>
          
          {item.spiceLevel && (
            <Badge variant="outline" className={`text-xs ${
              SPICE_LEVELS.find(s => s.id === item.spiceLevel)?.color
            }`}>
              {SPICE_LEVELS.find(s => s.id === item.spiceLevel)?.icon}
            </Badge>
          )}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1">
          {item.isVegetarian && (
            <Badge variant="secondary" className="text-xs bg-green-100 text-green-800">
              🌱 Vegetarian
            </Badge>
          )}
          {item.calories && (
            <Badge variant="secondary" className="text-xs">
              {item.calories} cal
            </Badge>
          )}
        </div>

        {/* Stats */}
        {showStats && (
          <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t">
            <div className="flex items-center space-x-2">
              <span className="flex items-center">
                <Star className="w-3 h-3 mr-1 text-yellow-500" />
                {item.rating}
              </span>
              <span className="flex items-center">
                <Users className="w-3 h-3 mr-1" />
                {item.popularity} orders
              </span>
            </div>
            <Badge variant={item.isAvailable ? "default" : "secondary"} className="text-xs">
              {item.isAvailable ? 'Available' : 'Unavailable'}
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <ChefHat className="w-8 h-8 text-orange-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Food Menu</h2>
            <p className="text-gray-600">Manage your restaurant menu items</p>
          </div>
        </div>
        
        {isEditable && (
          <Button 
            onClick={() => setShowAddDialog(true)}
            className="bg-orange-600 hover:bg-orange-700"
            data-testid="add-menu-item"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Item
          </Button>
        )}
      </div>

      {/* Categories Filter */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2">
        <Button
          variant={selectedCategory === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedCategory('all')}
          className="whitespace-nowrap"
          data-testid="category-all"
        >
          <Utensils className="w-4 h-4 mr-1" />
          All Items
        </Button>
        {FOOD_CATEGORIES.map((category) => (
          <Button
            key={category.id}
            variant={selectedCategory === category.id ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedCategory(category.id)}
            className="whitespace-nowrap"
            data-testid={`category-${category.id}`}
          >
            <span className="mr-1">{category.icon}</span>
            {category.name}
          </Button>
        ))}
      </div>

      {/* Menu Grid/List */}
      <div className={`grid gap-4 ${
        viewMode === 'grid' 
          ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' 
          : 'grid-cols-1'
      }`}>
        {filteredItems.map((item) => (
          <MenuItemCard key={item.id} item={item} />
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-12">
          <ChefHat className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No menu items</h3>
          <p className="text-gray-500 mb-4">
            {selectedCategory === 'all' 
              ? "Start building your menu by adding your first item"
              : `No items in the ${FOOD_CATEGORIES.find(c => c.id === selectedCategory)?.name} category`
            }
          </p>
          {isEditable && selectedCategory === 'all' && (
            <Button onClick={() => setShowAddDialog(true)} variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Add First Item
            </Button>
          )}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
            </DialogTitle>
            <DialogDescription>
              Create a delicious menu item with photo, description, and pricing
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Basic Info */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Dish Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Special Jollof Rice"
                    required
                    data-testid="input-name"
                  />
                </div>
                
                <div>
                  <Label htmlFor="category">Category *</Label>
                  <Select 
                    value={formData.category} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, category: value as any }))}
                  >
                    <SelectTrigger data-testid="select-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FOOD_CATEGORIES.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.icon} {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="price">Price (GH₵) *</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                      placeholder="25.00"
                      required
                      data-testid="input-price"
                    />
                  </div>
                  <div>
                    <Label htmlFor="preparationTime">Prep Time (min) *</Label>
                    <Input
                      id="preparationTime"
                      type="number"
                      value={formData.preparationTime}
                      onChange={(e) => setFormData(prev => ({ ...prev, preparationTime: e.target.value }))}
                      placeholder="20"
                      required
                      data-testid="input-prep-time"
                    />
                  </div>
                </div>
              </div>
              
              {/* Photo & Details */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="imageUrl">Photo/Emoji</Label>
                  <Input
                    id="imageUrl"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
                    placeholder="🍛 or image URL"
                    data-testid="input-image"
                  />
                  <p className="text-xs text-gray-500 mt-1">Use emoji or image URL</p>
                </div>
                
                <div>
                  <Label htmlFor="spiceLevel">Spice Level</Label>
                  <Select 
                    value={formData.spiceLevel} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, spiceLevel: value as any }))}
                  >
                    <SelectTrigger data-testid="select-spice">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SPICE_LEVELS.map((level) => (
                        <SelectItem key={level.id} value={level.id}>
                          {level.icon} {level.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="calories">Calories</Label>
                    <Input
                      id="calories"
                      type="number"
                      value={formData.calories}
                      onChange={(e) => setFormData(prev => ({ ...prev, calories: e.target.value }))}
                      placeholder="450"
                      data-testid="input-calories"
                    />
                  </div>
                  <div className="flex items-center space-x-4 pt-6">
                    <label className="flex items-center space-x-2 text-sm">
                      <input
                        type="checkbox"
                        checked={formData.isVegetarian}
                        onChange={(e) => setFormData(prev => ({ ...prev, isVegetarian: e.target.checked }))}
                        data-testid="checkbox-vegetarian"
                      />
                      <span>🌱 Vegetarian</span>
                    </label>
                    <label className="flex items-center space-x-2 text-sm">
                      <input
                        type="checkbox"
                        checked={formData.isSpecial}
                        onChange={(e) => setFormData(prev => ({ ...prev, isSpecial: e.target.checked }))}
                        data-testid="checkbox-special"
                      />
                      <span>⭐ Special</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Description */}
            <div>
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe your delicious dish..."
                rows={3}
                required
                data-testid="textarea-description"
              />
            </div>
            
            {/* Ingredients & Allergens */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="ingredients">Ingredients</Label>
                <Input
                  id="ingredients"
                  value={formData.ingredients}
                  onChange={(e) => setFormData(prev => ({ ...prev, ingredients: e.target.value }))}
                  placeholder="Rice, Chicken, Tomatoes, Spices"
                  data-testid="input-ingredients"
                />
                <p className="text-xs text-gray-500 mt-1">Separate with commas</p>
              </div>
              <div>
                <Label htmlFor="allergens">Allergens</Label>
                <Input
                  id="allergens"
                  value={formData.allergens}
                  onChange={(e) => setFormData(prev => ({ ...prev, allergens: e.target.value }))}
                  placeholder="Nuts, Dairy"
                  data-testid="input-allergens"
                />
                <p className="text-xs text-gray-500 mt-1">Common allergens</p>
              </div>
            </div>
            
            {/* Submit Buttons */}
            <div className="flex justify-end space-x-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => {
                  setShowAddDialog(false);
                  setEditingItem(null);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={menuItemMutation.isPending}
                className="bg-orange-600 hover:bg-orange-700"
                data-testid="submit-menu-item"
              >
                {menuItemMutation.isPending ? 'Saving...' : editingItem ? 'Update Item' : 'Add Item'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}