import React, { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { 
  ShoppingCart, 
  MapPin, 
  Cloud, 
  Plus, 
  X,
  ArrowLeft,
  Navigation,
  Clock,
  CheckCircle,
  AlertTriangle,
  Edit,
  Users,
  Receipt
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { useQuery } from '@tanstack/react-query';

export default function PreShoppingFlow() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [shoppingList, setShoppingList] = useState<string[]>(['Rice', 'Gari']);
  const [newItem, setNewItem] = useState('');
  
  // Check for active reference codes for Pre-Market flow
  const { data: referenceCodes = [] } = useQuery<any[]>({
    queryKey: ['/api/reference-transactions/buyer'],
    enabled: !!user
  });
  
  const hasActiveCodes = (referenceCodes || []).filter((code: any) => 
    ['pending', 'contacted', 'negotiating'].includes(code.status) && 
    new Date(code.expiresAt) > new Date()
  ).length > 0;

  // Transport optimization data
  const routeOptimization = {
    bestRoute: 'Kaneshie → Makola',
    totalCost: 45.20,
    travelTime: '35 minutes',
    savings: 8.50,
    alternativeRoute: 'Kejetia → Kumasi Central',
    alternativeCost: 52.80
  };

  // Weather data
  const weatherInfo = {
    current: '28°C, Sunny',
    forecast: 'Rain at 2PM',
    recommendation: 'Shop before noon',
    icon: '☀️'
  };

  const addItem = () => {
    if (newItem.trim() && !shoppingList.includes(newItem.trim())) {
      setShoppingList([...shoppingList, newItem.trim()]);
      setNewItem('');
    }
  };

  const removeItem = (item: string) => {
    setShoppingList(shoppingList.filter(i => i !== item));
  };

  const startShoppingTrip = () => {
    toast({
      title: "🗺️ Trip started!",
      description: `Navigate to ${routeOptimization.bestRoute.split(' → ')[0]} first`
    });
    setLocation('/at-market');
  };

  const adjustList = () => {
    setStep(1);
    toast({
      title: "📝 Adjusting list",
      description: "Add or remove items as needed"
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-green-500 text-white p-4">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-white hover:bg-white/20 p-2"
              onClick={() => setLocation('/instant-buyer-home')}
              data-testid="back-home"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">Smart Shopping</h1>
              <p className="text-blue-100 text-sm">Plan your trip efficiently</p>
            </div>
          </div>
        </div>

        {/* Step 1: Full-Screen Shopping List */}
        {step === 1 && (
          <div className="bg-white p-4">
            <div className="max-w-md mx-auto">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <div className="text-2xl">🛍️</div>
                Browse & Add Items
              </h2>
              
              {/* Ghana Food Categories */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <Card className="border border-blue-200 bg-blue-50 cursor-pointer hover:bg-blue-100 transition-all">
                  <CardContent className="p-3 text-center">
                    <div className="text-2xl mb-1">🌾</div>
                    <div className="text-sm font-semibold">Staples</div>
                    <div className="text-xs text-gray-600">Rice, Gari, Yam</div>
                  </CardContent>
                </Card>
                
                <Card className="border border-green-200 bg-green-50 cursor-pointer hover:bg-green-100 transition-all">
                  <CardContent className="p-3 text-center">
                    <div className="text-2xl mb-1">🥬</div>
                    <div className="text-sm font-semibold">Vegetables</div>
                    <div className="text-xs text-gray-600">Tomato, Plantain</div>
                  </CardContent>
                </Card>
                
                <Card className="border border-red-200 bg-red-50 cursor-pointer hover:bg-red-100 transition-all">
                  <CardContent className="p-3 text-center">
                    <div className="text-2xl mb-1">🍖</div>
                    <div className="text-sm font-semibold">Proteins</div>
                    <div className="text-xs text-gray-600">Fish, Chicken</div>
                  </CardContent>
                </Card>
                
                <Card className="border border-orange-200 bg-orange-50 cursor-pointer hover:bg-orange-100 transition-all">
                  <CardContent className="p-3 text-center">
                    <div className="text-2xl mb-1">🌶️</div>
                    <div className="text-sm font-semibold">Spices</div>
                    <div className="text-xs text-gray-600">Pepper, Ginger</div>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Add Popular Items */}
              <div className="space-y-2">
                <h3 className="font-semibold text-gray-800 mb-2">Popular Items</h3>
                {['Rice (1kg)', 'Gari (2kg)', 'Plantain (bunch)', 'Tomatoes (3kg)', 'Onions (1kg)', 'Palm Oil (1L)'].map((item) => (
                  <Card 
                    key={item} 
                    className="border border-gray-200 hover:border-blue-300 cursor-pointer transition-all"
                    onClick={() => {
                      if (!shoppingList.includes(item)) {
                        setShoppingList([...shoppingList, item]);
                        toast({
                          title: "✅ Added to cart",
                          description: `${item} added to your shopping list`
                        });
                      }
                    }}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="text-lg">
                            {item.includes('Rice') ? '🌾' : 
                             item.includes('Gari') ? '🌾' :
                             item.includes('Plantain') ? '🍌' :
                             item.includes('Tomatoes') ? '🍅' :
                             item.includes('Onions') ? '🧅' : '🛢️'}
                          </div>
                          <div>
                            <div className="font-medium text-sm">{item}</div>
                            <div className="text-xs text-gray-600">Avg: ₵{(Math.random() * 15 + 5).toFixed(2)}</div>
                          </div>
                        </div>
                        <Plus className="w-4 h-4 text-blue-500" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Manual Add */}
              <div className="mt-4">
                <h3 className="font-semibold text-gray-800 mb-2">Add Custom Item</h3>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter item name..."
                    value={newItem}
                    onChange={(e) => setNewItem(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addItem()}
                    className="flex-1"
                    data-testid="new-item-input"
                  />
                  <Button 
                    onClick={addItem}
                    className="bg-blue-500 hover:bg-blue-600"
                    data-testid="add-item"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            
            {/* Shopping Cart Section */}
            <div className="mt-6 bg-gray-50 rounded-lg p-4">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-green-500" />
                Your Shopping Cart
                <Badge className="bg-green-500 text-white ml-2">{shoppingList.length} items</Badge>
              </h2>

              {/* Cart Items */}
              <div className="space-y-3 mb-6">
                {shoppingList.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Your cart is empty</p>
                    <p className="text-sm">Add items from the left panel</p>
                  </div>
                ) : (
                  shoppingList.map((item, index) => (
                    <Card key={index} className="border border-gray-200 bg-white">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="text-2xl">
                              {item.includes('Rice') ? '🌾' : 
                               item.includes('Gari') ? '🌾' :
                               item.includes('Plantain') ? '🍌' :
                               item.includes('Tomatoes') ? '🍅' :
                               item.includes('Onions') ? '🧅' : '🛍️'}
                            </div>
                            <div>
                              <div className="font-medium">{item}</div>
                              <div className="text-sm text-gray-600">Est: ₵{(Math.random() * 15 + 5).toFixed(2)}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-2 border rounded-lg">
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">-</Button>
                              <span className="text-sm font-medium w-8 text-center">1</span>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">+</Button>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeItem(item)}
                              className="text-red-500 hover:text-red-700 p-1"
                              data-testid={`remove-${item.toLowerCase()}`}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>

              {/* Cart Summary */}
              {shoppingList.length > 0 && (
                <Card className="border-2 border-green-200 bg-green-50 mb-4">
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-green-800 mb-3">Cart Summary</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Subtotal ({shoppingList.length} items)</span>
                        <span>₵{(shoppingList.length * 8.5).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Transport Cost</span>
                        <span>₵{routeOptimization.totalCost}</span>
                      </div>
                      <div className="border-t border-green-200 pt-2 flex justify-between font-bold text-green-800">
                        <span>Total Estimate</span>
                        <span>₵{(shoppingList.length * 8.5 + routeOptimization.totalCost).toFixed(2)}</span>
                      </div>
                      <div className="text-xs text-green-600">
                        💰 Potential savings: ₵{routeOptimization.savings}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Action Buttons */}
              <div className="space-y-3">
                <Button 
                  className="w-full h-12 text-lg bg-green-500 hover:bg-green-600"
                  onClick={() => setStep(2)}
                  disabled={shoppingList.length === 0}
                  data-testid="optimize-route"
                >
                  <Navigation className="w-5 h-5 mr-2" />
                  Optimize Route & Go Shopping
                </Button>
                
                {shoppingList.length > 0 && (
                  <Button 
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      toast({
                        title: "📱 List shared",
                        description: "Shopping list shared with your family"
                      });
                    }}
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Share with Family
                  </Button>
                )}
              </div>
            </div>
            </div>
          </div>
        )}

        {/* Step 2: Transport Optimization + Weather */}
        {step === 2 && (
          <div className="p-6 space-y-6">
            
            {/* Best Route Card */}
            <Card className="border-2 border-green-200 bg-green-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-800">
                  <Navigation className="w-5 h-5" />
                  Optimal Route
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-700 mb-1">
                      {routeOptimization.bestRoute}
                    </p>
                    <p className="text-green-600">Total cost: ₵{routeOptimization.totalCost}</p>
                    <p className="text-sm text-green-600">{routeOptimization.travelTime} travel time</p>
                  </div>
                  
                  <div className="bg-white rounded-lg p-3 border border-green-200">
                    <p className="text-sm font-medium text-green-800">💰 You save ₵{routeOptimization.savings}</p>
                    <p className="text-xs text-green-600">
                      vs. {routeOptimization.alternativeRoute} (₵{routeOptimization.alternativeCost})
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Weather Check Card */}
            <Card className="border-2 border-orange-200 bg-orange-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-800">
                  <Cloud className="w-5 h-5" />
                  Weather Alert
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center space-y-2">
                  <div className="text-4xl">{weatherInfo.icon}</div>
                  <p className="font-semibold text-orange-800">
                    {weatherInfo.current}
                  </p>
                  <div className="bg-white rounded-lg p-3 border border-orange-200">
                    <div className="flex items-center gap-2 justify-center">
                      <AlertTriangle className="w-4 h-4 text-orange-600" />
                      <span className="font-medium text-orange-800">{weatherInfo.forecast}</span>
                    </div>
                    <p className="text-sm text-orange-700 mt-1">
                      💡 {weatherInfo.recommendation}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Shopping List Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-gray-600">Shopping List ({shoppingList.length} items)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {shoppingList.map((item, index) => (
                    <Badge key={index} variant="secondary" className="text-sm">
                      {item}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button 
                className="w-full h-16 text-xl bg-green-500 hover:bg-green-600 font-semibold"
                onClick={startShoppingTrip}
                data-testid="start-shopping-trip"
              >
                <CheckCircle className="w-6 h-6 mr-3" />
                Start Shopping Trip
              </Button>
              
              {/* PRE-MARKET FLOW: Reference Code Access for Trip Planning */}
              {hasActiveCodes && user && (
                <Link href="/reference-codes">
                  <Button
                    className="w-full h-12 bg-purple-600 hover:bg-purple-700 text-white"
                    data-testid="button-prep-reference-codes"
                  >
                    <Receipt className="w-4 h-4 mr-2" />
                    Review My Reference Codes
                  </Button>
                </Link>
              )}
              
              <Button 
                variant="outline" 
                className="w-full h-12 border-2"
                onClick={adjustList}
                data-testid="adjust-list"
              >
                <Edit className="w-4 h-4 mr-2" />
                Adjust List
              </Button>
            </div>

            {/* Time Recommendation */}
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4 text-center">
                <Clock className="w-5 h-5 mx-auto text-blue-500 mb-2" />
                <p className="text-sm font-medium text-blue-800">
                  Best time to shop: Now - 11:30 AM
                </p>
                <p className="text-xs text-blue-600">Beat the rain and crowds!</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}