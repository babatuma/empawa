import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

export interface CartProduct {
  id: string;
  sellerId: number;
  sellerName: string;
  sellerHandle: string;
  productName: string;
  price: number;
  unit: string;
  quantity: number;
  inStock: boolean;
  category?: string;
}

export interface CartSeller {
  id: number;
  name: string;
  handle: string;
  items: CartProduct[];
  totalAmount: number;
  estimatedPickupTime?: string;
}

const CART_STORAGE_KEY = 'empawa_cart';

export function useCart() {
  const [cart, setCart] = useState<CartProduct[]>(() => {
    // Initialize cart from localStorage
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart && savedCart !== '[]') {
        const parsedCart = JSON.parse(savedCart);
        return parsedCart;
      }
    } catch (error) {
      console.error('Failed to load cart from localStorage:', error);
    }
    return [];
  });
  
  const { toast } = useToast();

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (error) {
      console.error('Failed to save cart to localStorage:', error);
    }
  }, [cart]);

  const addToCart = (product: Omit<CartProduct, 'quantity'>, quantity: number = 1) => {
    
    const newItem = { ...product, quantity };
    
    setCart(currentCart => {
      const existingItemIndex = currentCart.findIndex(
        item => item.id === product.id && item.sellerId === product.sellerId
      );

      let updatedCart;
      if (existingItemIndex >= 0) {
        // Update quantity if item already exists
        updatedCart = [...currentCart];
        updatedCart[existingItemIndex].quantity += quantity;
        
        setTimeout(() => {
          toast({
            title: "Added to Cart! 🛒",
            description: `${product.productName} quantity updated`,
            duration: 2000,
          });
        }, 0);
      } else {
        // Add new item to cart
        updatedCart = [...currentCart, newItem];
        
        setTimeout(() => {
          toast({
            title: "Added to Cart! 🛒", 
            description: `${product.productName} from ${product.sellerName}`,
            duration: 2000,
          });
        }, 0);
      }
      
      return updatedCart;
    });
  };

  const removeFromCart = (productId: string, sellerId: number) => {
    setCart(currentCart => {
      const updatedCart = currentCart.filter(
        item => !(item.id === productId && item.sellerId === sellerId)
      );
      
      const removedItem = currentCart.find(item => item.id === productId && item.sellerId === sellerId);
      if (removedItem) {
        toast({
          title: "Removed from Cart",
          description: `${removedItem.productName} removed`,
          duration: 2000,
        });
      }
      
      return updatedCart;
    });
  };

  const updateQuantity = (productId: string, sellerId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, sellerId);
      return;
    }
    
    setCart(currentCart =>
      currentCart.map(item =>
        item.id === productId && item.sellerId === sellerId
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    toast({
      title: "Cart Cleared",
      description: "All items removed from cart",
      duration: 2000,
    });
  };

  const clearSellerItems = (sellerId: number) => {
    const sellerName = cart.find(item => item.sellerId === sellerId)?.sellerName;
    setCart(currentCart => currentCart.filter(item => item.sellerId !== sellerId));
    
    if (sellerName) {
      toast({
        title: "Items Removed",
        description: `All items from ${sellerName} removed`,
        duration: 2000,
      });
    }
  };

  // Group cart items by seller
  const cartBySeller: CartSeller[] = cart.reduce((acc, item) => {
    const existingSeller = acc.find(seller => seller.id === item.sellerId);
    
    if (existingSeller) {
      existingSeller.items.push(item);
      existingSeller.totalAmount += item.price * item.quantity;
    } else {
      acc.push({
        id: item.sellerId,
        name: item.sellerName,
        handle: item.sellerHandle,
        items: [item],
        totalAmount: item.price * item.quantity,
      });
    }
    
    return acc;
  }, [] as CartSeller[]);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  

  const result = {
    cart,
    cartBySeller,
    totalItems,
    totalAmount,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    clearSellerItems,
  };
  
  return result;
}