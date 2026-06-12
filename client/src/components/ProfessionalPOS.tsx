import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Search, Plus, Minus, ShoppingCart, Heart, Package2, Grid3X3, List, UserPlus, Phone, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { usePOSCart } from '@/hooks/usePOSCart';
import { useQuery } from '@tanstack/react-query';
import { PaymentConfirmationModal } from './PaymentConfirmationModal';
import { normalizeGhanaPhone, formatGhanaPhone } from '@shared/phone';

interface PosProduct {
  id: number;
  sellerId: number;
  name: string;
  description: string;
  sku: string;
  cashPrice: number;
  creditPrice: number;
  unitOfMeasure: string;
  category: string;
  isPerishable: boolean;
  inventory?: {
    currentStock: number;
    lowStockThreshold: number;
    locationCashPrice?: number;
    locationCreditPrice?: number;
    locationName: string;
  };
}

interface ProfessionalPOSProps {
  onProductSelect?: (product: PosProduct, quantity: number, priceType: 'cash' | 'credit') => void;
}

export function ProfessionalPOS({ onProductSelect }: ProfessionalPOSProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedLocation, setSelectedLocation] = useState('Makola Market');
  const [customerPhone, setCustomerPhone] = useState('');
  const [lookupState, setLookupState] = useState<'idle' | 'searching' | 'found' | 'multiple' | 'not_found'>('idle');
  const [foundCustomers, setFoundCustomers] = useState<any[]>([]);
  const [showNewCustomerForm, setShowNewCustomerForm] = useState(false);
  const [newCustomerData, setNewCustomerData] = useState({
    name: '',
    phone: '',
    idNumber: ''
  });
  
  const { toast } = useToast();
  const { 
    addItem, 
    cartItems, 
    totalItems, 
    subtotal, 
    hasItems,
    hasCreditItems,
    canCheckout, 
    clearCart,
    removeItem,
    updateQuantity,
    currentCustomer,
    setCustomer,
    clearCustomer,
    prepareTransaction
  } = usePOSCart();

  const { data: products = [], isLoading } = useQuery<PosProduct[]>({
    queryKey: ['/api/pos/products'],
    enabled: true,
  });

  const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

  const filters = [
    { label: 'All', color: 'bg-green-100 text-green-800 border-green-200' },
    { label: 'Favorites', color: 'bg-pink-100 text-pink-800 border-pink-200' },
    { label: 'Food', color: 'bg-blue-100 text-blue-800 border-blue-200' },
    { label: 'Household', color: 'bg-purple-100 text-purple-800 border-purple-200' },
    { label: 'Low Stock', color: 'bg-orange-100 text-orange-800 border-orange-200' },
  ];

  const filteredProducts = products.filter((product: PosProduct) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = activeFilter === 'All' || 
                         (activeFilter === 'Food' && product.category.toLowerCase().includes('food')) ||
                         (activeFilter === 'Household' && product.category.toLowerCase().includes('household')) ||
                         (activeFilter === 'Low Stock' && product.inventory?.currentStock !== undefined && product.inventory?.lowStockThreshold !== undefined && product.inventory.currentStock <= product.inventory.lowStockThreshold);
    return matchesSearch && matchesFilter;
  });

  const handleAddToCart = (product: PosProduct, quantity: number = 1) => {
    addItem({
      id: product.id,
      name: product.name,
      description: product.description,
      sku: product.sku,
      cashPrice: product.inventory?.locationCashPrice || product.cashPrice,
      creditPrice: product.inventory?.locationCreditPrice || product.creditPrice,
      unitOfMeasure: product.unitOfMeasure,
      category: product.category,
      isPerishable: product.isPerishable,
    }, quantity, 'cash');
    
    toast({
      title: "Added to Cart",
      description: `${product.name} added to current order`,
      duration: 1500,
    });
  };

  const [showCheckoutFlow, setShowCheckoutFlow] = useState(false);

  const saleData = useMemo(() => {
    const productNames = cartItems.map(item => item.name).join(', ');
    return {
      customerName: currentCustomer?.name || 'Walk-in Customer',
      customerPhone: currentCustomer?.phone || '',
      amount: subtotal,
      productName: productNames,
      paymentType: undefined as any, // Let modal handle method selection
      description: `${cartItems.length} items - ${productNames}`
    };
  }, [currentCustomer?.name, currentCustomer?.phone, subtotal, cartItems]);

  const handlePaymentConfirmed = (paymentDetails: any) => {
    clearCart();
    setShowCheckoutFlow(false);
    toast({
      title: "Sale Complete!",
      description: `Transaction successful - ${formatCurrency(subtotal)}`,
    });
  };

  const handlePhoneLookup = async (phoneInput: string) => {
    setCustomerPhone(phoneInput);
    
    if (!phoneInput.trim()) {
      setLookupState('idle');
      setFoundCustomers([]);
      return;
    }

    // Normalize phone number
    const normalized = normalizeGhanaPhone(phoneInput);
    if (!normalized.valid) {
      setLookupState('idle');
      return;
    }

    setLookupState('searching');

    // Simulate API call - in production this would be a real customer lookup
    try {
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
      
      // Mock customer database - in production this would search real customers
      const mockCustomers = [
        { id: 1, name: 'Akosua Mensah', phone: '+233244123456', trustScore: 8.5, lastSeen: '2 days ago' },
        { id: 2, name: 'Kwame Osei', phone: '+233201234567', trustScore: 7.2, lastSeen: '1 week ago' },
        { id: 3, name: 'Fatima Ibrahim', phone: '+233555666777', trustScore: 3.1, lastSeen: '3 days ago' },
        // Duplicate example for testing multiple matches
        { id: 4, name: 'Kwame Osei', phone: '+233201234567', trustScore: 6.8, lastSeen: '2 weeks ago' },
        { id: 5, name: 'Ama Serwaa', phone: '+233242345678', trustScore: 9.1, lastSeen: '1 day ago' },
      ];

      // Find customers by phone
      const matches = mockCustomers.filter(customer => customer.phone === normalized.e164);
      
      if (matches.length === 0) {
        setLookupState('not_found');
        setFoundCustomers([]);
        
        // Emit analytics event for Empawa flywheel
        console.log('📊 Customer lookup - not found:', {
          phoneHash: normalized.e164.replace(/\d/g, 'X'), // Privacy
          sellerId: 2, // Current seller
          timestamp: new Date().toISOString(),
          channel: 'pos'
        });
        
      } else if (matches.length === 1) {
        setLookupState('found');
        setFoundCustomers(matches);
        
        // Emit analytics event
        console.log('📊 Customer lookup - found:', {
          customerId: matches[0].id,
          trustScore: matches[0].trustScore,
          sellerId: 2,
          timestamp: new Date().toISOString()
        });
        
      } else {
        setLookupState('multiple');
        setFoundCustomers(matches);
        
        // Emit analytics event for duplicate detection
        console.log('📊 Customer lookup - duplicates found:', {
          phoneHash: normalized.e164.replace(/\d/g, 'X'),
          duplicateCount: matches.length,
          sellerId: 2,
          timestamp: new Date().toISOString()
        });
      }
      
    } catch (error) {
      console.error('Customer lookup failed:', error);
      setLookupState('idle');
      toast({
        title: "Lookup Failed",
        description: "Could not search customers. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleNewCustomerSubmit = () => {
    if (!newCustomerData.name.trim() || !newCustomerData.phone.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter customer name and phone number",
        variant: "destructive",
      });
      return;
    }

    // Validate Ghana phone number format
    const phoneRegex = /^\+233[0-9]{9}$/;
    if (!phoneRegex.test(newCustomerData.phone)) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid Ghana phone number (+233xxxxxxxxx)",
        variant: "destructive",
      });
      return;
    }

    // Create new customer with initial credit assessment
    const newCustomer = {
      id: Date.now(), // Simple ID generation
      name: newCustomerData.name.trim(),
      phone: newCustomerData.phone.trim(),
      idNumber: newCustomerData.idNumber.trim(),
      trustScore: 2.5, // New customers start with low trust score
      creditLimit: 50, // GHS 50 initial credit limit
      isNewCustomer: true
    };

    setCustomer(newCustomer);
    setShowNewCustomerForm(false);
    setNewCustomerData({ name: '', phone: '', idNumber: '' });
    
    toast({
      title: "New Customer Registered",
      description: `${newCustomer.name} added with initial credit limit of GHS ${newCustomer.creditLimit}`,
      duration: 4000,
    });
  };

  return (
    <div className="h-screen bg-white flex">
      {/* Clean Professional Header */}
      <div className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 px-6 py-3 z-50">
        <div className="flex items-center justify-between">
          {/* Left: Branding + Search */}
          <div className="flex items-center gap-8 flex-1">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-md flex items-center justify-center">
                <span className="text-white font-semibold text-sm">E</span>
              </div>
              <span className="text-lg font-medium text-gray-900">POS</span>
            </div>
            
            {/* Prominent Search Bar */}
            <div className="flex-1 max-w-lg relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search products by name or scan barcode..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border-2 border-gray-200 rounded-lg text-base focus:outline-none focus:border-blue-500 focus:ring-0"
                data-testid="input-search-products"
              />
            </div>
          </div>

          {/* Right: Location + User */}
          <div className="flex items-center gap-6">
            <select 
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="bg-white border-2 border-gray-200 rounded-lg px-4 py-2 text-sm font-medium focus:outline-none focus:border-blue-500"
            >
              <option>Makola Market</option>
              <option>Kaneshie Market</option>
              <option>Kejetia Market</option>
            </select>
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white font-semibold text-sm">AS</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 pt-20">
        {/* Left Panel: Product Catalog */}
        <div className="flex-1 px-6 py-4">
          {/* Product Catalog Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Package2 className="w-5 h-5 text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-900">Product Catalog</h2>
              <Badge variant="secondary" className="bg-gray-100 text-gray-600">
                {filteredProducts.length} products available
              </Badge>
            </div>
            
            {/* View Toggle */}
            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode('grid')}
                className={`h-8 px-3 ${viewMode === 'grid' ? 'bg-white shadow-sm' : ''}`}
              >
                <Grid3X3 className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode('list')}
                className={`h-8 px-3 ${viewMode === 'list' ? 'bg-white shadow-sm' : ''}`}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex gap-2 mb-6 overflow-x-auto">
            {filters.map((filter) => (
              <Button
                key={filter.label}
                variant="outline"
                size="sm"
                onClick={() => setActiveFilter(filter.label)}
                className={`
                  whitespace-nowrap border rounded-full px-4 py-2 text-sm font-medium
                  ${activeFilter === filter.label 
                    ? filter.color + ' border-current'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                  }
                `}
                data-testid={`filter-${filter.label.toLowerCase()}`}
              >
                {filter.label}
              </Button>
            ))}
          </div>

          {/* Products Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg p-4 border border-gray-200">
                  <div className="animate-pulse">
                    <div className="h-32 bg-gray-200 rounded-lg mb-3"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <Card key={product.id} className="bg-white border-2 border-gray-100 hover:border-blue-200 hover:shadow-sm transition-all">
                  <CardContent className="p-5">
                    {/* Product Image Placeholder */}
                    <div className="h-28 bg-gray-50 rounded-md mb-4 flex items-center justify-center">
                      <Package2 className="w-8 h-8 text-gray-300" />
                    </div>
                    
                    {/* Product Details */}
                    <div className="space-y-3">
                      <h3 className="font-medium text-gray-900 text-base line-clamp-2">
                        {product.name}
                      </h3>
                      <div className="flex items-center justify-between">
                        <span className="text-xl font-semibold text-gray-900">
                          {formatCurrency(product.inventory?.locationCashPrice || product.cashPrice)}
                        </span>
                        <Badge variant="secondary" className="bg-gray-100 text-gray-600 text-xs">
                          {product.inventory?.currentStock || 0} left
                        </Badge>
                      </div>
                    </div>
                    
                    {/* Large Touch-Friendly Add Button */}
                    <div className="mt-4">
                      <Button
                        size="lg"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg"
                        onClick={() => handleAddToCart(product)}
                        data-testid={`button-add-product-${product.id}`}
                      >
                        Add to Cart
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {filteredProducts.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <Package2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
              <p className="text-gray-500">Try adjusting your search or filters</p>
            </div>
          )}
        </div>

        {/* Modern Professional Cart Sidebar */}
        <div className="w-96 bg-white border-l border-gray-200 flex flex-col">
          {/* Cart Header */}
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              Current Transaction
              <span className="ml-auto text-sm text-gray-500">{totalItems} items</span>
            </h2>
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto">
            {cartItems.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No items in cart</p>
                <p className="text-sm">Add products to start transaction</p>
              </div>
            ) : (
              <div className="p-4 space-y-3">
                {cartItems.map((item, index) => (
                  <div key={`${item.productId}-${index}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{item.name}</h4>
                      <p className="text-sm text-gray-600">{formatCurrency(item.selectedPrice)} each</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.productId, item.priceType, Math.max(1, item.quantity - 1))}
                        className="w-8 h-8 rounded-full bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                        data-testid={`button-decrease-${item.productId}`}
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center font-medium" data-testid={`text-quantity-${item.productId}`}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.priceType, item.quantity + 1)}
                        className="w-8 h-8 rounded-full bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                        data-testid={`button-increase-${item.productId}`}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Modern Customer Section */}
          {cartItems.length > 0 && (
            <div className="p-6 border-t border-gray-100 bg-gray-50">
              {/* Phone-First Customer Lookup */}
              {!currentCustomer && (
                <div className="mb-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <Phone className="w-4 h-4" />
                      Customer Phone Number
                    </div>
                    
                    <div className="relative">
                      <Input
                        placeholder="0XX XXX XXXX or +233 XX XXX XXXX"
                        value={customerPhone}
                        onChange={(e) => handlePhoneLookup(e.target.value)}
                        className="pr-16"
                        data-testid="input-customer-phone"
                      />
                      {lookupState === 'searching' && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          <div className="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
                        </div>
                      )}
                    </div>

                    {/* Lookup Results */}
                    {lookupState === 'found' && foundCustomers.length === 1 && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-green-900">{foundCustomers[0].name}</p>
                            <p className="text-sm text-green-700">{formatGhanaPhone(foundCustomers[0].phone)}</p>
                            <p className="text-xs text-green-600">Trust Score: {foundCustomers[0].trustScore}/10</p>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => setCustomer(foundCustomers[0])}
                            className="bg-green-600 hover:bg-green-700"
                            data-testid="button-select-found-customer"
                          >
                            Select
                          </Button>
                        </div>
                      </div>
                    )}

                    {lookupState === 'multiple' && foundCustomers.length > 1 && (
                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <Users className="w-4 h-4 text-amber-600" />
                          <span className="text-sm font-medium text-amber-900">Multiple customers found</span>
                        </div>
                        <div className="space-y-2">
                          {foundCustomers.map((customer, index) => (
                            <div key={index} className="flex items-center justify-between bg-white p-2 rounded border">
                              <div>
                                <p className="text-sm font-medium">{customer.name}</p>
                                <p className="text-xs text-gray-600">Score: {customer.trustScore}/10</p>
                              </div>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setCustomer(customer)}
                                data-testid={`button-select-customer-${index}`}
                              >
                                Select
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {lookupState === 'not_found' && customerPhone && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <div className="text-center">
                          <p className="text-sm font-medium text-blue-900">Customer not found</p>
                          <p className="text-xs text-blue-700 mb-2">
                            {formatGhanaPhone(normalizeGhanaPhone(customerPhone).e164)} is not registered
                          </p>
                          <Button
                            size="sm"
                            onClick={() => {
                              setNewCustomerData(prev => ({ 
                                ...prev, 
                                phone: normalizeGhanaPhone(customerPhone).e164 
                              }));
                              setShowNewCustomerForm(true);
                            }}
                            className="bg-blue-600 hover:bg-blue-700"
                            data-testid="button-register-new-customer"
                          >
                            Register New Customer
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Customer Info - Modern Style */}
              {currentCustomer && (
                <div className="mb-4 p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-gray-900">{currentCustomer.name}</p>
                      <p className="text-sm text-gray-600">{currentCustomer.phone}</p>
                      {currentCustomer.trustScore && (
                        <p className="text-xs text-green-600 mt-1">
                          Trust Score: {currentCustomer.trustScore}/10
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => clearCustomer()}
                      className="px-3 py-1 text-sm bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 font-medium"
                      data-testid="button-change-customer"
                    >
                      Change
                    </button>
                  </div>
                </div>
              )}
              
              <div className="space-y-2 mb-4">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-900">Total:</span>
                  <span className="text-2xl font-bold text-green-600" data-testid="text-total">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
              </div>
              
              <button
                onClick={() => setShowCheckoutFlow(true)}
                disabled={!canCheckout}
                className="w-full bg-green-600 text-white py-4 px-4 rounded-xl font-semibold hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all shadow-lg"
                data-testid="button-proceed-payment"
              >
                Proceed to Payment
                <span className="ml-2 text-green-100">GH₵{subtotal.toFixed(2)}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* New Customer Registration Dialog */}
      <Dialog open={showNewCustomerForm} onOpenChange={setShowNewCustomerForm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-green-600" />
              Register New Customer
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="customer-name">Full Name *</Label>
              <Input
                id="customer-name"
                placeholder="Enter customer's full name"
                value={newCustomerData.name}
                onChange={(e) => setNewCustomerData(prev => ({ ...prev, name: e.target.value }))}
                data-testid="input-customer-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-phone">Phone Number *</Label>
              <Input
                id="customer-phone"
                placeholder="+233244123456"
                value={newCustomerData.phone}
                onChange={(e) => setNewCustomerData(prev => ({ ...prev, phone: e.target.value }))}
                data-testid="input-customer-phone"
              />
              <p className="text-xs text-gray-500">Ghana format: +233xxxxxxxxx</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-id">Ghana Card ID (Optional)</Label>
              <Input
                id="customer-id"
                placeholder="GHA-123456789-1"
                value={newCustomerData.idNumber}
                onChange={(e) => setNewCustomerData(prev => ({ ...prev, idNumber: e.target.value }))}
                data-testid="input-customer-id"
              />
              <p className="text-xs text-gray-500">For enhanced credit assessment</p>
            </div>

            <div className="bg-amber-50 p-3 rounded-lg">
              <div className="text-sm">
                <p className="font-medium text-amber-800 mb-1">Initial Credit Assessment:</p>
                <p className="text-amber-700">• Trust Score: 2.5/10 (New Customer)</p>
                <p className="text-amber-700">• Credit Limit: GHS 50</p>
                <p className="text-amber-700">• Terms: Cash preferred for first transactions</p>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowNewCustomerForm(false);
                setNewCustomerData({ name: '', phone: '', idNumber: '' });
              }}
              data-testid="button-cancel-customer"
            >
              Cancel
            </Button>
            <Button
              onClick={handleNewCustomerSubmit}
              className="bg-green-600 hover:bg-green-700"
              data-testid="button-register-customer"
            >
              Register Customer
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Sophisticated Restaurant Payment System */}
      <PaymentConfirmationModal
        isOpen={showCheckoutFlow}
        onClose={() => setShowCheckoutFlow(false)}
        saleData={saleData}
        onPaymentConfirmed={handlePaymentConfirmed}
      />
    </div>
  );
}