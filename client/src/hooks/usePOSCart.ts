import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

export interface POSCartItem {
  productId: number;
  name: string;
  description?: string;
  sku?: string;
  quantity: number;
  cashPrice: number;
  creditPrice?: number;
  selectedPrice: number;
  priceType: 'cash' | 'credit';
  unitOfMeasure: string;
  category: string;
  isPerishable: boolean;
  lineTotal: number;
}

export interface POSCustomer {
  id?: number;
  name: string;
  phone: string;
  creditLimit?: number;
  currentBalance?: number;
  trustScore?: number;
}

export interface POSTransaction {
  customerId?: number;
  customerName: string;
  customerPhone: string;
  items: POSCartItem[];
  subtotal: number;
  paymentMethod: 'cash' | 'credit' | 'mobile_money';
  paymentProvider?: 'mtn_momo' | 'vodafone_cash' | 'airteltigo_money';
  notes?: string;
}

const POS_CART_STORAGE_KEY = 'empawa_pos_cart';
const POS_CUSTOMER_STORAGE_KEY = 'empawa_pos_customer';

// Shared state - this will be the single source of truth
let sharedCartItems: POSCartItem[] = [];
let sharedCurrentCustomer: POSCustomer | null = null;
const subscribers: Set<() => void> = new Set();

// Initialize from localStorage
try {
  const saved = localStorage.getItem(POS_CART_STORAGE_KEY);
  if (saved) sharedCartItems = JSON.parse(saved);
} catch {}

try {
  const saved = localStorage.getItem(POS_CUSTOMER_STORAGE_KEY);
  if (saved) sharedCurrentCustomer = JSON.parse(saved);
} catch {}

function notifySubscribers() {
  subscribers.forEach(callback => callback());
}

