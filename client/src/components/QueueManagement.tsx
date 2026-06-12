import React, { useState, useEffect, forwardRef, useMemo, useCallback } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Phone, 
  User, 
  MapPin, 
  Plus,
  Timer,
  Users,
  Smartphone,
  Store,
  ArrowUp,
  ArrowDown,
  Wifi,
  Battery,
  MessageSquare,
  CreditCard,
  RefreshCw,
  CheckCircle2,
  ChefHat,
  Star,
  AlertTriangle,
  ChevronDown,
  UserCheck,
  Bike
} from 'lucide-react';
import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface OrderItem {
  menuItemId: number;
  name?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  notes?: string;
  category?: string;
}

interface QueueOrder {
  id: string;
  sellerId: number;
  customerName: string;
  customerPhone?: string;
  items: OrderItem[];
  totalAmount: number;
  orderType: 'pickup' | 'delivery';
  status: 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  notes?: string;
  priority?: 'normal' | 'vip' | 'urgent';
  queuePosition?: number;
  specialInstructions?: string;
  estimatedTime?: number;
  isWalkIn?: boolean;
  createdAt: string;
  updatedAt: string;
}

interface QueueManagementProps {
  sellerId: number;
  sellerName: string;
  filterStatus?: string; // e.g., "pending,preparing" or "ready"
}

interface MenuItem {
  id: number;
  name: string;
  price: number;
  category?: string;
}

// Premium UI Primitives for Enterprise-Grade Interface
interface PremiumCardProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'elevated' | 'glass';
}

function PremiumCard({ children, className, variant = 'default' }: PremiumCardProps) {
  const baseClasses = 'border-premium-subtle rounded-lg transition-premium';
  const variantClasses = {
    default: 'surface-1 shadow-premium-sm',
    elevated: 'surface-base shadow-premium-md hover:shadow-premium-lg',
    glass: 'surface-glass border-premium'
  };
  
  return (
    <div className={cn(baseClasses, variantClasses[variant], className)}>
      {children}
    </div>
  );
}

interface StatusPillProps {
  children: ReactNode;
  variant?: 'solid' | 'outline' | 'ghost';
  color?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

function StatusPill({ children, variant = 'solid', color = 'primary', size = 'md', className }: StatusPillProps) {
  const baseClasses = 'inline-flex items-center justify-center rounded-full font-medium transition-premium text-tabular';
  
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base'
  };
  
  const getVariantClasses = () => {
    if (variant === 'solid') {
      switch (color) {
        case 'primary': return 'bg-[var(--empawa-primary)] text-[var(--on-empawa-primary)]';
        case 'secondary': return 'bg-[var(--empawa-secondary)] text-[var(--on-empawa-secondary)]';
        case 'accent': return 'bg-[var(--empawa-accent)] text-[var(--on-empawa-accent)]';
        case 'success': return 'bg-[var(--empawa-success)] text-[var(--on-empawa-success)]';
        case 'warning': return 'bg-[var(--empawa-warning)] text-[var(--on-empawa-warning)]';
        case 'danger': return 'bg-[var(--empawa-danger)] text-[var(--on-empawa-danger)]';
        default: return 'bg-[var(--empawa-primary)] text-[var(--on-empawa-primary)]';
      }
    } else if (variant === 'outline') {
      switch (color) {
        case 'primary': return 'border border-[var(--empawa-primary)] text-[var(--empawa-primary)] bg-transparent';
        case 'secondary': return 'border border-[var(--empawa-secondary)] text-[var(--empawa-secondary)] bg-transparent';
        case 'accent': return 'border border-[var(--empawa-accent)] text-[var(--empawa-accent)] bg-transparent';
        case 'success': return 'border border-[var(--empawa-success)] text-[var(--empawa-success)] bg-transparent';
        case 'warning': return 'border border-[var(--empawa-warning)] text-[var(--empawa-warning)] bg-transparent';
        case 'danger': return 'border border-[var(--empawa-danger)] text-[var(--empawa-danger)] bg-transparent';
        default: return 'border border-[var(--empawa-primary)] text-[var(--empawa-primary)] bg-transparent';
      }
    } else {
      switch (color) {
        case 'primary': return 'text-[var(--empawa-primary)] bg-transparent hover:surface-1';
        case 'secondary': return 'text-[var(--empawa-secondary)] bg-transparent hover:surface-1';
        case 'accent': return 'text-[var(--empawa-accent)] bg-transparent hover:surface-1';
        case 'success': return 'text-[var(--empawa-success)] bg-transparent hover:surface-1';
        case 'warning': return 'text-[var(--empawa-warning)] bg-transparent hover:surface-1';
        case 'danger': return 'text-[var(--empawa-danger)] bg-transparent hover:surface-1';
        default: return 'text-[var(--empawa-primary)] bg-transparent hover:surface-1';
      }
    }
  };
  
  return (
    <span className={cn(baseClasses, sizeClasses[size], getVariantClasses(), className)}>
      {children}
    </span>
  );
}

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  children?: ReactNode;
  className?: string;
}

function SectionHeader({ title, subtitle, children, className }: SectionHeaderProps) {
  return (
    <div className={cn('flex items-center justify-between py-4 px-6 border-premium-subtle border-b surface-gradient', className)}>
      <div>
        <h2 className="text-title font-semibold text-foreground">{title}</h2>
        {subtitle && (
          <p className="text-caption text-muted-foreground mt-1">{subtitle}</p>
        )}
      </div>
      {children && (
        <div className="flex items-center gap-3">
          {children}
        </div>
      )}
    </div>
  );
}

interface IconButtonProps {
  icon: ReactNode;
  label?: string;
  variant?: 'default' | 'primary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  'data-testid'?: string;
  'aria-label'?: string;
}

const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(({ 
  icon, 
  label, 
  variant = 'default', 
  size = 'md', 
  onClick, 
  disabled, 
  className,
  'data-testid': testId,
  'aria-label': ariaLabel
}, ref) => {
  const baseClasses = 'inline-flex items-center justify-center rounded-lg font-medium transition-premium focus-ring disabled:opacity-50 disabled:cursor-not-allowed';
  
  const sizeClasses = {
    sm: 'h-8 w-8 text-sm',
    md: 'h-10 w-10 text-base',
    lg: 'h-12 w-12 text-lg',
    xl: 'h-14 w-14 text-xl' // Kitchen-Tough size
  };
  
  const variantClasses = {
    default: 'surface-1 shadow-premium-sm hover:shadow-premium-md border-premium-subtle',
    primary: 'bg-[var(--empawa-primary)] text-[var(--on-empawa-primary)] shadow-premium-md hover:shadow-premium-lg',
    ghost: 'hover:surface-1 text-muted-foreground hover:text-foreground',
    danger: 'bg-[var(--empawa-danger)] text-[var(--on-empawa-danger)] shadow-premium-md hover:shadow-premium-lg'
  };
  
  if (label) {
    return (
      <button
        ref={ref}
        onClick={onClick}
        disabled={disabled}
        data-testid={testId}
        aria-label={ariaLabel || label}
        className={cn(baseClasses, 'gap-2 px-4', size === 'xl' ? 'h-14 text-lg' : sizeClasses[size], variantClasses[variant], className)}
      >
        {icon}
        <span className="text-caption font-medium">{label}</span>
      </button>
    );
  }
  
  return (
    <button
      ref={ref}
      onClick={onClick}
      disabled={disabled}
      data-testid={testId}
      aria-label={ariaLabel || 'Action button'}
      className={cn(baseClasses, sizeClasses[size], variantClasses[variant], className)}
    >
      {icon}
    </button>
  );
});

IconButton.displayName = 'IconButton';

// 🏦 EMPAWA BRAND SYSTEM - All colors use CSS variables with darkened AA-compliant variants
// Defined in index.css for Ghana sun visibility and consistent brand application

// Channel styling using Empawa brand colors with proper contrast
const CHANNEL_COLORS = {
  'qr': 'border-[var(--empawa-danger)] bg-red-50',         // Urgent Red for QR scanning
  'app': 'border-[var(--empawa-secondary)] bg-blue-50',    // Empawa Blue for app orders
  'pos': 'border-[var(--empawa-success)] bg-teal-50',      // Success Teal for POS
  'phone': 'border-[var(--empawa-warning)] bg-yellow-50',  // Warning Yellow for phone
  'whatsapp': 'border-[var(--empawa-accent)] bg-orange-50', // Accent Orange for WhatsApp
  'vip': 'border-[var(--empawa-primary)] bg-indigo-50',    // Primary Blue for VIP customers
};

// Time-based priority with high-contrast Empawa brand colors for Ghana sun visibility
const getPriorityStyle = (minutes: number) => {
  if (minutes >= 15) return { icon: '🔥', color: 'text-white', bg: 'bg-[var(--empawa-danger)]' }; // High-contrast danger
  if (minutes >= 10) return { icon: '⚡', color: 'text-white', bg: 'bg-[var(--empawa-accent)]' }; // High-contrast accent
  return { icon: '✅', color: 'text-white', bg: 'bg-[var(--empawa-success)]' }; // High-contrast success
};

// Payment status with high-contrast Empawa financial trust colors for sun visibility
const PAYMENT_STATUS = {
  'pending': { icon: '💳', label: 'PENDING', bg: 'bg-[var(--empawa-warning)]', color: 'text-[var(--empawa-primary)]' }, // Dark text on yellow bg
  'momo': { icon: '📱', label: 'MOMO', bg: 'bg-[var(--empawa-secondary)]', color: 'text-white' },     // White text on blue bg
  'paid': { icon: '✅', label: 'PAID', bg: 'bg-[var(--empawa-success)]', color: 'text-white' },       // White text on teal bg
  'cash': { icon: '💰', label: 'CASH', bg: 'bg-[var(--empawa-success)]', color: 'text-white' },    // White text on teal bg
};