export function usePOSCart() {
  const [cartItems, setCartItems] = useState<POSCartItem[]>(sharedCartItems);
  const [currentCustomer, setCurrentCustomer] = useState<POSCustomer | null>(sharedCurrentCustomer);
  
  const { toast } = useToast();

  // Subscribe to shared state changes
  useEffect(() => {
    const updateState = () => {
      setCartItems([...sharedCartItems]);
      setCurrentCustomer(sharedCurrentCustomer);
    };

    subscribers.add(updateState);
    
    return () => {
      subscribers.delete(updateState);
    };
  }, []);

  const addItem = (product: {
    id: number;
    name: string;
    description?: string;
    sku?: string;
    cashPrice: number;
    creditPrice?: number;
    unitOfMeasure: string;
    category: string;
    isPerishable: boolean;
  }, quantity: number = 1, priceType: 'cash' | 'credit' = 'cash') => {
    
    
    const selectedPrice = priceType === 'credit' && product.creditPrice ? product.creditPrice : product.cashPrice;
    
    const existingIndex = sharedCartItems.findIndex(item => 
      item.productId === product.id && item.priceType === priceType
    );

    if (existingIndex >= 0) {
      sharedCartItems[existingIndex].quantity += quantity;
      sharedCartItems[existingIndex].lineTotal = sharedCartItems[existingIndex].quantity * sharedCartItems[existingIndex].selectedPrice;
      
      toast({
        title: "Quantity Updated",
        description: `${product.name} - ${sharedCartItems[existingIndex].quantity} ${product.unitOfMeasure}`,
        duration: 2000,
      });
    } else {
      const newItem: POSCartItem = {
        productId: product.id,
        name: product.name,
        description: product.description,
        sku: product.sku,
        quantity,
        cashPrice: product.cashPrice,
        creditPrice: product.creditPrice,
        selectedPrice,
        priceType,
        unitOfMeasure: product.unitOfMeasure,
        category: product.category,
        isPerishable: product.isPerishable,
        lineTotal: quantity * selectedPrice,
      };

      sharedCartItems.push(newItem);

      toast({
        title: "Added to Transaction",
        description: `${product.name} - ${quantity} ${product.unitOfMeasure}`,
        duration: 2000,
      });
    }

    // Update localStorage
    localStorage.setItem(POS_CART_STORAGE_KEY, JSON.stringify(sharedCartItems));
    
    
    // Notify all subscribers
    notifySubscribers();
  };

  const updateQuantity = (productId: number, priceType: 'cash' | 'credit', newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(productId, priceType);
      return;
    }

    // Update shared state
    const itemIndex = sharedCartItems.findIndex(item => 
      item.productId === productId && item.priceType === priceType
    );
    
    if (itemIndex >= 0) {
      sharedCartItems[itemIndex].quantity = newQuantity;
      sharedCartItems[itemIndex].lineTotal = newQuantity * sharedCartItems[itemIndex].selectedPrice;
      
      // Update localStorage
      localStorage.setItem(POS_CART_STORAGE_KEY, JSON.stringify(sharedCartItems));
      
      // Notify all subscribers
      notifySubscribers();
    }
  };

  const removeItem = (productId: number, priceType: 'cash' | 'credit') => {
    const itemIndex = sharedCartItems.findIndex(item => 
      item.productId === productId && item.priceType === priceType
    );
    
    if (itemIndex >= 0) {
      const item = sharedCartItems[itemIndex];
      
      toast({
        title: "Removed from Transaction",
        description: `${item.name}`,
        duration: 2000,
      });
      
      // Remove from shared state
      sharedCartItems.splice(itemIndex, 1);
      
      // Update localStorage
      localStorage.setItem(POS_CART_STORAGE_KEY, JSON.stringify(sharedCartItems));
      
      // Notify all subscribers
      notifySubscribers();
    }
  };

  const clearCart = () => {
    // Clear shared state
    sharedCartItems.length = 0;
    sharedCurrentCustomer = null;
    
    // Update localStorage
    localStorage.setItem(POS_CART_STORAGE_KEY, JSON.stringify(sharedCartItems));
    localStorage.setItem(POS_CUSTOMER_STORAGE_KEY, JSON.stringify(sharedCurrentCustomer));
    
    // Notify all subscribers
    notifySubscribers();
    
    toast({
      title: "Transaction Cleared",
      description: "All items and customer information cleared",
      duration: 2000,
    });
  };

  const setCustomer = (customer: POSCustomer) => {
    sharedCurrentCustomer = customer;
    localStorage.setItem(POS_CUSTOMER_STORAGE_KEY, JSON.stringify(sharedCurrentCustomer));
    notifySubscribers();
    toast({
      title: "Customer Selected",
      description: `${customer.name} - ${customer.phone}`,
      duration: 2000,
    });
  };

  const clearCustomer = () => {
    sharedCurrentCustomer = null;
    localStorage.setItem(POS_CUSTOMER_STORAGE_KEY, JSON.stringify(sharedCurrentCustomer));
    notifySubscribers();
  };

  // Calculated values - use shared state for calculations
  const totalItems = sharedCartItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = sharedCartItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const hasCreditItems = sharedCartItems.some(item => item.priceType === 'credit');
  const hasItems = sharedCartItems.length > 0;
  

  // Check if customer is required (for credit sales)
  const customerRequired = hasCreditItems;
  const canCheckout = hasItems && (!customerRequired || currentCustomer);

  const prepareTransaction = (paymentMethod: 'cash' | 'credit' | 'mobile_money', paymentProvider?: string): POSTransaction => {
    if (!currentCustomer && customerRequired) {
      throw new Error('Customer required for credit sales');
    }

    return {
      customerId: currentCustomer?.id,
      customerName: currentCustomer?.name || 'Walk-in Customer',
      customerPhone: currentCustomer?.phone || '',
      items: sharedCartItems,
      subtotal,
      paymentMethod,
      paymentProvider: paymentProvider as any,
    };
  };

  return {
    cartItems: sharedCartItems,
    currentCustomer: sharedCurrentCustomer,
    totalItems,
    subtotal,
    hasCreditItems,
    hasItems,
    customerRequired,
    canCheckout,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    setCustomer,
    clearCustomer,
    prepareTransaction,
  };
}