export function QueueManagement({ sellerId, sellerName, filterStatus }: QueueManagementProps) {
  const [showAddWalkIn, setShowAddWalkIn] = useState(false);
  const [outgoingOrderIds, setOutgoingOrderIds] = useState<Set<string>>(new Set());
  const [exitingOrders, setExitingOrders] = useState<QueueOrder[]>([]);
  const [newOrder, setNewOrder] = useState({
    customerName: '',
    customerPhone: '',
    items: [] as Array<{menuItemId: number, quantity: number, notes: string}>,
    orderType: 'pickup' as 'pickup' | 'delivery',
    notes: ''
  });
  const { toast } = useToast();

  // Fetch queue orders
  const { data: orders = [], isLoading, isFetching, refetch } = useQuery<QueueOrder[]>({
    queryKey: ['/api/food/orders/seller', sellerId],
    refetchInterval: 5000, // Refresh every 5 seconds for real-time queue updates
  });

  // Fetch menu items for walk-in orders
  const { data: menuItems = [] } = useQuery<MenuItem[]>({
    queryKey: ['/api/food/menu', sellerId],
  });

  // Update order status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, status, estimatedTime }: { orderId: string, status: string, estimatedTime?: number }) => {
      const response = await apiRequest(`/api/food/orders/${orderId}/status`, 'PATCH', { 
        status, 
        estimatedTime 
      });
      return response.json();
    },
    onSuccess: (result, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/food/orders/seller', sellerId] });
      toast({
        title: "Order Updated",
        description: `Order ${variables.orderId} status changed`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error?.message || "Failed to update order status",
        variant: "destructive",
      });
    }
  });

  // Collect payment mutation
  const collectPaymentMutation = useMutation({
    mutationFn: async (orderId: string) => {
      const response = await apiRequest(`/api/food/orders/${orderId}/collect`, 'PATCH');
      return response.json();
    },
    onSuccess: (result, orderId) => {
      queryClient.invalidateQueries({ queryKey: ['/api/food/orders/seller', sellerId] });
      toast({
        title: "Payment Collected",
        description: `Order ${orderId} completed and payment collected`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Collection Failed",
        description: error?.message || "Failed to collect payment",
        variant: "destructive",
      });
    }
  });

  // Add walk-in order mutation
  const addWalkInMutation = useMutation({
    mutationFn: async (orderData: any) => {
      const response = await apiRequest('/api/food/orders', 'POST', {
        ...orderData,
        sellerId,
        isWalkIn: true
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/food/orders/seller', sellerId] });
      setShowAddWalkIn(false);
      setNewOrder({
        customerName: '',
        customerPhone: '',
        items: [],
        orderType: 'pickup',
        notes: ''
      });
      toast({
        title: "Walk-in Order Added",
        description: "Order added to queue successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Add Order",
        description: error?.message || "Could not add walk-in order",
        variant: "destructive",
      });
    }
  });

  // Memoize filtered and sorted orders for queue display
  const queueOrders = useMemo(() => {
    return orders
      .filter(order => {
        if (filterStatus) {
          const allowedStatuses = filterStatus.split(',');
          return allowedStatuses.includes(order.status);
        }
        return ['pending', 'preparing'].includes(order.status);
      })
      .sort((a, b) => {
        // Sort by status first (pending before preparing), then by creation time
        if (a.status !== b.status) {
          return a.status === 'pending' ? -1 : 1;
        }
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      })
      .map((order, index) => ({ ...order, queuePosition: index + 1 }));
  }, [orders, filterStatus]);

  const readyOrders = useMemo(() => {
    return orders.filter(order => order.status === 'ready');
  }, [orders]);
  
  // Update exiting orders when outgoing IDs change - using stable dependency
  useEffect(() => {
    if (outgoingOrderIds.size === 0) {
      setExitingOrders([]);
    }
  }, [outgoingOrderIds]);
  
  // Memoize combined orders for display to prevent unnecessary re-renders
  const displayedOrders = useMemo(() => {
    // Combine all orders and dedupe by ID to prevent duplicates
    const allOrders = [
      ...queueOrders,
      ...readyOrders,
      // Include orders that are currently exiting (for 250ms animation)
      ...exitingOrders.filter(order => 
        outgoingOrderIds.has(order.id) && 
        !queueOrders.some(q => q.id === order.id) && 
        !readyOrders.some(r => r.id === order.id)
      )
    ];
    
    // Deduplicate by order ID and sort by status precedence
    const uniqueOrders = Array.from(
      new Map(allOrders.map(order => [order.id, order])).values()
    );
    
    // Sort by status precedence: pending → preparing → ready → completed → cancelled
    const statusRank = { pending: 0, preparing: 1, ready: 2, completed: 3, cancelled: 4 };
    return uniqueOrders.sort((a, b) => {
      const rankDiff = statusRank[a.status] - statusRank[b.status];
      if (rankDiff !== 0) return rankDiff;
      // If same status, sort by creation time
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
  }, [queueOrders, readyOrders, exitingOrders, outgoingOrderIds]);
  
  // Memoize notification count calculation
  const notificationCount = useMemo(() => {
    return (
      readyOrders.length + // Ready orders need pickup/delivery
      orders.filter(order => {
        const timeElapsed = Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 60000);
        return order.status === 'preparing' && timeElapsed > (order.estimatedTime || 15); // Overdue orders
      }).length
    );
  }, [readyOrders.length, orders]);

  const handleStatusChange = useCallback((orderId: string, newStatus: string, estimatedTime?: number) => {
    // Add exit animation for completed orders
    if (newStatus === 'completed') {
      // Find the order being completed and store it for exit animation
      const completingOrder = [...queueOrders, ...readyOrders].find(order => order.id === orderId);
      if (completingOrder) {
        setExitingOrders(prev => [...prev, completingOrder]);
      }
      
      setOutgoingOrderIds(prev => new Set(Array.from(prev).concat(orderId)));
      // Remove from exiting orders after animation completes
      setTimeout(() => {
        setExitingOrders(prev => prev.filter(order => order.id !== orderId));
        setOutgoingOrderIds(prev => {
          const newSet = new Set(prev);
          newSet.delete(orderId);
          return newSet;
        });
      }, 250);
    }
    updateStatusMutation.mutate({ orderId, status: newStatus, estimatedTime });
  }, [queueOrders, readyOrders, updateStatusMutation]);

  const addItemToNewOrder = () => {
    setNewOrder(prev => ({
      ...prev,
      items: [...prev.items, { menuItemId: 0, quantity: 1, notes: '' }]
    }));
  };

  const updateOrderItem = (index: number, field: string, value: any) => {
    setNewOrder(prev => ({
      ...prev,
      items: prev.items.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const removeOrderItem = (index: number) => {
    setNewOrder(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const calculateTotal = useCallback(() => {
    return newOrder.items.reduce((total, item) => {
      const menuItem = menuItems.find(m => m.id === item.menuItemId);
      return total + (menuItem ? menuItem.price * item.quantity : 0);
    }, 0);
  }, [newOrder.items, menuItems]);

  const handleAddWalkIn = () => {
    const validItems = newOrder.items.filter(item => item.menuItemId > 0 && item.quantity > 0);
    if (!newOrder.customerName || validItems.length === 0) {
      toast({
        title: "Invalid Order",
        description: "Please provide customer name and at least one item",
        variant: "destructive",
      });
      return;
    }

    const orderItems = validItems.map(item => {
      const menuItem = menuItems.find(m => m.id === item.menuItemId);
      return {
        menuItemId: item.menuItemId,
        name: menuItem?.name,
        quantity: item.quantity,
        unitPrice: menuItem?.price || 0,
        totalPrice: (menuItem?.price || 0) * item.quantity,
        notes: item.notes
      };
    });

    addWalkInMutation.mutate({
      customerName: newOrder.customerName,
      customerPhone: newOrder.customerPhone,
      items: orderItems,
      totalAmount: calculateTotal(),
      orderType: newOrder.orderType,
      notes: newOrder.notes
    });
  };

  const KitchenOrderCard = ({ order }: { order: QueueOrder }) => {
    
    // Determine channel type and styling
    const channel = order.isWalkIn ? 'pos' : 'app';
    
    // Calculate time elapsed for ETA display
    const timeElapsed = Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 60000);
    
    // Animation states for urgent alerts
    const [showFireAnimation, setShowFireAnimation] = useState(false);
    
    // Set up fire animation for urgent orders (15+ minutes)
    useEffect(() => {
      if (timeElapsed >= 15) {
        const fireInterval = setInterval(() => {
          setShowFireAnimation(true);
          setTimeout(() => setShowFireAnimation(false), 2000); // Show for 2 seconds
        }, 10000); // Every 10 seconds
        
        return () => clearInterval(fireInterval);
      }
    }, [timeElapsed]);
    
    // Helper functions for simplified visual indicators
    const getChannelIcon = () => {
      // Simple icons with matching colors for different order sources
      if (order.priority === 'vip') return { icon: <Star className="w-4 h-4" />, color: 'text-yellow-600', bg: 'bg-yellow-50' };
      if (order.isWalkIn) return { icon: <UserCheck className="w-4 h-4" />, color: 'text-green-600', bg: 'bg-green-50' };
      // For now, assume phone orders if not walk-in and not app
      if (order.customerPhone && !order.isWalkIn) return { icon: <Phone className="w-4 h-4" />, color: 'text-yellow-600', bg: 'bg-yellow-50' };
      // WhatsApp orders (we'll detect this by some future property, for now treat as app)
      // return { icon: <MessageSquare className="w-4 h-4" />, color: 'text-purple-600', bg: 'bg-purple-50' };
      // Default to app for delivery orders
      return { icon: <Smartphone className="w-4 h-4" />, color: 'text-blue-600', bg: 'bg-blue-50' };
    };
    
    const getTimeAlert = () => {
      // Time-based alerts with emoji + text
      if (timeElapsed >= 15) return { icon: '🔥URGENT', color: 'text-red-600' };
      if (timeElapsed >= 10) return { icon: '⚡MONITOR', color: 'text-orange-600' };
      return { icon: '✅ON TRACK', color: 'text-green-600' };
    };
    
    const getPaymentStatus = () => {
      // Payment status with icon and text components
      if (order.isWalkIn) return { icon: <CreditCard className="w-3 h-3 mr-1" />, text: 'PAID', color: 'text-green-600' };
      if (timeElapsed > 5) return { icon: <Smartphone className="w-3 h-3 mr-1" />, text: 'MOMO', color: 'text-blue-600' };
      return { icon: <CreditCard className="w-3 h-3 mr-1" />, text: 'PENDING', color: 'text-orange-600' };
    };
    
    const channelIcon = getChannelIcon();
    const timeAlert = getTimeAlert();
    const paymentStatus = getPaymentStatus();
    
    // Get status styling
    const getStatusColor = (): 'secondary' | 'accent' | 'success' | 'warning' | 'danger' => {
      switch (order.status) {
        case 'pending': return 'secondary';
        case 'preparing': return 'accent';
        case 'ready': return 'success';
        case 'completed': return 'success';
        case 'cancelled': return 'danger';
        default: return 'secondary';
      }
    };
    
    
    const getStatusIcon = () => {
      switch (order.status) {
        case 'pending': return <Clock className="w-4 h-4" />;
        case 'preparing': return <Timer className="w-4 h-4" />;
        case 'ready': return <CheckCircle className="w-4 h-4" />;
        default: return <Clock className="w-4 h-4" />;
      }
    };
    
    // Calculate ETA progress
    const estimatedTime = order.estimatedTime || 15;
    const progress = Math.min((timeElapsed / estimatedTime) * 100, 100);

    // Priority styling
    const getPriorityColor = () => {
      switch (order.priority) {
        case 'vip': return 'primary';
        case 'urgent': return 'warning';
        case 'normal': return 'success';
        default: return 'secondary';
      }
    };

    const getPriorityIcon = () => {
      switch (order.priority) {
        case 'vip': return <Star className="w-3 h-3 mr-1" />;
        case 'urgent': return <AlertTriangle className="w-3 h-3 mr-1" />;
        default: return <CheckCircle className="w-3 h-3 mr-1" />;
      }
    };

    // Get item category emoji for Ghanaian kitchen staff
    const getCategoryEmoji = (category: string) => {
      if (!category) return '🍽️';
      const lowerCategory = category.toLowerCase();
      
      // Ghanaian staples
      if (lowerCategory.includes('rice') || lowerCategory.includes('jollof')) return '🍚';
      if (lowerCategory.includes('banku') || lowerCategory.includes('fufu')) return '🍲';
      if (lowerCategory.includes('kenkey') || lowerCategory.includes('tuo zaafi')) return '🌾';
      if (lowerCategory.includes('waakye')) return '🍛';
      
      // Proteins
      if (lowerCategory.includes('chicken') || lowerCategory.includes('meat')) return '🍗';
      if (lowerCategory.includes('fish') || lowerCategory.includes('tilapia')) return '🐟';
      if (lowerCategory.includes('goat') || lowerCategory.includes('beef')) return '🥩';
      
      // Soups and stews
      if (lowerCategory.includes('soup') || lowerCategory.includes('stew')) return '🍲';
      if (lowerCategory.includes('palm nut') || lowerCategory.includes('groundnut')) return '🥜';
      if (lowerCategory.includes('light soup') || lowerCategory.includes('pepper')) return '🌶️';
      
      // Beverages
      if (lowerCategory.includes('drink') || lowerCategory.includes('beverage')) return '🥤';
      if (lowerCategory.includes('sobolo') || lowerCategory.includes('bissap')) return '🍷';
      if (lowerCategory.includes('malt') || lowerCategory.includes('fanta')) return '🥤';
      
      // Generic categories
      switch (lowerCategory) {
        case 'main course': return '🍖';
        case 'side dish': return '🍟';  
        case 'dessert': return '🍰';
        case 'salad': return '🥗';
        case 'bread': case 'pastry': return '🍞';
        default: return '🍽️';
      }
    };

    return (
      <PremiumCard 
        variant="elevated" 
        className={cn(
          "p-0 min-h-[120px] flex flex-col relative hover-lift transition-premium-smooth bg-white dark:bg-card border-2 rounded-xl shadow-lg hover:shadow-xl overflow-hidden",
          timeElapsed >= 10 && timeElapsed < 15 && "animate-pulse", // SOS blinking for alert
          outgoingOrderIds.has(order.id) && "card-exit"
        )}
        data-testid={`kitchen-order-card-${order.id}`}
      >
        {/* Fire Animation Overlay for Urgent Orders */}
        {showFireAnimation && timeElapsed >= 15 && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-red-500/20 animate-pulse pointer-events-none">
            <div className="text-6xl animate-bounce">
              🔥
            </div>
          </div>
        )}
        {/* Corner Status Ribbon - Using VIP ribbon style for flashing status */}
        <div className="absolute top-0 right-0">
          <div className={cn(
            "px-3 py-1 text-xs font-extrabold text-white rounded-bl-lg rounded-tr-lg border-l-2 border-b-2 border-white/20 shadow-md backdrop-blur-sm",
            order.status === 'preparing' && "bg-[var(--empawa-warning)] border-[var(--empawa-warning)] animate-pulse",
            order.status === 'ready' && "bg-[var(--empawa-success)] border-[var(--empawa-success)] animate-pulse",
            order.status === 'completed' && "bg-[var(--empawa-success)] border-[var(--empawa-success)]",
            order.status === 'cancelled' && "bg-red-500 border-red-500"
          )}>
            {order.status.toUpperCase()}
          </div>
        </div>

        {/* Clean 2-Column Header */}
        <div className="px-4 py-3 bg-gradient-to-r from-[var(--surface-elevated)] to-[var(--surface-elevated)]/95">
          <div className="grid grid-cols-[1fr_auto] items-center gap-4 min-h-16">
            {/* Left column: order id, time, customer with total */}
            <div className="min-w-0 flex-1 space-y-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="text-base font-semibold leading-tight tracking-normal text-foreground" data-testid={`text-order-id-${order.id}`}>#{order.id.slice(-6).toUpperCase()}</div>
                  {/* Channel Icon */}
                  <div className={cn("flex items-center p-1 rounded-full", channelIcon.bg)}>
                    <div className={channelIcon.color}>
                      {channelIcon.icon}
                    </div>
                  </div>
                  {/* Priority Badge for non-VIP (restored) */}
                  {order.priority !== 'vip' && (
                    <Badge variant="outline" className={cn(
                      "text-xs px-2 py-0.5 h-5",
                      order.priority === 'urgent' && "bg-red-50 text-red-600 border-red-200",
                      (!order.priority || order.priority === 'normal') && "bg-gray-50 text-gray-600 border-gray-200"
                    )}>
                      {(order.priority || 'normal').toUpperCase()}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-muted-foreground">{timeElapsed}m ago</span>
                  {/* Time-based alert indicator */}
                  <Badge variant="outline" className={cn(
                    "text-xs px-2 py-0.5 h-5 font-medium",
                    timeElapsed >= 15 && "bg-red-50 text-red-600 border-red-200",
                    timeElapsed >= 10 && timeElapsed < 15 && "bg-orange-50 text-orange-600 border-orange-200",
                    timeElapsed < 10 && "bg-green-50 text-green-600 border-green-200"
                  )}>
                    {timeAlert.icon}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-[var(--empawa-primary)]/10 flex items-center justify-center flex-shrink-0">
                    <User className="w-3 h-3 text-[var(--empawa-primary)]" />
                  </div>
                  <div className="text-sm font-medium text-foreground whitespace-nowrap" data-testid={`text-customer-${order.id}`}>{order.customerName}</div>
                </div>
                <div className="text-xl font-extrabold text-[var(--empawa-success)] leading-none">GH₵{Number(order.totalAmount ?? 0).toFixed(2)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Order Details Section - Always Visible for Kitchen Operations */}
        <div className="p-4 border-t border-[var(--surface-border)]/50">
            {/* Order Information Row */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              {/* Left: Order Type & VIP Status */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  {order.isWalkIn ? (
                    <Badge variant="outline" className="text-xs">
                      <Store className="w-3 h-3 mr-1" />
                      PICKUP
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-xs">
                      <Bike className="w-3 h-3 mr-1" />
                      DELIVERY
                    </Badge>
                  )}
                  <Badge variant="outline" className={cn(
                    "text-xs",
                    order.isWalkIn && "bg-green-500/10 text-green-600 border-green-500",
                    !order.isWalkIn && timeElapsed > 5 && "bg-blue-500/10 text-blue-600 border-blue-500", 
                    !order.isWalkIn && timeElapsed <= 5 && "bg-orange-500/10 text-orange-600 border-orange-500"
                  )}>
                    {paymentStatus.icon}
                    {paymentStatus.text}
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground">
                  Queue Position: #{order.queuePosition || 'N/A'}
                </div>
              </div>
              
              {/* Right: Customer Contact */}
              <div className="text-right">
                <div className="text-sm font-medium text-foreground">{order.customerPhone}</div>
                <div className="text-xs text-muted-foreground">Customer Contact</div>
              </div>
            </div>

            {/* Order Items List */}
            <div className="mb-4">
              <div className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                <ChefHat className="w-4 h-4" />
                Order Details ({order.items?.length || 0} items)
              </div>
              <div className="space-y-2 bg-[var(--surface-elevated)]/30 p-3 rounded-lg">
                {order.items?.map((item, index) => (
                    <div key={index} className="space-y-1">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{item.quantity}x</span>
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{getCategoryEmoji(item.category || item.name || '')}</span>
                            <span className="text-sm font-semibold">{item.name}</span>
                            <span className="text-xs text-muted-foreground">({item.category || 'Main Course'})</span>
                          </div>
                        </div>
                        <span className="text-sm font-semibold">GH₵{Number(item.totalPrice ?? 0).toFixed(2)}</span>
                      </div>
                      {/* Individual Item Notes - Critical for Kitchen! */}
                      {item.notes && (
                        <div className="ml-6 p-2 bg-[var(--empawa-warning)]/10 border border-[var(--empawa-warning)]/30 rounded text-xs">
                          <div className="flex items-center gap-1 text-[var(--empawa-warning)] font-semibold">
                            <ChefHat className="w-3 h-3" />
                            Cooking Note:
                          </div>
                          <div className="text-sm font-medium mt-1">{item.notes}</div>
                        </div>
                      )}
                    </div>
                )) || (
                  <div className="text-sm text-muted-foreground">No items available</div>
                )}
                
                {/* Overall Special Instructions */}
                {order.specialInstructions && (
                  <div className="mt-3 p-3 bg-[var(--empawa-info)]/10 border border-[var(--empawa-info)]/20 rounded">
                    <div className="flex items-center gap-2 text-[var(--empawa-info)] font-semibold text-sm mb-2">
                      <AlertCircle className="w-4 h-4" />
                      Special Instructions:
                    </div>
                    <div className="text-sm font-medium">{order.specialInstructions}</div>
                  </div>
                )}

                {/* General Order Notes */}
                {order.notes && (
                  <div className="mt-3 p-3 bg-[var(--surface-elevated)]/50 border border-[var(--surface-border)] rounded">
                    <div className="text-xs font-semibold text-muted-foreground mb-1">Order Notes:</div>
                    <div className="text-sm">{order.notes}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Compact ETA Progress Bar */}
            {order.status === 'preparing' && (
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-semibold text-foreground">ETA</span>
                  <span className="text-xs font-bold text-[var(--empawa-accent)]">{Math.max(0, estimatedTime - timeElapsed)}m left</span>
                </div>
                <div className="h-2 bg-[var(--surface-border-subtle)] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[var(--empawa-accent)] transition-all duration-700 ease-out rounded-full"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}


            {/* Action Buttons Section */}
            <div className="grid grid-cols-2 gap-4">
              {order.status === 'pending' && (
                <div className="contents">
                  <IconButton
                    icon={<Timer className="w-5 h-5" />}
                    label="START"
                    variant="primary"
                    size="xl"
                    onClick={() => handleStatusChange(order.id, 'preparing', 20)}
                    disabled={updateStatusMutation.isPending}
                    data-testid={`start-preparing-${order.id}`}
                    className="bg-[var(--empawa-accent)] text-[var(--on-empawa-accent)] active:scale-95"
                  />
                  <IconButton
                    icon={<Phone className="w-5 h-5" />}
                    label="CALL"
                    variant="default"
                    size="xl"
                    onClick={() => {
                      if (order.customerPhone) {
                        window.open(`tel:${order.customerPhone}`, '_self');
                      } else {
                        toast({ title: "No Phone", description: "Customer phone not available", variant: "destructive" });
                      }
                    }}
                    data-testid={`call-customer-${order.id}`}
                    className="active:scale-95"
                  />
                  <IconButton
                    icon={<MessageSquare className="w-5 h-5" />}
                    label="SMS"
                    variant="default"
                    size="xl"
                    onClick={() => {
                      if (order.customerPhone) {
                        const message = encodeURIComponent(`Hi ${order.customerName}, your order #${order.id.slice(-3)} is being prepared. We'll notify you when ready!`);
                        window.open(`sms:${order.customerPhone}?body=${message}`, '_self');
                      } else {
                        toast({ title: "No Phone", description: "Customer phone not available", variant: "destructive" });
                      }
                    }}
                    className="col-span-2 active:scale-95"
                    data-testid={`sms-customer-${order.id}`}
                  />
                </div>
              )}
              
              {order.status === 'preparing' && (
                <div className="contents">
                  <IconButton
                    icon={<CheckCircle className="w-5 h-5" />}
                    label="READY"
                    variant="primary"
                    size="xl"
                    onClick={() => handleStatusChange(order.id, 'ready')}
                    disabled={updateStatusMutation.isPending}
                    data-testid={`mark-ready-${order.id}`}
                    className="bg-[var(--empawa-success)] text-[var(--on-empawa-success)] active:scale-95"
                  />
                  <IconButton
                    icon={<Phone className="w-5 h-5" />}
                    label="CALL"
                    variant="default"
                    size="xl"
                    onClick={() => {
                      if (order.customerPhone) {
                        window.open(`tel:${order.customerPhone}`, '_self');
                      } else {
                        toast({ title: "No Phone", description: "Customer phone not available", variant: "destructive" });
                      }
                    }}
                    data-testid={`call-customer-${order.id}`}
                    className="active:scale-95"
                  />
                  <IconButton
                    icon={<MessageSquare className="w-5 h-5" />}
                    label="SMS"
                    variant="default"
                    size="xl"
                    onClick={() => {
                      if (order.customerPhone) {
                        const message = encodeURIComponent(`Hi ${order.customerName}, your order #${order.id.slice(-3)} is ready for pickup!`);
                        window.open(`sms:${order.customerPhone}?body=${message}`, '_self');
                      } else {
                        toast({ title: "No Phone", description: "Customer phone not available", variant: "destructive" });
                      }
                    }}
                    data-testid={`sms-customer-${order.id}`}
                    className="active:scale-95"
                  />
                  <IconButton
                    icon={<Timer className="w-5 h-5" />}
                    label="+5 MIN"
                    variant="default"
                    size="xl"
                    onClick={() => {
                      const newTime = (order.estimatedTime || 15) + 5;
                      handleStatusChange(order.id, 'preparing', newTime);
                      toast({ title: "Time Extended", description: `Estimated time updated to ${newTime} minutes` });
                    }}
                    data-testid={`extend-time-${order.id}`}
                    className="bg-[var(--empawa-warning)] text-[var(--on-empawa-warning)] active:scale-95"
                  />
                </div>
              )}
              
              {order.status === 'ready' && (
                <div className="contents">
                  <IconButton
                    icon={<Phone className="w-5 h-5" />}
                    label="CALL"
                    variant="default"
                    size="xl"
                    onClick={() => {
                      if (order.customerPhone) {
                        window.open(`tel:${order.customerPhone}`, '_self');
                      } else {
                        toast({ title: "No Phone", description: "Customer phone not available", variant: "destructive" });
                      }
                    }}
                    data-testid={`call-customer-${order.id}`}
                    className="active:scale-95"
                  />
                  <IconButton
                    icon={<CheckCircle2 className="w-5 h-5" />}
                    label="DONE"
                    variant="primary"
                    size="xl"
                    onClick={() => handleStatusChange(order.id, 'completed')}
                    disabled={updateStatusMutation.isPending}
                    data-testid={`complete-order-${order.id}`}
                    className="bg-[var(--empawa-success)] text-[var(--on-empawa-success)] active:scale-95"
                  />
                  <IconButton
                    icon={<CreditCard className="w-5 h-5" />}
                    label="COLLECT"
                    variant="primary"
                    size="xl"
                    onClick={() => collectPaymentMutation.mutate(order.id)}
                    disabled={collectPaymentMutation.isPending}
                    className="col-span-2 bg-[var(--empawa-primary)] text-[var(--on-empawa-primary)] active:scale-95"
                    data-testid={`collect-payment-${order.id}`}
                  />
                </div>
              )}
            </div>
          </div>
      </PremiumCard>
    );
  };

  // Create skeleton loading components
  const SkeletonKitchenOrderCard = ({ index }: { index: number }) => (
    <PremiumCard 
      variant="elevated" 
      className="p-6 min-h-[280px] flex flex-col relative skeleton-container"
      data-testid={`skeleton-order-card-${index}`}
    >
      {/* Corner Status Ribbon Skeleton */}
      <div className="absolute top-0 right-0">
        <div className="skeleton skeleton-pill w-20 h-6 rounded-bl-lg rounded-tr-lg"></div>
      </div>
      
      {/* Header Skeleton */}
      <div className="flex items-center justify-between mb-4 pt-2">
        <div className="flex items-center gap-3">
          <div className="skeleton skeleton-text w-12 h-6"></div>
          <div className="skeleton skeleton-pill w-16 h-5"></div>
        </div>
        <div className="skeleton skeleton-text w-16 h-4"></div>
      </div>

      {/* Two-Column Grid Skeleton */}
      <div className="grid grid-cols-2 gap-4 mb-4 flex-1">
        {/* Left Column */}
        <div className="space-y-3">
          <div>
            <div className="skeleton skeleton-text w-24 h-5 mb-1"></div>
            <div className="skeleton skeleton-text w-20 h-4"></div>
          </div>
          <div>
            <div className="skeleton skeleton-text w-16 h-4 mb-1"></div>
            <div className="skeleton skeleton-pill w-18 h-5"></div>
          </div>
        </div>
        
        {/* Right Column */}
        <div className="space-y-3">
          <div>
            <div className="skeleton skeleton-text w-20 h-4 mb-2"></div>
            <div className="space-y-1">
              <div className="skeleton skeleton-text w-full h-4"></div>
              <div className="skeleton skeleton-text w-3/4 h-4"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Total and Payment Skeleton */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <div className="skeleton skeleton-text w-16 h-4 mb-1"></div>
          <div className="skeleton skeleton-text w-20 h-6"></div>
        </div>
        <div className="skeleton skeleton-pill w-24 h-8"></div>
      </div>

      {/* Action Buttons Skeleton */}
      <div className="grid grid-cols-2 gap-3">
        <div className="skeleton skeleton-button h-14 rounded-lg" data-testid={`skeleton-button-primary-${index}`}></div>
        <div className="skeleton skeleton-button h-14 rounded-lg" data-testid={`skeleton-button-secondary-${index}`}></div>
      </div>
    </PremiumCard>
  );

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto p-3">
        {/* Premium Kitchen Display Header Skeleton */}
        <div className="rounded-t-lg surface-2 shadow-premium-lg p-6 border-premium-subtle border-b">
          <div className="flex items-center justify-between">
            <div>
              <div className="skeleton skeleton-text w-48 h-6 mb-2" data-testid="skeleton-seller-name"></div>
              <div className="skeleton skeleton-text w-64 h-4" data-testid="skeleton-subtitle"></div>
            </div>
            <div className="flex items-center gap-3">
              <div className="skeleton skeleton-button w-10 h-10 rounded-lg"></div>
              <div className="skeleton skeleton-pill w-16 h-6"></div>
            </div>
          </div>
        </div>

        {/* Live Queue Status Skeleton */}
        <div className="surface-1 border-l-4 border-[var(--empawa-danger)] p-6 border-premium-subtle border-b">
          <div className="flex items-center justify-between">
            <div>
              <div className="skeleton skeleton-text w-32 h-6 mb-2"></div>
              <div className="skeleton skeleton-text w-56 h-4"></div>
            </div>
            <div className="flex items-center gap-2">
              <div className="skeleton skeleton-pill w-8 h-8 rounded-full"></div>
              <div className="skeleton skeleton-button w-10 h-10 rounded-lg"></div>
            </div>
          </div>
        </div>

        {/* Status Overview Skeleton */}
        <div className="grid grid-cols-3 gap-0 surface-1 border-premium-subtle border-b shadow-premium-sm mb-6">
          {[0, 1, 2].map((index) => (
            <div key={index} className="flex flex-col items-center justify-center py-6 px-4 border-r border-[var(--surface-border-subtle)] last:border-r-0">
              <div className="skeleton skeleton-pill w-12 h-8 mb-2"></div>
              <div className="skeleton skeleton-text w-20 h-4"></div>
            </div>
          ))}
        </div>

        {/* Skeleton Queue Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <SkeletonKitchenOrderCard key={index} index={index} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-3">
      {/* Premium Kitchen Display Header */}
      <SectionHeader 
        title={sellerName || "Aunty Ama's Kitchen"} 
        subtitle={`Kitchen Display System • ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}`}
        className="rounded-t-lg surface-2 shadow-premium-lg"
      >
        <div className="flex items-center gap-3">
          <StatusPill variant="outline" color="success" size="sm">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
            Online
          </StatusPill>
          <StatusPill variant="outline" color="accent" size="sm">
            Last sync: {new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
          </StatusPill>
        </div>
      </SectionHeader>

      {/* Premium Live Queue Status */}
      <SectionHeader 
        title="Live Queue"
        subtitle={`${queueOrders.length + readyOrders.length} active orders • Real-time updates`}
        className="surface-1 border-l-4 border-[var(--empawa-danger)]"
      >
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-[var(--empawa-danger)] rounded-full animate-pulse"></div>
          <StatusPill variant="solid" color="danger" size="md">
            <Timer className="w-4 h-4 mr-1" />
            {queueOrders.length + readyOrders.length}
          </StatusPill>
          <IconButton 
            icon={<RefreshCw className="w-4 h-4" />} 
            variant="ghost" 
            size="sm"
            onClick={() => refetch()}
            data-testid="button-refresh-queue"
            aria-label="Refresh queue orders"
            className="active:scale-95"
          />
        </div>
      </SectionHeader>

      {/* Premium Status Overview */}
      <div className="grid grid-cols-3 gap-0 surface-1 border-premium-subtle border-b shadow-premium-sm">
        <div className="flex items-center justify-center py-6 px-4 border-r border-[var(--surface-border-subtle)]">
          <div className="text-center">
            <StatusPill variant="solid" color="accent" size="lg" className="mb-2">
              <Timer className="w-4 h-4 mr-2" />
              {displayedOrders.filter(o => o.status === 'preparing').length}
            </StatusPill>
            <p className="text-caption font-medium text-muted-foreground">Preparing</p>
          </div>
        </div>
        <div className="flex items-center justify-center py-6 px-4 border-r border-[var(--surface-border-subtle)]">
          <div className="text-center">
            <StatusPill variant="solid" color="success" size="lg" className="mb-2">
              <CheckCircle2 className="w-4 h-4 mr-2" />
              {readyOrders.length}
            </StatusPill>
            <p className="text-caption font-medium text-muted-foreground">Ready</p>
          </div>
        </div>
        <div className="flex items-center justify-center py-6 px-4">
          <div className="text-center">
            <StatusPill variant="solid" color="secondary" size="lg" className="mb-2">
              <Clock className="w-4 h-4 mr-2" />
              {queueOrders.filter(o => o.status === 'pending').length}
            </StatusPill>
            <p className="text-caption font-medium text-muted-foreground">Next Up</p>
          </div>
        </div>
      </div>

      {/* Kitchen Display Grid - 3x2 Layout with Fat Finger Spacing */}
      <div className="grid grid-cols-3 gap-6 p-6 bg-[#F9FAFB] min-h-[400px] items-start">
        {/* Preparing Orders Column */}
        <div className="space-y-3">
          {displayedOrders.filter(o => o.status === 'preparing').slice(0, 2).map(order => (
            <KitchenOrderCard key={order.id} order={order} />
          ))}
        </div>

        {/* Ready Orders Column */}
        <div className="space-y-3">
          {displayedOrders.filter(o => o.status === 'ready').slice(0, 2).map(order => (
            <KitchenOrderCard key={order.id} order={order} />
          ))}
        </div>

        {/* Next Up (Pending) Orders Column */}
        <div className="space-y-3">
          {displayedOrders.filter(o => o.status === 'pending').slice(0, 2).map(order => (
            <KitchenOrderCard key={order.id} order={order} />
          ))}
          {displayedOrders.filter(o => o.status === 'pending').length === 0 && (
            <div className="surface-1 border-premium-subtle rounded-lg p-6 text-center">
              <Clock className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No pending orders</p>
              <p className="text-xs text-muted-foreground mt-1">Use "Add Walk-in" to create one</p>
            </div>
          )}
        </div>
      </div>

      {/* Premium Action Bar - Glass on Primary */}
      <div className="bg-[var(--empawa-primary)] p-4 rounded-b-lg shadow-premium-xl">
        <div className="surface-glass backdrop-blur-md rounded-lg p-3 border border-white/20">
          <div className="flex items-center justify-between">
            {/* Left Section - Primary Actions */}
            <div className="flex gap-2">
              <Dialog open={showAddWalkIn} onOpenChange={setShowAddWalkIn}>
                <DialogTrigger asChild>
                  <IconButton
                    icon={<Plus className="w-5 h-5" />}
                    label="ADD WALK-IN"
                    variant="primary"
                    size="xl"
                    className="bg-[var(--empawa-accent)] text-[var(--on-empawa-accent)] active:scale-95"
                    data-testid="button-add-walkin"
                  />
                </DialogTrigger>
          <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add Walk-in Order</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="walkInCustomerName">Customer Name *</Label>
                <Input
                  id="walkInCustomerName"
                  value={newOrder.customerName}
                  onChange={(e) => setNewOrder(prev => ({ ...prev, customerName: e.target.value }))}
                  placeholder="Enter customer name"
                  data-testid="input-walkin-customer-name"
                />
              </div>
              
              <div>
                <Label htmlFor="walkInCustomerPhone">Phone Number (Optional)</Label>
                <Input
                  id="walkInCustomerPhone"
                  value={newOrder.customerPhone}
                  onChange={(e) => setNewOrder(prev => ({ ...prev, customerPhone: e.target.value }))}
                  placeholder="Enter phone number"
                  data-testid="input-walkin-customer-phone"
                />
              </div>

              <div>
                <Label>Order Type</Label>
                <Select 
                  value={newOrder.orderType} 
                  onValueChange={(value: 'pickup' | 'delivery') => 
                    setNewOrder(prev => ({ ...prev, orderType: value }))
                  }
                >
                  <SelectTrigger data-testid="select-walkin-order-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pickup">Pickup</SelectItem>
                    <SelectItem value="delivery">Delivery</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Order Items</Label>
                  <Button size="sm" variant="outline" onClick={addItemToNewOrder} className="active:scale-95">
                    <Plus className="w-3 h-3 mr-1" />
                    Add Item
                  </Button>
                </div>
                
                {newOrder.items.map((item, index) => (
                  <div key={index} className="flex space-x-2 mb-2 p-2 border rounded">
                    <Select 
                      value={item.menuItemId.toString()} 
                      onValueChange={(value) => updateOrderItem(index, 'menuItemId', parseInt(value))}
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Select item" />
                      </SelectTrigger>
                      <SelectContent>
                        {menuItems.map(menuItem => (
                          <SelectItem key={menuItem.id} value={menuItem.id.toString()}>
                            {menuItem.name} - GH₵{menuItem.price}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    <Input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateOrderItem(index, 'quantity', parseInt(e.target.value) || 1)}
                      className="w-16"
                      placeholder="Qty"
                    />
                    
                    <Button size="sm" variant="outline" onClick={() => removeOrderItem(index)} className="active:scale-95">
                      ×
                    </Button>
                  </div>
                ))}
              </div>

              <div>
                <Label htmlFor="walkInNotes">Special Notes</Label>
                <Textarea
                  id="walkInNotes"
                  value={newOrder.notes}
                  onChange={(e) => setNewOrder(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Any special instructions..."
                  rows={2}
                />
              </div>

              {newOrder.items.length > 0 && (
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="font-medium">Total: GH₵{calculateTotal().toFixed(2)}</p>
                </div>
              )}

              <div className="flex space-x-2">
                <Button 
                  variant="outline" 
                  className="flex-1 active:scale-95"
                  onClick={() => setShowAddWalkIn(false)}
                >
                  Cancel
                </Button>
                <Button 
                  className="flex-1 bg-[var(--empawa-accent)] hover:bg-[#E55A30] text-white active:scale-95"
                  onClick={handleAddWalkIn}
                  disabled={addWalkInMutation.isPending}
                  data-testid="add-walkin-order"
                >
                  Add to Queue
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
            </div>
            
            {/* Right Section - Secondary Actions & Notifications */}
            <div className="flex gap-3">
              <IconButton
                icon={<Users className="w-5 h-5" />}
                label="SALES"
                variant="default"
                size="xl"
                className="bg-[var(--empawa-secondary)] text-[var(--on-empawa-secondary)] active:scale-95"
                data-testid="button-todays-sales"
              />
              
              <IconButton
                icon={<Store className="w-5 h-5" />}
                label="SETTINGS"
                variant="default"
                size="xl"
                className="bg-[var(--empawa-secondary)] text-[var(--on-empawa-secondary)] active:scale-95"
                data-testid="button-settings"
              />
              
              <div className="relative">
                <IconButton
                  icon={<AlertCircle className="w-5 h-5" />}
                  variant="danger"
                  size="xl"
                  data-testid="button-notifications"
                  aria-label={`${notificationCount} notifications - ${notificationCount} orders need attention`}
                  className="active:scale-95"
                />
                {notificationCount > 0 && (
                  <StatusPill 
                    variant="solid" 
                    color="danger" 
                    size="sm" 
                    className="absolute -top-2 -right-2 min-w-[20px] h-5 text-xs"
                  >
                    {notificationCount}
                  </StatusPill>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}