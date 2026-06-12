import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { PaymentConfirmationModal } from '@/components/PaymentConfirmationModal';
import { 
  ArrowLeft, 
  Plus,
  DollarSign,
  User,
  Package,
  Shield,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  XCircle,
  Clock,
  Phone,
  Calendar,
  TrendingUp,
  ChevronRight,
  History,
  CreditCard,
  X,
  Search,
  Sparkles,
  Users,
  Check,
  ShoppingCart,
  Calculator
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { QuickSaleCore } from '@/components/QuickSaleCore';
import { QuickSaleInterface } from '@/components/QuickSaleInterface';
import { MultiItemSaleInterface } from '@/components/MultiItemSaleInterface';
import { ElegantPosSuggestion } from '@/components/ElegantPosSuggestion';
import { DetailedFlowTriggers } from '@/components/DetailedFlowTriggers';
import { CatalogAddItem } from '@/components/CatalogAddItem';
import { CartPanel } from '@/components/CartPanel';
import { useFeatureFlag } from '@/lib/feature-flags';
import { usePosPreference } from '@/hooks/use-pos-preference';
import { useScreenSize } from '@/hooks/use-screen-size';
import { useSellerContext } from '@/hooks/use-seller-context';

interface SaleData {
  productName: string;
  amount: number;
  customerName?: string;
  customerPhone?: string;
  paymentType: 'cash' | 'mobile_money' | 'credit';
  description?: string;
  dueDate?: string;
}

interface SaleItem {
  id?: number;
  productName: string;
  quantity: string;
  unitPrice: number;
  totalPrice: number;
  itemReferenceCode?: string;
}

interface MultiItemSaleData {
  items: SaleItem[];
  customerName?: string;
  customerPhone?: string;
  paymentType: 'cash' | 'mobile_money' | 'credit';
  totalAmount: number;
  description?: string;
  dueDate?: string;
  referenceTransactionId?: number;
}

interface CustomerProfile {
  id: number;
  customerName: string;
  customerPhone: string;
  totalPurchases: string;
  purchaseCount: number;
  lastPurchaseDate?: string;
  lastPurchaseAmount?: string;
  creditBalance?: string;
  preferredPaymentMethod?: string;
  notes?: string;
}

interface PaymentTracking {
  id: number;
  amount: string;
  paymentMethod: string;
  status: string;
  dueDate?: string;
  createdAt: string;
}

const formatCurrency = (amount: number | string) => `GH₵${parseFloat(amount.toString()).toFixed(2)}`;

export default function SellerRecordSaleEnhanced() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Record Sale Mutation
  const recordSale = useMutation({
    mutationFn: async (data: SaleData) => {
      return await apiRequest(`/api/sales/record`, {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },
    onSuccess: (result: any) => {
      // Primary success toast
      toast({
        title: "Sale Recorded!",
        description: `Sale of GH₵${saleData.amount.toFixed(2)} recorded successfully`,
      });
      
      // Connection point: Customer profile link toast (if customer exists)
      if (saleData.customerName && result?.customerId) {
        setTimeout(() => {
          toast({
            title: "💡 Customer Insight",
            description: `View ${saleData.customerName}'s profile?`,
            action: (
              <button
                onClick={() => navigate(`/customer-detail/${result.customerId}`)}
                className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                data-testid="button-view-customer-profile"
              >
                View Profile
              </button>
            ),
          });
        }, 1500); // Show after a brief delay
      }
      
      // Reset form
      setSaleData({
        productName: '',
        amount: 0,
        customerName: '',
        customerPhone: '',
        paymentType: 'cash'
      });
      // TODO: Navigate to success page or refresh data
    },
    onError: (error: any) => {
      toast({
        title: "Error Recording Sale",
        description: error.message || "Failed to record sale. Please try again.",
        variant: "destructive",
      });
    }
  });
  const { currentUser } = useSellerContext();
  
  // Generate stable session ID for cart consistency
  const [sessionId] = useState(() => `seller-${currentUser?.id || "demo"}-${Date.now()}`);
  
  // Feature flags
  const simplifiedUI = useFeatureFlag('FF_SIMPLIFIED_SELLER_UI');
  const isQuickSaleModeEnabled = useFeatureFlag('FF_QUICK_SALE_MODE');
  const isDetailedSaleModeEnabled = useFeatureFlag('FF_DETAILED_SALE_MODE');
  const isInterfaceToggleEnabled = useFeatureFlag('FF_INTERFACE_COMPLEXITY_TOGGLE');
  
  // POS preference management
  const screenSize = useScreenSize();
  const {
    currentMode,
    shouldShowSuggestion,
    isEligibleForPOS,
    switchMode,
    dismissSuggestion
  } = usePosPreference();
  
  // Interface state - directly use POS preference system
  const useQuickInterface = currentMode === 'quick';
  
  // Legacy toggle function for backward compatibility
  const setUseQuickInterface = (quick: boolean) => {
    switchMode(quick ? 'quick' : 'pos');
  };
  
  const [saleData, setSaleData] = useState<SaleData>({
    productName: '',
    amount: 0,
    customerName: '',
    customerPhone: '',
    paymentType: 'cash',
    description: '',
    dueDate: ''
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [showCustomerSidebar, setShowCustomerSidebar] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerProfile | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  
  // Restored features from simplified version
  const [selectedProduct, setSelectedProduct] = useState('');
  const [customProductInput, setCustomProductInput] = useState('');
  const [paymentDuration, setPaymentDuration] = useState('7days');
  const [customDate, setCustomDate] = useState('');
  const [referenceCode, setReferenceCode] = useState('');
  const [codeValidation, setCodeValidation] = useState<{status: 'idle' | 'validating' | 'valid' | 'invalid', message?: string}>({status: 'idle'});
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showDuplicates, setShowDuplicates] = useState(false);
  const [duplicateCustomers, setDuplicateCustomers] = useState<any[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showAddMoreItems, setShowAddMoreItems] = useState(false);
  const [addedQuickProducts, setAddedQuickProducts] = useState<string[]>([]);
  const [productAmounts, setProductAmounts] = useState<Record<string, number>>({});

  // Phase 3: Multi-Item Management State
  const [isMultiItemMode, setIsMultiItemMode] = useState(false);
  const [isQuickSaleMode, setIsQuickSaleMode] = useState(true); // Default to quick sale mode
  
  // Calculator state for quick mode
  const [display, setDisplay] = useState('0.00');
  const [previousValue, setPreviousValue] = useState(0);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  // Calculator logic
  const handleCalculatorClick = (value: string) => {
    if (value === '=') {
      if (operator && previousValue !== null) {
        const result = previousValue + parseFloat(display);
        setDisplay(result.toFixed(2));
        setOperator(null);
        setPreviousValue(0);
        setWaitingForOperand(false);
      }
    } else if (['+', '-', '×', '÷'].includes(value)) {
      if (!waitingForOperand) {
        setPreviousValue(parseFloat(display));
        setWaitingForOperand(true);
        setOperator(value);
      }
    } else if (value === '.') {
      if (!display.includes('.')) {
        setDisplay(display + '.');
      }
    } else {
      if (waitingForOperand) {
        setDisplay(value);
        setWaitingForOperand(false);
      } else {
        setDisplay(display === '0' ? value : display + value);
      }
    }
  };
  const [multiItemData, setMultiItemData] = useState<MultiItemSaleData>({
    items: [],
    totalAmount: 0,
    paymentType: 'cash'
  });
  const [currentItem, setCurrentItem] = useState<Partial<SaleItem>>({
    productName: '',
    quantity: '1',
    unitPrice: 0,
    totalPrice: 0
  });
  const [showItemManager, setShowItemManager] = useState(false);
  const [editingItemId, setEditingItemId] = useState<number | null>(null);

  const stepTitles = {
    1: "Reference Code Check",
    1.5: "Confirm Order Details",
    2: "Payment Type",
    3: "Customer Selection", 
    4: "Sale Amount",
    4.5: "Item Amounts",
    5: "Product Selection",
    5.5: "Payment Method",
    6: "Review & Confirm"
  };

  // Quick customer suggestions with trust indicators (like the simplified version)
  const quickCustomers = [
    { name: 'Afia', phone: '+233244123456', trustLevel: 'high', history: '8/8 payments' },
    { name: 'Kojo', phone: '+233201234567', trustLevel: 'medium', history: '3/4 payments' },
    { name: 'Ama', phone: '+233267890123', trustLevel: 'high', history: '5/5 payments' },
    { name: 'Kwame', phone: '+233209876543', trustLevel: 'low', history: '1/3 payments' }
  ];

  // Get trust color and icon (from simplified version)
  const getTrustColor = (level: string) => {
    switch(level) {
      case 'high': return 'border-green-500 text-green-600 bg-green-50';
      case 'medium': return 'border-yellow-500 text-yellow-600 bg-yellow-50';
      case 'low': return 'border-red-500 text-red-600 bg-red-50';
      default: return 'border-gray-500 text-gray-600 bg-gray-50';
    }
  };

  const getTrustIcon = (level: string) => {
    switch(level) {
      case 'high': return '✓';
      case 'medium': return '⚠';
      case 'low': return '⚡';
      default: return '?';
    }
  };

  // Product options from simplified version
  const quickProducts = [
    { name: 'Rice', icon: '🍚', popular: true },
    { name: 'Gari', icon: '🌾', popular: true },
    { name: 'Plantain', icon: '🍌', popular: true },
    { name: 'Mixed Items', icon: '🛒', popular: false }
  ];

  // Comprehensive Ghana products list for suggestions
  const ghanaProducts = [
    // Staples
    'Rice', 'Gari', 'Plantain', 'Yam', 'Cocoyam', 'Cassava', 'Kenkey', 'Banku',
    'Fufu', 'Maize', 'Millet', 'Sorghum', 'Sweet Potato',
    
    // Proteins
    'Chicken', 'Beef', 'Goat Meat', 'Fish', 'Tilapia', 'Salmon', 'Tuna', 'Eggs',
    'Beans', 'Cowpea', 'Groundnuts', 'Palm Nut', 'Soya Beans',
    
    // Vegetables
    'Tomato', 'Onion', 'Pepper', 'Okra', 'Garden Eggs', 'Cabbage', 'Lettuce',
    'Carrot', 'Green Beans', 'Spinach', 'Kontomire', 'Bitterleaf',
    
    // Fruits
    'Orange', 'Banana', 'Pineapple', 'Mango', 'Pawpaw', 'Watermelon', 'Coconut',
    'Avocado', 'Lime', 'Lemon',
    
    // Cooking essentials
    'Cooking Oil', 'Palm Oil', 'Salt', 'Sugar', 'Maggi', 'Ginger', 'Garlic',
    'Nutmeg', 'Cloves', 'Curry Powder', 'Shito', 'Dawadawa',
    
    // Common household items
    'Soap', 'Detergent', 'Tissue Paper', 'Bread', 'Biscuits', 'Milk', 'Tea', 'Coffee'
  ];

  // Product validation and suggestions state
  const [productSuggestions, setProductSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [validationMessage, setValidationMessage] = useState('');

  // Product suggestion function
  const getProductSuggestions = (input: string): string[] => {
    if (!input.trim()) return [];
    const query = input.toLowerCase().trim();
    return ghanaProducts
      .filter(product => product.toLowerCase().includes(query))
      .slice(0, 8) // Show max 8 suggestions
      .sort((a, b) => {
        // Prioritize exact matches and starts-with matches
        const aLower = a.toLowerCase();
        const bLower = b.toLowerCase();
        const aStartsWith = aLower.startsWith(query);
        const bStartsWith = bLower.startsWith(query);
        
        if (aStartsWith && !bStartsWith) return -1;
        if (!aStartsWith && bStartsWith) return 1;
        return a.localeCompare(b);
      });
  };

  // Product validation function
  const validateProduct = (input: string): string => {
    if (!input.trim()) return '';
    
    const hasQuantity = /\d/.test(input); // Check if contains numbers
    const hasUnit = /\b(kg|g|bags?|bowls?|pieces?|litres?|ml|cups?|sachets?|tins?|bottles?)\b/i.test(input);
    
    if (!hasQuantity && !hasUnit) {
      return '💡 Add quantity (e.g. "Rice 5kg" or "Tomato 3 pieces")';
    }
    
    if (hasQuantity && !hasUnit) {
      return '💡 Add unit (e.g. kg, pieces, bowls, bags)';
    }
    
    return ''; // Valid format
  };

  // Payment duration options from simplified version
  const durationOptions = [
    { value: '7days', label: '7 days', popular: true },
    { value: '2weeks', label: '2 weeks', popular: true },
    { value: '1month', label: '1 month', popular: false },
    { value: 'custom', label: 'Custom', popular: false }
  ];

  // Mock customer database for advanced search (includes duplicates)
  const allCustomers = [
    ...quickCustomers,
    { name: 'Afia', phone: '+233555123456', trustLevel: 'high', history: '4/4 payments' }, // Duplicate Afia
    { name: 'Mary Osei', phone: '+233278901234', trustLevel: 'medium', history: '2/3 payments' },
    { name: 'John Mensah', phone: '+233245678901', trustLevel: 'high', history: '6/6 payments' },
    { name: 'Grace Asante', phone: '+233234567890', trustLevel: 'low', history: '1/4 payments' },
    { name: 'David Oppong', phone: '+233267891234', trustLevel: 'medium', history: '5/7 payments' }
  ];

  // Fetch customer list for quick selection
  const { data: customers = [] } = useQuery({
    queryKey: ['/api/customers'],
    enabled: currentStep === 2
  });

  // Fetch top customers for quick access
  const { data: topCustomers = [] } = useQuery({
    queryKey: ['/api/customers/top/5'],
    enabled: currentStep === 2
  });

  // Fetch customer details when phone is entered
  const { data: customerProfile } = useQuery({
    queryKey: ['/api/customers/by-phone', saleData.customerPhone],
    queryFn: () => {
      if (!saleData.customerPhone || saleData.customerPhone.length < 10) return null;
      
      // Find customer by phone in our customers list
      const customer = (customers as CustomerProfile[])?.find((c: CustomerProfile) => c.customerPhone === saleData.customerPhone);
      return customer || null;
    },
    enabled: !!saleData.customerPhone && saleData.customerPhone.length >= 10
  });

  // Fetch customer payment history
  const { data: pendingPayments = [] } = useQuery({
    queryKey: ['/api/payments/pending'],
    enabled: !!customerProfile
  });

  // Auto-fill customer name when phone matches existing customer
  useEffect(() => {
    if (customerProfile && !saleData.customerName) {
      setSaleData(prev => ({
        ...prev,
        customerName: customerProfile.customerName
      }));
      setSelectedCustomer(customerProfile);
      setShowCustomerSidebar(true);
    }
  }, [customerProfile, saleData.customerName]);

  // Step validation logic (updated for 6-step CashApp flow with confirmation)
  const isStepValid = () => {
    switch(currentStep) {
      case 1: return true; // Reference code step - always valid
      case 1.5: return true; // Reference code confirmation - always valid
      case 2: return saleData.paymentType === 'cash' || saleData.paymentType === 'credit' || saleData.paymentType === 'mobile_money';
      case 3: return saleData.customerName?.trim() && saleData.customerPhone?.trim();
      case 4: return saleData.amount > 0; // Amount only step
      case 5: return saleData.productName?.trim() && 
               (saleData.paymentType !== 'credit' || 
                (paymentDuration !== 'custom' || customDate.trim())); // Product only step
      case 6: return true; // Review step - always valid
      default: return false;
    }
  };

  // Reference code validation (from simplified version)
  const validateReferenceCode = async (code: string) => {
    if (!code.trim()) {
      setCodeValidation({status: 'idle'});
      return;
    }

    setCodeValidation({status: 'validating'});
    
    setTimeout(() => {
      if (code.toUpperCase().startsWith('RC') && code.length >= 6) {
        setCodeValidation({
          status: 'valid', 
          message: 'Valid - helps customer build credit profile'
        });
        
        // Auto-populate fields based on reference code
        if (code.toUpperCase() === 'RC123456' || code.toUpperCase() === 'RCRICE24') {
          setSaleData(prev => ({
            ...prev,
            customerName: 'Akosua Mensah',
            customerPhone: '+233244567890',
            productName: 'Rice (5kg bags)',
            amount: 45.00
          }));
          setSelectedProduct('Rice');
          
          // Show helpful message
          toast({
            title: "Fields Auto-Populated! 🎯",
            description: "Customer info, product, and amount filled from reference code",
          });
        }
      } else {
        setCodeValidation({
          status: 'invalid', 
          message: 'Reference code not found'
        });
      }
    }, 800);
  };

  // Customer search functionality (from simplified version)
  const handleCustomerSearch = (query: string) => {
    setSearchQuery(query);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }
    
    const results = allCustomers.filter(customer => 
      customer.name.toLowerCase().includes(query.toLowerCase()) ||
      customer.phone.includes(query)
    );
    setSearchResults(results);
  };

  // Duplicate customer detection (from simplified version)
  const selectCustomerWithDuplicateCheck = (customer: any) => {
    const duplicates = allCustomers.filter(c => 
      c.name.toLowerCase() === customer.name.toLowerCase() && c.phone !== customer.phone
    );
    
    if (duplicates.length > 0) {
      setDuplicateCustomers([customer, ...duplicates]);
      setShowDuplicates(true);
    } else {
      setSaleData(prev => ({
        ...prev,
        customerName: customer.name,
        customerPhone: customer.phone
      }));
      setSearchQuery('');
      setSearchResults([]);
    }
  };

  // Merge duplicate accounts (from simplified version)
  const mergeDuplicateAccounts = (primaryCustomer: any) => {
    setSaleData(prev => ({
      ...prev,
      customerName: primaryCustomer.name,
      customerPhone: primaryCustomer.phone
    }));
    setShowDuplicates(false);
    setDuplicateCustomers([]);
    setSearchQuery('');
    setSearchResults([]);
    toast({
      title: "Accounts merged",
      description: `${primaryCustomer.name} accounts combined successfully.`,
      variant: "default",
    });
  };

  // Phase 3: Multi-Item Management Functions
  const addItemToMultiSale = () => {
    if (!currentItem.productName || !currentItem.unitPrice) {
      toast({
        title: "Missing Information",
        description: "Please enter product name and price",
        variant: "destructive",
      });
      return;
    }

    const newItem: SaleItem = {
      productName: currentItem.productName || '',
      quantity: currentItem.quantity || '1',
      unitPrice: currentItem.unitPrice || 0,
      totalPrice: (currentItem.unitPrice || 0) * parseFloat(currentItem.quantity || '1'),
    };

    setMultiItemData(prev => {
      const newItems = [...prev.items, newItem];
      const newTotal = newItems.reduce((sum, item) => sum + item.totalPrice, 0);
      
      return {
        ...prev,
        items: newItems,
        totalAmount: newTotal
      };
    });

    // Reset current item form
    setCurrentItem({
      productName: '',
      quantity: '1',
      unitPrice: 0,
      totalPrice: 0
    });

    toast({
      title: "Item Added",
      description: `${newItem.productName} added to sale`,
    });
  };

  const removeItemFromMultiSale = (index: number) => {
    setMultiItemData(prev => {
      const newItems = prev.items.filter((_, i) => i !== index);
      const newTotal = newItems.reduce((sum, item) => sum + item.totalPrice, 0);
      
      return {
        ...prev,
        items: newItems,
        totalAmount: newTotal
      };
    });

    toast({
      title: "Item Removed",
      description: "Item removed from sale",
    });
  };

  const updateItemPrice = (index: number, newPrice: number, newQuantity?: string) => {
    setMultiItemData(prev => {
      const newItems = [...prev.items];
      const quantity = newQuantity || newItems[index].quantity;
      newItems[index] = {
        ...newItems[index],
        unitPrice: newPrice,
        quantity,
        totalPrice: newPrice * parseFloat(quantity)
      };
      
      const newTotal = newItems.reduce((sum, item) => sum + item.totalPrice, 0);
      
      return {
        ...prev,
        items: newItems,
        totalAmount: newTotal
      };
    });
  };

  const handleNext = () => {
    if (currentStep < 6 && isStepValid()) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep === 1.5) {
      setCurrentStep(1);
    } else if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Select a customer from the list
  const selectCustomer = (customer: CustomerProfile) => {
    setSaleData(prev => ({
      ...prev,
      customerName: customer.customerName,
      customerPhone: customer.customerPhone
    }));
    setSelectedCustomer(customer);
    setShowCustomerSidebar(true);
  };

  // Calculate customer risk based on real data
  const customerRisk = React.useMemo(() => {
    if (!customerProfile) return null;

    const totalPurchases = parseFloat(customerProfile.totalPurchases);
    const creditBalance = parseFloat(customerProfile.creditBalance || '0');
    const purchaseCount = customerProfile.purchaseCount;

    // Calculate trust score based on actual data
    let trustScore = 50; // Base score
    
    if (purchaseCount >= 10) trustScore += 20;
    else if (purchaseCount >= 5) trustScore += 10;
    
    if (totalPurchases >= 500) trustScore += 20;
    else if (totalPurchases >= 200) trustScore += 10;
    
    if (creditBalance === 0) trustScore += 15;
    else if (creditBalance < 50) trustScore += 5;
    else if (creditBalance > 200) trustScore -= 20;

    // Determine status and limits
    let status: 'approved' | 'limited' | 'declined';
    let maxCredit = 0;
    
    if (trustScore >= 80) {
      status = 'approved';
      maxCredit = 200;
    } else if (trustScore >= 60) {
      status = 'approved';  
      maxCredit = 100;
    } else if (trustScore >= 40) {
      status = 'limited';
      maxCredit = 50;
    } else {
      status = 'declined';
      maxCredit = 0;
    }

    return {
      trustScore: Math.min(trustScore, 100),
      paymentHistory: `${purchaseCount} purchases`,
      currentCredit: creditBalance,
      riskLevel: trustScore >= 70 ? 'low' : trustScore >= 50 ? 'medium' : 'high',
      maxCredit,
      status
    };
  }, [customerProfile]);

  // Handle payment confirmation success
  const handlePaymentConfirmed = (paymentDetails: any) => {
    setShowSuccess(true);
    toast({
      title: "🎉 Sale Recorded!",
      description: `Sale recorded successfully! Customer profile updated.`,
    });
    
    // Connection point: Customer profile link toast (if customer exists)
    if (saleData.customerName && paymentDetails?.customerId) {
      setTimeout(() => {
        toast({
          title: "💡 Customer Insight",
          description: `View ${saleData.customerName}'s profile?`,
          action: (
            <button
              onClick={() => navigate(`/customer-detail/${paymentDetails.customerId}`)}
              className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
              data-testid="button-view-customer-profile"
            >
              View Profile
            </button>
          ),
        });
      }, 2000); // Show after success animation
    }
    
    // Navigate back to dashboard after showing success animation (extended delay for connection discovery)
    setTimeout(() => navigate('/seller'), 7000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!saleData.productName || saleData.amount <= 0) {
      toast({
        title: "Missing Information",
        description: "Please fill in product name and amount.",
        variant: "destructive",
      });
      return;
    }

    if (saleData.paymentType === 'credit' && !saleData.customerName) {
      toast({
        title: "Credit Sale Missing Info",
        description: "Customer name is required for credit sales.",
        variant: "destructive",
      });
      return;
    }

    // Credit risk validation
    if (saleData.paymentType === 'credit' && customerRisk) {
      if (customerRisk.status === 'declined') {
        toast({
          title: "Credit Sale Not Recommended",
          description: "This customer has high credit risk. Please consider cash payment.",
          variant: "destructive",
        });
        return;
      }
      
      if (customerRisk.status === 'limited' && saleData.amount > customerRisk.maxCredit) {
        toast({
          title: "Amount Exceeds Credit Limit",
          description: `Maximum credit for this customer is GH₵${customerRisk.maxCredit}. Please reduce the amount.`,
          variant: "destructive",
        });
        return;
      }
    }

    // Open payment confirmation modal
    setShowPaymentModal(true);
  };

  // Auto-scroll to action area when step changes (mobile UX fix)
  useEffect(() => {
    const timer = setTimeout(() => {
      const stepContent = document.querySelector('[data-step-content]');
      if (stepContent && window.innerWidth <= 768) {
        stepContent.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start',
          inline: 'nearest'
        });
      }
    }, 300); // Small delay for smooth transition
    
    return () => clearTimeout(timer);
  }, [currentStep]);

  // Show Quick Sale interface if enabled and user prefers it
  if (isQuickSaleModeEnabled && useQuickInterface) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-6">
        <div className="max-w-md mx-auto p-4">
          {/* Header with back button aligned to card */}
          <div className="mb-4">
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                onClick={() => navigate('/seller')}
                className="p-2"
                data-testid="button-back-to-dashboard"
              >
                <ArrowLeft className="w-6 h-6" />
              </Button>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Sell Now</h1>
              <div className="w-10"></div> {/* Spacer for centering */}
              
              {!simplifiedUI && isInterfaceToggleEnabled && isDetailedSaleModeEnabled && (
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-600 dark:text-gray-300">Quick</span>
                  <Switch
                    checked={!useQuickInterface}
                    onCheckedChange={(checked) => setUseQuickInterface(!checked)}
                    data-testid="switch-interface-mode"
                  />
                  <span className="text-sm text-gray-600 dark:text-gray-300">Detailed</span>
                </div>
              )}
            </div>
          </div>

          {/* Elegant POS Suggestion */}
          <ElegantPosSuggestion
            isEligible={isEligibleForPOS}
            screenSize={screenSize.isMobile ? 'mobile' : screenSize.isTablet ? 'tablet' : 'desktop'}
            businessType="retail"
            onToggleMode={switchMode}
            currentMode={currentMode}
            showSuggestion={shouldShowSuggestion}
            onDismiss={dismissSuggestion}
          />

          {/* Smart Detailed Flow Triggers - Context-aware suggestions */}
          {currentMode === 'quick' && (
            <DetailedFlowTriggers
              customerName={saleData.customerName}
              isRepeatCustomer={selectedCustomer !== null}
              customerOrderHistory={selectedCustomer?.purchaseCount || 0}
              totalAmount={isMultiItemMode ? multiItemData.totalAmount : saleData.amount}
              itemCount={isMultiItemMode ? multiItemData.items.length : 1}
              hasCredit={saleData.paymentType === 'credit' || multiItemData.paymentType === 'credit'}
              dailyOrderCount={0} // TODO: Connect to daily sales analytics
              recentGrowthRate={0} // TODO: Connect to growth metrics
              businessType="retail"
              onSwitchToDetailed={() => {
                // Switch to detailed/pos mode with context preservation
                setIsQuickSaleMode(false);
                toast({
                  title: "Switching to Detailed Flow",
                  description: "Enhanced features activated for better sales management",
                });
              }}
              onDismiss={(triggerType) => {
                // Track dismissed triggers to avoid re-showing
                console.log(`Dismissed trigger: ${triggerType}`);
              }}
            />
          )}

          {/* Streamlined Quick Sale Interface - Default Mode */}
          <QuickSaleCore
            sellerId={parseInt(currentUser?.id || "999999")}
            onSaleComplete={(sale) => {
              toast({
                title: "Sale Successful! 🎉",
                description: `Your sale has been recorded and is ready for customer receipt.`,
              });
              
              // Optionally navigate or refresh data
            }}
          />

          {/* Multi-Item Interface (when activated) */}
          {isMultiItemMode && (
            <MultiItemSaleInterface
              onBackToQuickSale={() => setIsMultiItemMode(false)}
              onSaleComplete={(saleId) => {
                // Handle multi-item sale completion
                toast({
                  title: "Multi-Item Sale Completed!",
                  description: "Sale recorded successfully with all items."
                });
                
                // Reset to Quick Sale mode
                setIsMultiItemMode(false);
                
                // Optional: redirect to sale confirmation or dashboard
                navigate('/seller');
              }}
              forceMobileLayout={currentMode === 'quick'}
              initialCustomerData={{
                name: saleData.customerName || '',
                phone: saleData.customerPhone || ''
              }}
            />
          )}
        </div>
      </div>
    );
  }

  // Detailed sale interface (wrapped in feature flag)
  if (!isDetailedSaleModeEnabled) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <Card className="max-w-md p-8 text-center">
          <CardContent>
            <AlertCircle className="w-16 h-16 mx-auto text-orange-500 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Feature Not Available</h2>
            <p className="text-gray-600 dark:text-gray-300">
              The detailed sale interface is currently disabled. Please use Quick Sale mode.
            </p>
            <Button 
              onClick={() => setUseQuickInterface(true)}
              className="mt-4"
              data-testid="button-switch-to-quick-sale"
            >
              Switch to Quick Sale
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-32 md:pb-24">
      {/* Header with navigation and mode toggle */}
      <div className="max-w-6xl mx-auto px-4 pt-4">
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/seller')}
            className="p-2"
            data-testid="button-back-to-dashboard-detailed"
          >
            <ArrowLeft className="w-6 h-6" />
          </Button>
          
          {/* Always show POS Suggestion when eligible (covers both traditional toggle and POS features) */}
          <ElegantPosSuggestion
            isEligible={isEligibleForPOS}
            screenSize={screenSize.isMobile ? 'mobile' : screenSize.isTablet ? 'tablet' : 'desktop'}
            businessType="retail"
            onToggleMode={switchMode}
            currentMode={currentMode}
            showSuggestion={shouldShowSuggestion}
            onDismiss={dismissSuggestion}
          />
          
          {/* Legacy interface toggle for non-POS eligible users */}
          {!isEligibleForPOS && !simplifiedUI && isInterfaceToggleEnabled && isQuickSaleModeEnabled && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 dark:text-gray-300">Quick</span>
              <Switch
                checked={!useQuickInterface}
                onCheckedChange={(checked) => setUseQuickInterface(!checked)}
                data-testid="switch-interface-mode-detailed"
              />
              <span className="text-sm text-gray-600 dark:text-gray-300">Detailed</span>
            </div>
          )}
        </div>
      </div>
      
      <div className="flex max-w-6xl mx-auto px-2 sm:px-4">
        
        {/* Main Content - Mobile Optimized */}
        <div className={`transition-all duration-300 w-full ${
          showCustomerSidebar 
            ? 'max-w-2xl' 
            : 'max-w-md mx-auto sm:max-w-lg md:max-w-xl'
        }`}>
          
          {/* Header - Full Width Mobile */}
          <Card className="bg-gradient-to-r from-emerald-500 to-green-600 text-white border-0 rounded-none md:rounded-b-xl -mx-2 sm:mx-0">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => navigate('/seller')}
                  className="text-white hover:bg-white/20"
                  data-testid="button-back-dashboard"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <div className="text-center">
                  <h1 className="text-xl font-bold">Record Your Sale</h1>
                  <div className="text-emerald-100 text-sm">Keep track and grow your business! 📈</div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowCustomerSidebar(!showCustomerSidebar)}
                  className="text-white hover:bg-white/20"
                  data-testid="button-toggle-sidebar"
                >
                  <History className="w-5 h-5" />
                </Button>
              </div>
              
              {/* Progress Indicator */}
              <div className="bg-white/10 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="text-emerald-100 text-sm">{stepTitles[currentStep as keyof typeof stepTitles]}</span>
                  <span className="text-white text-xs">Step {currentStep} of 6</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="p-4">
            
            {/* Step 1: Reference Code Check - The Logical Start */}
            {currentStep === 1 && (
              <div className="space-y-6" data-step-content>
                <Card className="shadow-lg border-2 border-blue-200">
                  <CardContent className="p-8">
                    <div className="text-center mb-6">
                      <Shield className="w-12 h-12 mx-auto mb-4 text-blue-600" />
                      <h2 className="text-2xl font-bold text-gray-800 mb-2">Quick Start</h2>
                      <p className="text-gray-600">Does your customer have a reference code?</p>
                      <p className="text-sm text-gray-500 mt-2">This will auto-fill all details and save time!</p>
                    </div>
                    
                    <div className="relative mb-6">
                      <Shield className="absolute left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-400" />
                      <Input
                        value={referenceCode}
                        onChange={(e) => {
                          setReferenceCode(e.target.value);
                          validateReferenceCode(e.target.value);
                        }}
                        className="pl-14 pr-14 h-16 text-xl rounded-xl border-2"
                        placeholder="Enter reference code (e.g. RC123456)..."
                        data-testid="reference-code-input"
                      />
                      {codeValidation.status === 'validating' && (
                        <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                          <div className="w-6 h-6 border-2 border-gray-400 border-t-blue-500 rounded-full animate-spin"></div>
                        </div>
                      )}
                      {codeValidation.status === 'valid' && (
                        <CheckCircle className="absolute right-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-green-500" />
                      )}
                      {codeValidation.status === 'invalid' && (
                        <XCircle className="absolute right-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-red-500" />
                      )}
                    </div>

                    {/* Validation feedback */}
                    {codeValidation.status === 'valid' && (
                      <div className="flex items-center gap-3 mb-6 p-4 bg-green-50 rounded-xl border border-green-200">
                        <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                        <div>
                          <div className="text-green-800 font-semibold">Reference Code Valid!</div>
                          <div className="text-green-700 text-sm">{codeValidation.message}</div>
                        </div>
                      </div>
                    )}
                    
                    {codeValidation.status === 'invalid' && (
                      <div className="flex items-center gap-3 mb-6 p-4 bg-red-50 rounded-xl border border-red-200">
                        <XCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
                        <div>
                          <div className="text-red-800 font-semibold">Code Not Found</div>
                          <div className="text-red-700 text-sm">{codeValidation.message}</div>
                        </div>
                      </div>
                    )}

                    {referenceCode.trim() === '' && (
                      <div className="text-center mb-6 p-4 bg-gray-50 rounded-xl">
                        <div className="text-gray-600">
                          💡 <strong>Pro tip:</strong> Reference codes auto-fill everything!<br/>
                          <span className="text-sm">Try: RC123456 or RCRICE24</span>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="space-y-4">
                      {codeValidation.status === 'valid' && (
                        <>
                          <Button 
                            onClick={() => setCurrentStep(1.5)} // Go to confirmation step first
                            className="w-full h-14 text-lg bg-green-600 hover:bg-green-700 text-white rounded-xl"
                            data-testid="proceed-with-reference"
                          >
                            <CheckCircle className="w-6 h-6 mr-2" />
                            Confirm Order Details
                          </Button>
                        </>
                      )}
                      
                      <Button 
                        variant="outline"
                        onClick={() => {
                          // Clear auto-filled data if coming from reference code
                          if (codeValidation.status === 'valid') {
                            setSaleData({
                              productName: '',
                              amount: 0,
                              customerName: '',
                              customerPhone: '',
                              paymentType: 'cash',
                              description: '',
                              dueDate: ''
                            });
                            setSelectedProduct('');
                            setReferenceCode('');
                            setCodeValidation({status: 'idle'});
                            setAddedQuickProducts([]);
                            setShowAddMoreItems(false);
                            setProductAmounts({});
                          }
                          setCurrentStep(2);
                        }}
                        className="w-full h-14 text-lg border-2 rounded-xl"
                        data-testid="manual-entry"
                      >
                        {referenceCode.trim() === '' ? 'No Reference Code - Manual Entry' : 'Start Over Manually'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Step 1.5: Reference Code Confirmation */}
            {currentStep === 1.5 && (
              <Card className="shadow-lg" data-step-content>
                <CardContent className="p-8">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="w-8 h-8 text-green-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-green-800">Reference Code Valid!</h3>
                    <p className="text-gray-600 mt-2">Auto-filled order details found</p>
                  </div>

                  <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6 mb-6">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-green-700 font-medium">Customer:</span>
                        <span className="text-green-800 font-semibold">{saleData.customerName}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-green-700 font-medium">Product:</span>
                        <span className="text-green-800 font-semibold">{saleData.productName}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-green-700 font-medium">Amount:</span>
                        <span className="text-2xl font-bold text-green-600">{formatCurrency(saleData.amount)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Button
                      onClick={() => setCurrentStep(5)} // SKIP Steps 2,3,4 - Smart Fast Track!
                      className="w-full h-14 text-lg font-semibold bg-green-600 hover:bg-green-700 text-white"
                      data-testid="confirm-reference-order"
                    >
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Proceed with This Order
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setCurrentStep(2)} // Go through full flow for modifications
                      className="w-full h-14 text-lg font-medium border-2"
                      data-testid="modify-reference-order"
                    >
                      I Want to Modify
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 2: Payment Type Selection (Manual Flow) */}
            {currentStep === 2 && (
              <Card className="shadow-lg" data-step-content>
                <CardContent className="p-6 space-y-4">
                  <Label className="text-base font-medium">Choose payment type:</Label>
                  <div className="grid grid-cols-1 gap-4">
                    <Card 
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        saleData.paymentType === 'cash' 
                          ? 'ring-2 ring-green-600 bg-green-50 dark:bg-green-900/20' 
                          : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}
                      onClick={() => {
                        setSaleData({...saleData, paymentType: 'cash'});
                        setCurrentStep(3);
                      }}
                      data-testid="payment-type-cash"
                    >
                      <CardContent className="p-6 text-center">
                        <DollarSign className="w-12 h-12 mx-auto mb-3 text-green-600" />
                        <h3 className="font-semibold mb-2">Cash Payment</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Customer paid immediately
                        </p>
                        <Badge className="mt-3 bg-green-100 text-green-800">Instant Receipt</Badge>
                      </CardContent>
                    </Card>

                    <Card 
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        saleData.paymentType === 'credit' 
                          ? 'ring-2 ring-green-600 bg-blue-50 dark:bg-blue-900/20' 
                          : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}
                      onClick={() => {
                        setSaleData({...saleData, paymentType: 'credit'});
                        setCurrentStep(3);
                      }}
                      data-testid="payment-type-credit"
                    >
                      <CardContent className="p-6 text-center">
                        <CreditCard className="w-12 h-12 mx-auto mb-3 text-blue-600" />
                        <h3 className="font-semibold mb-2">Credit Sale</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Customer will pay later
                        </p>
                        <Badge className="mt-3 bg-blue-100 text-blue-800">Builds Credit Score</Badge>
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 3: Customer Lookup (Streamlined like simplified version) */}
            {currentStep === 3 && (
              <div className="space-y-4" data-step-content>
                {/* Quick Customer Suggestions with Trust Indicators */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-700">Quick Customer Selection</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="grid grid-cols-2 gap-2">
                      {quickCustomers.map((customer) => (
                        <div 
                          key={customer.phone}
                          className={`p-3 border-2 rounded-lg cursor-pointer transition-all hover:shadow-md ${getTrustColor(customer.trustLevel)}`}
                          onClick={() => {
                            selectCustomerWithDuplicateCheck(customer);
                          }}
                          data-testid={`quick-customer-${customer.name.toLowerCase()}`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-sm">{customer.name}</span>
                            <span className="text-lg">{getTrustIcon(customer.trustLevel)}</span>
                          </div>
                          <div className="text-xs opacity-75">{customer.history}</div>
                          <div className="text-xs opacity-60 mt-1">{customer.phone}</div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Advanced Customer Search */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-700">Search Customer</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-4">
                    <div className="relative">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          value={searchQuery}
                          onChange={(e) => handleCustomerSearch(e.target.value)}
                          className="pl-10"
                          placeholder="Search customer name or phone..."
                          data-testid="customer-search-input"
                        />
                      </div>

                      {/* Search Results Dropdown */}
                      {searchResults.length > 0 && (
                        <div className="absolute top-12 left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-64 overflow-y-auto">
                          {searchResults.map((customer) => (
                            <div
                              key={customer.phone}
                              className="flex items-center justify-between p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
                              onClick={() => selectCustomerWithDuplicateCheck(customer)}
                              data-testid={`search-result-${customer.name.toLowerCase().replace(' ', '-')}`}
                            >
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">{customer.name}</span>
                                  <span className={`text-lg ${getTrustColor(customer.trustLevel).includes('green') ? 'text-green-600' : 
                                    getTrustColor(customer.trustLevel).includes('yellow') ? 'text-yellow-600' : 'text-red-600'}`}>
                                    {getTrustIcon(customer.trustLevel)}
                                  </span>
                                </div>
                                <div className="text-xs text-gray-500">{customer.phone}</div>
                                <div className="text-xs text-gray-400">{customer.history}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Direct Input Fields */}
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="customerPhone">Customer Phone</Label>
                        <Input
                          id="customerPhone"
                          type="tel"
                          value={saleData.customerPhone || ''}
                          onChange={(e) => setSaleData({...saleData, customerPhone: e.target.value})}
                          placeholder="+233 24 123 4567"
                          data-testid="customer-phone-input"
                          className="text-lg font-mono"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Enter phone number to check customer credit profile
                        </p>
                      </div>

                      <div>
                        <Label htmlFor="customerName">Customer Name</Label>
                        <Input
                          id="customerName"
                          value={saleData.customerName || ''}
                          onChange={(e) => setSaleData({...saleData, customerName: e.target.value})}
                          placeholder="Enter customer's full name"
                          data-testid="customer-name-input"
                          className={customerProfile ? 'bg-green-50 border-green-200' : ''}
                        />
                        {customerProfile && (
                          <p className="text-xs text-green-600">✓ Existing customer found</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Instant Credit Warning (like simplified version) */}
                {saleData.customerPhone && saleData.customerPhone.length >= 10 && customerRisk && (
                  <Card className={`border-2 ${
                    customerRisk.status === 'approved' ? 'border-green-200 bg-green-50' :
                    customerRisk.status === 'limited' ? 'border-yellow-200 bg-yellow-50' :
                    'border-red-200 bg-red-50'
                  }`}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-lg ${
                          customerRisk.status === 'approved' ? 'bg-green-100 text-green-600' :
                          customerRisk.status === 'limited' ? 'bg-yellow-100 text-yellow-600' :
                          'bg-red-100 text-red-600'
                        }`}>
                          {customerRisk.status === 'approved' ? '✓' :
                           customerRisk.status === 'limited' ? '⚠' : '⚡'}
                        </div>
                        <div>
                          <div className={`font-semibold ${
                            customerRisk.status === 'approved' ? 'text-green-800' :
                            customerRisk.status === 'limited' ? 'text-yellow-800' :
                            'text-red-800'
                          }`}>
                            {customerRisk.status === 'approved' ? 'Good Credit Profile' :
                             customerRisk.status === 'limited' ? 'Limited Credit' : 'Credit Risk'}
                          </div>
                          <div className="text-sm opacity-75">Trust Score: {customerRisk.trustScore}/100</div>
                        </div>
                      </div>
                      
                      <div className="text-sm space-y-1">
                        <div>History: {customerRisk.paymentHistory}</div>
                        <div>Outstanding: {formatCurrency(customerRisk.currentCredit)}</div>
                        {customerRisk.status === 'approved' && (
                          <div className="text-green-700 font-medium mt-2">
                            ✓ Safe to offer up to {formatCurrency(customerRisk.maxCredit)} credit
                          </div>
                        )}
                        {customerRisk.status === 'limited' && (
                          <div className="text-yellow-700 font-medium mt-2">
                            ⚠ Maximum credit: {formatCurrency(customerRisk.maxCredit)}
                          </div>
                        )}
                        {customerRisk.status === 'declined' && (
                          <div className="text-red-700 font-medium mt-2">
                            ⚡ High risk - Consider cash payment only
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Customer Feedback Messages (from simplified version) */}
                {saleData.customerName && customerRisk && (
                  <>
                    {/* Positive reinforcement for high trust customers */}
                    {customerRisk.status === 'approved' && customerRisk.trustScore >= 70 && (
                      <Card className="border-green-200 bg-green-50">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-green-600 text-lg">✓</span>
                            <span className="font-medium text-green-800">Reliable Customer</span>
                          </div>
                          <div className="text-sm text-green-700">
                            {saleData.customerName} always pays on time. Safe for credit.
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Payment risk warning for low trust customers */}
                    {saleData.paymentType === 'credit' && customerRisk.status === 'declined' && (
                      <Card className="border-red-200 bg-red-50">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-red-600 text-lg">⚡</span>
                            <span className="font-medium text-red-800">Payment Risk</span>
                          </div>
                          <div className="text-sm text-red-700">
                            {saleData.customerName} has missed recent payments. Consider cash only.
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Step 4: Sale Amount Only - CashApp Style */}
            {currentStep === 4 && (
              <Card className="shadow-lg" data-step-content>
                <CardContent className="p-8">
                  {/* CashApp Style Amount Input - OVERFLOW FIXED */}
                  <div className="bg-white rounded-2xl p-8 mb-8 shadow-sm border">
                    <div className="text-center">
                      <div 
                        className={`font-extralight text-green-600 mb-4 px-4 ${
                          (saleData.amount?.toString() || '0').length > 6 
                            ? 'text-4xl' 
                            : (saleData.amount?.toString() || '0').length > 4 
                              ? 'text-5xl' 
                              : 'text-6xl'
                        }`}
                        style={{ lineHeight: '1', wordBreak: 'keep-all' }}
                      >
                        GH₵{saleData.amount || '0'}
                      </div>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Enter amount..."
                        value={saleData.amount || ''}
                        onChange={(e) => setSaleData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                        className="text-xl text-center border-2 rounded-xl h-14 max-w-xs mx-auto"
                        data-testid="input-amount"
                        required
                      />
                      <div className="text-lg text-gray-600 font-medium mt-4">
                        {saleData.amount > 0 ? 
                          `Great! Recording ${formatCurrency(saleData.amount)} sale 🎯` : 
                          'Enter the amount you received'
                        }
                      </div>
                    </div>
                  </div>
                  
                  {/* Continue button for Step 4 */}
                  {saleData.amount > 0 && (
                    <div className="mt-6">
                      <Button
                        onClick={() => {
                          // Check if multiple products exist - go to amount breakdown
                          if (saleData.productName && saleData.productName.includes(' + ')) {
                            setCurrentStep(4.5);
                          } else {
                            setCurrentStep(5); // Normal flow to product selection
                          }
                        }}
                        className="w-full h-14 text-lg font-semibold bg-green-600 hover:bg-green-700"
                        data-testid="continue-from-amount"
                      >
                        <CheckCircle className="w-5 h-5 mr-2" />
                        {saleData.productName && saleData.productName.includes(' + ') 
                          ? 'Set Individual Amounts' 
                          : 'Continue to Products'}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Step 4.5: Amount Breakdown for Multiple Products */}
            {currentStep === 4.5 && (
              <Card className="shadow-lg" data-step-content>
                <CardContent className="p-8">
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-semibold text-gray-800">Set Amount for Each Item</h3>
                    <p className="text-gray-600 mt-2">Enter the price for each product separately</p>
                  </div>

                  <div className="space-y-4 mb-6">
                    {saleData.productName.split(' + ').map((product, index) => (
                      <div key={index} className="bg-gray-50 rounded-xl p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <Package className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-800">{product.trim()}</div>
                              <div className="text-sm text-gray-600">Individual price</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <span className="text-gray-500">GH₵</span>
                              <Input
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="0.00"
                                value={productAmounts[product.trim()] || ''}
                                onChange={(e) => {
                                  const value = parseFloat(e.target.value) || 0;
                                  setProductAmounts(prev => ({
                                    ...prev,
                                    [product.trim()]: value
                                  }));
                                  
                                  // Auto-calculate total
                                  const newAmounts = { ...productAmounts, [product.trim()]: value };
                                  const total = Object.values(newAmounts).reduce((sum, amount) => sum + (amount || 0), 0);
                                  setSaleData(prev => ({ ...prev, amount: total }));
                                }}
                                className="w-24 text-right text-lg font-medium border-2 rounded-lg h-10"
                                data-testid={`amount-${product.trim().toLowerCase().replace(' ', '-')}`}
                              />
                            </div>
                            {/* Remove Product Button */}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                const productToRemove = product.trim();
                                const currentProducts = saleData.productName.split(' + ').map(p => p.trim());
                                
                                if (currentProducts.length === 1) {
                                  // Last product - go back to product selection
                                  toast({
                                    title: "Last Item Removed",
                                    description: "Returning to product selection",
                                    variant: "default"
                                  });
                                  setSaleData(prev => ({ ...prev, productName: '', amount: 0 }));
                                  setProductAmounts({});
                                  setCurrentStep(3); // Back to product selection
                                  return;
                                }
                                
                                // Remove product from list
                                const updatedProducts = currentProducts.filter(p => p !== productToRemove);
                                const newProductName = updatedProducts.join(' + ');
                                
                                // Remove from amounts and recalculate
                                const newAmounts = { ...productAmounts };
                                delete newAmounts[productToRemove];
                                setProductAmounts(newAmounts);
                                
                                // Calculate new total
                                const newTotal = Object.values(newAmounts).reduce((sum, amount) => sum + (amount || 0), 0);
                                
                                setSaleData(prev => ({
                                  ...prev,
                                  productName: newProductName,
                                  amount: newTotal
                                }));
                                
                                toast({
                                  title: "Item Removed",
                                  description: `${productToRemove} removed from order`,
                                });
                              }}
                              className="h-10 w-10 p-0 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
                              data-testid={`remove-${product.trim().toLowerCase().replace(' ', '-')}`}
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Total Amount Display */}
                  <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6 mb-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-green-700 font-medium">Total Amount</div>
                        <div className="text-sm text-green-600">Sum of all items</div>
                      </div>
                      <div className={`font-bold text-green-600 ${
                        (saleData.amount?.toString() || '0').length > 6 
                          ? 'text-2xl' 
                          : (saleData.amount?.toString() || '0').length > 4 
                            ? 'text-3xl' 
                            : 'text-4xl'
                      }`}>
                        {formatCurrency(saleData.amount || 0)}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {(() => {
                      // Calculate validation state once
                      const allProducts = saleData.productName.split(' + ').map(p => p.trim());
                      const hasAllAmounts = allProducts.every(product => 
                        productAmounts.hasOwnProperty(product.trim()) && productAmounts[product.trim()] >= 0
                      );
                      
                      return (
                        <Button
                          onClick={() => {
                            if (hasAllAmounts) {
                              setCurrentStep(6); // Skip to review since we have all amounts
                            } else {
                              toast({
                                title: "Missing Amounts",
                                description: "Please enter an amount for each item (zero amounts are allowed)",
                                variant: "destructive"
                              });
                            }
                          }}
                          disabled={!hasAllAmounts}
                          className={`w-full h-14 text-lg font-semibold ${
                            !hasAllAmounts
                              ? 'bg-gray-400 cursor-not-allowed' 
                              : 'bg-green-600 hover:bg-green-700'
                          }`}
                          data-testid="continue-with-amounts"
                        >
                          <CheckCircle className="w-5 h-5 mr-2" />
                          {!hasAllAmounts ? 'Enter Amounts First' : 
                            saleData.amount === 0 ? 'Continue (Free Items)' : `Continue with ${formatCurrency(saleData.amount)}`}
                        </Button>
                      );
                    })()}
                    <Button
                      variant="outline"
                      onClick={() => setCurrentStep(5)}
                      className="w-full h-14 text-lg font-medium border-2"
                      data-testid="back-to-products"
                    >
                      Back to Products
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 5: Product Selection - CashApp Style (FOCUSED) */}
            {currentStep === 5 && (
              <Card className="shadow-lg" data-step-content>
                <CardContent className="p-8">
                  {/* ONLY show reference code section if coming from auto-fill AND not adding more */}
                  {codeValidation.status === 'valid' && saleData.productName && !showAddMoreItems && (
                    <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6 mb-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                          <div>
                            <div className="font-semibold text-green-800">From Reference Code:</div>
                            <div className="text-green-700 text-lg">{saleData.productName}</div>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSaleData(prev => ({ ...prev, productName: '' }));
                            setAddedQuickProducts([]);
                            setProductAmounts({});
                          }}
                          className="text-gray-500 hover:text-red-600 p-2"
                          data-testid="remove-reference-items"
                        >
                          <XCircle className="w-5 h-5" />
                        </Button>
                      </div>
                      
                      <div className="mt-6 space-y-3">
                        <Button
                          onClick={() => {
                            // CRITICAL FIX: Check if multiple products were added - need amounts!
                            if (saleData.productName.includes(' + ')) {
                              // Pre-populate original product amount from reference code
                              const products = saleData.productName.split(' + ');
                              const originalProduct = products[0].trim(); // First product is from reference code
                              setProductAmounts(prev => ({
                                ...prev,
                                [originalProduct]: saleData.amount || 0 // Use reference code amount
                              }));
                              setCurrentStep(4.5); // Go to amount breakdown for multiple products
                            } else {
                              // Single product - check payment type
                              if (!saleData.paymentType) {
                                setCurrentStep(5.5); // Payment selection for fast track
                              } else {
                                setCurrentStep(6); // Go directly to review
                              }
                            }
                          }}
                          className="w-full h-14 text-lg bg-green-600 hover:bg-green-700"
                          data-testid="proceed-with-reference"
                        >
                          <CheckCircle className="w-5 h-5 mr-2" />
                          {saleData.productName.includes(' + ') 
                            ? 'Set Amounts' 
                            : 'Continue'}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => setShowAddMoreItems(true)}
                          className="w-full h-14 text-lg border-2"
                          data-testid="add-more-items"
                        >
                          <Package className="w-5 h-5 mr-2" />
                          Add More Items
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  {/* ONLY show product selection when needed */}
                  {(showAddMoreItems || !saleData.productName || codeValidation.status !== 'valid') && (
                    <>
                      <div className="mb-6">
                        <Label className="text-xl font-medium text-gray-800 mb-2 block text-center">
                          {showAddMoreItems ? 'Add more items:' : 'What did you sell?'}
                        </Label>
                        {showAddMoreItems && (
                          <p className="text-sm text-gray-600 text-center mb-4">
                            Tap items to add or remove them. Each item gets its own reference code.
                          </p>
                        )}
                        
                        {/* Quick Products Grid */}
                        <div className="grid grid-cols-2 gap-4 mb-6">
                          {quickProducts.map((product) => (
                            <div
                              key={product.name}
                              className={`p-4 border-3 rounded-xl cursor-pointer transition-all hover:shadow-lg ${
                                showAddMoreItems 
                                  ? (addedQuickProducts.includes(product.name)
                                      ? 'border-green-500 bg-green-50 text-green-700 shadow-md' 
                                      : 'border-gray-200 hover:border-gray-300')
                                  : (selectedProduct === product.name
                                      ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-md' 
                                      : 'border-gray-200 hover:border-gray-300')
                              }`}
                              onClick={() => {
                                if (showAddMoreItems) {
                                  // Multi-select mode for adding more items
                                  if (addedQuickProducts.includes(product.name)) {
                                    // Remove product if already added
                                    setAddedQuickProducts(prev => prev.filter(p => p !== product.name));
                                    setSaleData(prev => ({
                                      ...prev,
                                      productName: prev.productName
                                        .split(' + ')
                                        .filter(p => p !== product.name)
                                        .join(' + ')
                                    }));
                                    toast({
                                      title: "Item Removed",
                                      description: `${product.name} removed from order`,
                                    });
                                  } else {
                                    // Add new product
                                    setAddedQuickProducts(prev => [...prev, product.name]);
                                    setSaleData(prev => ({ 
                                      ...prev, 
                                      productName: prev.productName ? `${prev.productName} + ${product.name}` : product.name
                                    }));
                                    toast({
                                      title: "Item Added! 🎯",
                                      description: `${product.name} will get its own reference code`,
                                    });
                                  }
                                } else {
                                  // Single select mode
                                  setSelectedProduct(product.name);
                                  setSaleData(prev => ({ ...prev, productName: product.name }));
                                  setAddedQuickProducts([product.name]); // Track for consistency
                                }
                              }}
                              data-testid={`product-${product.name.toLowerCase().replace(' ', '-')}`}
                            >
                              <div className="text-center relative">
                                {showAddMoreItems && addedQuickProducts.includes(product.name) && (
                                  <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                                    <CheckCircle className="w-4 h-4 text-white" />
                                  </div>
                                )}
                                <div className="text-3xl mb-2">{product.icon}</div>
                                <div className="font-medium text-sm">{product.name}</div>
                                {product.popular && (
                                  <div className="text-xs text-blue-600 mt-1 font-medium">✨ Popular</div>
                                )}
                                {showAddMoreItems && addedQuickProducts.includes(product.name) && (
                                  <div className="text-xs text-green-600 mt-1 font-medium">✓ Added</div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        {/* OR Divider */}
                        <div className="flex items-center gap-4 mb-4">
                          <div className="flex-1 border-t border-gray-300"></div>
                          <span className="text-gray-500 font-medium">OR</span>
                          <div className="flex-1 border-t border-gray-300"></div>
                        </div>
                        
                        {/* Custom Product Input */}
                        <div className="relative">
                          <Package className="w-6 h-6 absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          <Input
                            placeholder={showAddMoreItems ? "Add items (e.g. Cooking oil, Gari)" : "Type product (e.g. Rice 3kg, Gari 2 bowls)"}
                            value={customProductInput}
                            onChange={(e) => {
                              const input = e.target.value;
                              setCustomProductInput(input);
                              setSelectedProduct('');
                              setAddedQuickProducts([]); // Clear quick products when typing custom
                              
                              // Update suggestions
                              const suggestions = getProductSuggestions(input);
                              setProductSuggestions(suggestions);
                              setShowSuggestions(suggestions.length > 0 && input.trim().length > 0);
                              
                              // Update validation
                              setValidationMessage(validateProduct(input));
                              
                              // Update sale data
                              if (showAddMoreItems && saleData.productName && input) {
                                setSaleData(prev => ({ 
                                  ...prev, 
                                  productName: `${prev.productName} + ${input}` 
                                }));
                              } else {
                                setSaleData(prev => ({ ...prev, productName: input }));
                              }
                            }}
                            onFocus={() => {
                              if (customProductInput.trim()) {
                                const suggestions = getProductSuggestions(customProductInput);
                                setProductSuggestions(suggestions);
                                setShowSuggestions(suggestions.length > 0);
                              }
                            }}
                            onBlur={() => {
                              // Delay hiding suggestions to allow clicking
                              setTimeout(() => setShowSuggestions(false), 150);
                            }}
                            className="pl-14 h-14 rounded-xl text-lg border-2"
                            data-testid="input-product-name"
                          />
                          
                          {/* Product Suggestions Dropdown */}
                          {showSuggestions && productSuggestions.length > 0 && (
                            <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-64 overflow-y-auto">
                              {productSuggestions.map((product, index) => (
                                <button
                                  key={index}
                                  className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0"
                                  onMouseDown={(e) => {
                                    e.preventDefault(); // Prevent onBlur from firing
                                    setCustomProductInput(product);
                                    setShowSuggestions(false);
                                    
                                    // Update sale data with selected product
                                    if (showAddMoreItems && saleData.productName) {
                                      setSaleData(prev => ({ 
                                        ...prev, 
                                        productName: `${prev.productName} + ${product}` 
                                      }));
                                    } else {
                                      setSaleData(prev => ({ ...prev, productName: product }));
                                    }
                                    
                                    // Update validation for selected product
                                    setValidationMessage(validateProduct(product));
                                  }}
                                  data-testid={`suggestion-${product.toLowerCase().replace(/\s+/g, '-')}`}
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium text-gray-900">{product}</span>
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                        
                        {/* Validation Message */}
                        {validationMessage && (
                          <div className="mt-2 text-sm text-amber-600 bg-amber-50 px-3 py-2 rounded-lg border border-amber-200">
                            {validationMessage}
                          </div>
                        )}
                      </div>
                      
                      {/* Show ONLY ONE ACTION BUTTON - Priority: Done Adding Items > Continue/Set Amounts */}
                      {showAddMoreItems && addedQuickProducts.length > 0 ? (
                        /* PRIORITY: Done Adding Items button when in add mode with items */
                        <div className="mt-6">
                          <Button
                            onClick={() => {
                              setShowAddMoreItems(false);
                              toast({
                                title: "Items Added! 🎯",
                                description: `${addedQuickProducts.length} item(s) ready for amount entry`,
                              });
                            }}
                            className="w-full h-14 text-lg font-semibold bg-blue-600 hover:bg-blue-700"
                            data-testid="done-adding-items"
                          >
                            <Package className="w-5 h-5 mr-2" />
                            Done Adding Items ({addedQuickProducts.length} added)
                          </Button>
                        </div>
                      ) : (
                        /* Continue/Set Amounts button - when NOT in add mode OR no items added yet */
                        ((!codeValidation.status || codeValidation.status !== 'valid') || showAddMoreItems) && saleData.productName && (
                          <div className="mt-6">
                            <Button
                              onClick={() => {
                                // Check if multiple products - go to amount breakdown
                                if (saleData.productName.includes(' + ')) {
                                  // If coming from reference code with existing amount, preserve it
                                  if (codeValidation.status === 'valid' && saleData.amount > 0) {
                                    const products = saleData.productName.split(' + ');
                                    const originalProduct = products[0].trim();
                                    setProductAmounts(prev => ({
                                      ...prev,
                                      [originalProduct]: saleData.amount || 0
                                    }));
                                  }
                                  setCurrentStep(4.5);
                                } else {
                                  // Single product - check if amount is set
                                  if (saleData.amount > 0) {
                                    // Has amount, check payment type
                                    if (!saleData.paymentType) {
                                      setCurrentStep(5.5); // Payment selection
                                    } else {
                                      setCurrentStep(6); // Review
                                    }
                                  } else {
                                    setCurrentStep(4); // Need amount first
                                  }
                                }
                              }}
                              className="w-full h-14 text-lg font-semibold bg-green-600 hover:bg-green-700"
                              data-testid="continue-with-product"
                            >
                              <CheckCircle className="w-5 h-5 mr-2" />
                              {saleData.productName.includes(' + ') 
                                ? 'Set Individual Amounts' 
                                : 'Continue'}
                            </Button>
                          </div>
                        )
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Step 5.5: Payment Method Selection (Fast Track Only) */}
            {currentStep === 5.5 && (
              <Card className="shadow-lg" data-step-content>
                <CardContent className="p-8">
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-semibold text-gray-800">How did they pay?</h3>
                    <p className="text-gray-600 mt-2">Select the payment method used</p>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    <Button
                      variant={saleData.paymentType === 'cash' ? 'default' : 'outline'}
                      onClick={() => setSaleData(prev => ({ ...prev, paymentType: 'cash' }))}
                      className={`h-14 text-lg font-medium ${
                        saleData.paymentType === 'cash' 
                          ? 'bg-green-600 hover:bg-green-700 text-white' 
                          : 'border-2 border-green-300 text-green-700 hover:bg-green-50'
                      }`}
                      data-testid="payment-cash"
                    >
                      💰 Cash Payment
                      <span className="text-sm ml-2 opacity-75">Physical cedis</span>
                    </Button>
                    <Button
                      variant={saleData.paymentType === 'mobile_money' ? 'default' : 'outline'}
                      onClick={() => setSaleData(prev => ({ ...prev, paymentType: 'mobile_money' }))}
                      className={`h-14 text-lg font-medium ${
                        saleData.paymentType === 'mobile_money' 
                          ? 'bg-purple-600 hover:bg-purple-700 text-white' 
                          : 'border-2 border-purple-300 text-purple-700 hover:bg-purple-50'
                      }`}
                      data-testid="payment-mobile-money"
                    >
                      📱 Mobile Money
                      <span className="text-sm ml-2 opacity-75">MTN MoMo, Vodafone Cash</span>
                    </Button>
                    <Button
                      variant={saleData.paymentType === 'credit' ? 'default' : 'outline'}
                      onClick={() => setSaleData(prev => ({ ...prev, paymentType: 'credit' }))}
                      className={`h-14 text-lg font-medium ${
                        saleData.paymentType === 'credit' 
                          ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                          : 'border-2 border-blue-300 text-blue-700 hover:bg-blue-50'
                      }`}
                      data-testid="payment-credit"
                    >
                      💳 Credit Sale
                      <span className="text-sm ml-2 opacity-75">Customer pays later</span>
                    </Button>
                  </div>

                  <div className="mt-6">
                    <Button
                      onClick={() => setCurrentStep(6)}
                      disabled={!saleData.paymentType}
                      className={`w-full h-14 text-lg font-semibold ${
                        !saleData.paymentType 
                          ? 'bg-gray-400 cursor-not-allowed' 
                          : 'bg-green-600 hover:bg-green-700'
                      }`}
                      data-testid="continue-to-review"
                    >
                      <CheckCircle className="w-5 h-5 mr-2" />
                      {!saleData.paymentType ? 'Select Payment Method First' : 'Continue to Review'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 6: Review & Confirm */}
            {currentStep === 6 && (
              <Card className="shadow-lg" data-step-content>
                <CardContent className="p-6 space-y-4">
                  <div className="text-center mb-6">
                    <h3 className="text-lg font-semibold">Review Your Sale</h3>
                    <p className="text-sm text-gray-600">Please confirm the details below</p>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex justify-between items-center mb-3">
                        <span className="font-medium">Payment Type</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setCurrentStep(saleData.paymentType === 'mobile_money' ? 5.5 : 2)}
                          className="text-blue-600 hover:text-blue-700 h-8 px-2 text-sm"
                          data-testid="change-payment-type"
                        >
                          Change
                        </Button>
                      </div>
                      {/* Payment type selector */}
                      <div className="grid grid-cols-3 gap-2">
                        <Button
                          variant={saleData.paymentType === 'cash' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setSaleData(prev => ({ ...prev, paymentType: 'cash' }))}
                          className={`text-sm ${
                            saleData.paymentType === 'cash' 
                              ? 'bg-green-600 hover:bg-green-700 text-white' 
                              : 'border border-gray-300 hover:bg-gray-100'
                          }`}
                          data-testid="review-payment-cash"
                        >
                          💰 Cash
                        </Button>
                        <Button
                          variant={saleData.paymentType === 'mobile_money' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setSaleData(prev => ({ ...prev, paymentType: 'mobile_money' }))}
                          className={`text-sm ${
                            saleData.paymentType === 'mobile_money' 
                              ? 'bg-purple-600 hover:bg-purple-700 text-white' 
                              : 'border border-gray-300 hover:bg-gray-100'
                          }`}
                          data-testid="review-payment-mobile-money"
                        >
                          📱 MoMo
                        </Button>
                        <Button
                          variant={saleData.paymentType === 'credit' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setSaleData(prev => ({ ...prev, paymentType: 'credit' }))}
                          className={`text-sm ${
                            saleData.paymentType === 'credit' 
                              ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                              : 'border border-gray-300 hover:bg-gray-100'
                          }`}
                          data-testid="review-payment-credit"
                        >
                          💳 Credit
                        </Button>
                      </div>
                    </div>

                    <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <span className="font-medium">Customer</span>
                      <div className="text-right">
                        <div className="font-medium">{saleData.customerName}</div>
                        <div className="text-sm text-gray-500">{saleData.customerPhone}</div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <span className="font-medium">Product</span>
                      <span className="font-medium">{saleData.productName}</span>
                    </div>

                    <div className="flex justify-between items-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border-2 border-green-200">
                      <span className="font-medium text-green-800">Amount</span>
                      <span className="text-2xl font-bold text-green-600">{formatCurrency(saleData.amount)}</span>
                    </div>
                  </div>

                  {/* Credit Assessment & Payment Duration for Credit Sales */}
                  {saleData.paymentType === 'credit' && (
                    <div className="mt-6 space-y-4">
                      {/* Customer Credit Assessment */}
                      <div className="p-4 bg-white rounded-lg border-2 border-yellow-300 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-2">
                            <Shield className="w-5 h-5 text-yellow-600" />
                            <span className="font-semibold text-gray-800">Credit Assessment</span>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center space-x-3">
                              <div className="text-right">
                                <div className="text-2xl font-bold text-green-600">85/100</div>
                                <div className="text-xs text-gray-500">Trust Score</div>
                              </div>
                              <div className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                LOW RISK
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <div className="font-medium text-gray-600">Credit Limit</div>
                            <div className="font-bold text-green-600">
                              GH₵200.00
                            </div>
                          </div>
                          <div>
                            <div className="font-medium text-gray-600">Payment History</div>
                            <div className="text-gray-800">8/8 payments on time</div>
                          </div>
                          <div className="col-span-2">
                            <div className="font-medium text-gray-600">Status</div>
                            <div className="text-gray-800">Last payment: 2 days ago</div>
                          </div>
                        </div>
                      </div>

                      {/* Payment Duration Selection */}
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <Label className="text-lg font-medium text-blue-800 mb-4 block">
                          When should they pay?
                        </Label>
                        <div className="grid grid-cols-2 gap-3 mb-4">
                          {durationOptions.map((duration) => (
                            <div
                              key={duration.value}
                              className={`p-3 border-2 rounded-xl cursor-pointer transition-all text-center hover:shadow-md ${
                                paymentDuration === duration.value
                                  ? 'border-orange-500 bg-orange-50 text-orange-700 shadow-md' 
                                  : 'border-blue-200 hover:border-blue-300 bg-white'
                              }`}
                              onClick={() => {
                                setPaymentDuration(duration.value);
                                if (duration.value !== 'custom') {
                                  const days = duration.value === '7days' ? 7 : duration.value === '2weeks' ? 14 : 30;
                                  const dueDate = new Date();
                                  dueDate.setDate(dueDate.getDate() + days);
                                  setSaleData(prev => ({ ...prev, dueDate: dueDate.toISOString().split('T')[0] }));
                                }
                              }}
                              data-testid={`duration-${duration.value}`}
                            >
                              {duration.value === 'custom' && (
                                <Calendar className="w-4 h-4 mx-auto mb-1" />
                              )}
                              <div className="font-medium text-sm">{duration.label}</div>
                              {duration.popular && (
                                <div className="text-xs text-orange-600 mt-1">Popular</div>
                              )}
                            </div>
                          ))}
                        </div>
                        {paymentDuration === 'custom' && (
                          <Input
                            type="date"
                            value={customDate}
                            onChange={(e) => {
                              setCustomDate(e.target.value);
                              setSaleData(prev => ({ ...prev, dueDate: e.target.value }));
                            }}
                            className="h-12 text-lg border-2 rounded-xl"
                            min={new Date().toISOString().split('T')[0]}
                            data-testid="custom-date-picker"
                          />
                        )}
                      </div>
                    </div>
                  )}

                  <Button 
                    onClick={handleSubmit}
                    className="w-full h-14 text-lg font-semibold"
                    data-testid="button-confirm-sale"
                  >
                    Continue to Payment
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-6">
              <Button 
                variant="outline" 
                onClick={handleBack}
                disabled={currentStep === 1}
                data-testid="button-step-back"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              
              <Button 
                onClick={handleNext}
                disabled={!isStepValid() || currentStep === 6}
                data-testid="button-step-next"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>

        {/* Customer History Sidebar */}
        {showCustomerSidebar && (
          <div className="w-96 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 shadow-lg">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Customer History</h3>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowCustomerSidebar(false)}
                  data-testid="button-close-sidebar"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <ScrollArea className="h-[calc(100vh-200px)]">
              <div className="p-4 space-y-4">
                {selectedCustomer ? (
                  <>
                    {/* Customer Profile Summary */}
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                            <User className="w-6 h-6 text-green-600" />
                          </div>
                          <div>
                            <div className="font-medium">{selectedCustomer.customerName}</div>
                            <div className="text-sm text-gray-500">{selectedCustomer.customerPhone}</div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500">Total Purchases</span>
                            <div className="font-medium">{formatCurrency(selectedCustomer.totalPurchases)}</div>
                          </div>
                          <div>
                            <span className="text-gray-500">Order Count</span>
                            <div className="font-medium">{selectedCustomer.purchaseCount}</div>
                          </div>
                          <div>
                            <span className="text-gray-500">Last Purchase</span>
                            <div className="font-medium">
                              {selectedCustomer.lastPurchaseDate ? 
                                new Date(selectedCustomer.lastPurchaseDate).toLocaleDateString() : 
                                'N/A'
                              }
                            </div>
                          </div>
                          <div>
                            <span className="text-gray-500">Credit Balance</span>
                            <div className="font-medium">{formatCurrency(selectedCustomer.creditBalance || '0')}</div>
                          </div>
                        </div>

                        {selectedCustomer.preferredPaymentMethod && (
                          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                            <span className="text-xs text-gray-500">Preferred Payment</span>
                            <Badge className="ml-2">
                              {selectedCustomer.preferredPaymentMethod}
                            </Badge>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Pending Payments */}
                    {(pendingPayments as PaymentTracking[])?.length > 0 && (
                      <Card>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm">Pending Payments</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <div className="space-y-2">
                            {(pendingPayments as PaymentTracking[])?.slice(0, 3).map((payment: PaymentTracking) => (
                              <div key={payment.id} className="flex justify-between items-center p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded">
                                <div>
                                  <div className="font-medium text-sm">{formatCurrency(payment.amount)}</div>
                                  <div className="text-xs text-gray-500">
                                    Due: {payment.dueDate ? new Date(payment.dueDate).toLocaleDateString() : 'No due date'}
                                  </div>
                                </div>
                                <Badge variant="outline" className="text-xs">
                                  {payment.status}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Customer Notes */}
                    {selectedCustomer.notes && (
                      <Card>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm">Notes</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <p className="text-sm text-gray-600">{selectedCustomer.notes}</p>
                        </CardContent>
                      </Card>
                    )}
                  </>
                ) : (
                  <div className="text-center py-8">
                    <User className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-500">Enter a customer phone number to view their history</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        )}

        {/* Payment Confirmation Modal */}
        <PaymentConfirmationModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          saleData={{
            customerName: saleData.customerName || '',
            customerPhone: saleData.customerPhone || '',
            amount: saleData.amount,
            productName: selectedProduct || saleData.productName,
            paymentType: saleData.paymentType as 'cash' | 'credit' | 'mobile_money',
            description: saleData.description
          }}
          onPaymentConfirmed={handlePaymentConfirmed}
        />

        {/* Full-Screen Success Animation (from simplified version) */}
        {showSuccess && (
          <div className="fixed inset-0 bg-black flex items-center justify-center z-50">
            <div className="text-center text-white">
              <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="w-10 h-10 text-white" />
              </div>
              <div className="text-4xl font-light mb-2">GH₵{saleData.amount}</div>
              <div className="text-xl text-gray-300 mb-4">Sale recorded successfully</div>
              <div className="text-gray-500">Redirecting to dashboard...</div>
            </div>
          </div>
        )}

        {/* Duplicate Customer Detection Modal (from simplified version) */}
        {showDuplicates && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl p-6 max-w-md w-full">
              <div className="text-center mb-6">
                <Users className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
                <h3 className="text-xl font-semibold mb-2">Multiple Accounts Found</h3>
                <p className="text-gray-600 text-sm">
                  {duplicateCustomers[0]?.name} has multiple phone numbers. Choose which account to use:
                </p>
              </div>

              <div className="space-y-3 mb-6">
                {duplicateCustomers.map((customer, index) => (
                  <div
                    key={customer.phone}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      index === 0 
                        ? 'border-blue-500 bg-blue-50 hover:bg-blue-100' 
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                    onClick={() => mergeDuplicateAccounts(customer)}
                    data-testid={`duplicate-account-${index}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">{customer.name}</span>
                      <div className="flex items-center gap-2">
                        <span className={`text-lg ${getTrustColor(customer.trustLevel).includes('green') ? 'text-green-600' : 
                          getTrustColor(customer.trustLevel).includes('yellow') ? 'text-yellow-600' : 'text-red-600'}`}>
                          {getTrustIcon(customer.trustLevel)}
                        </span>
                        {index === 0 && (
                          <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded-full">
                            Primary
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-sm text-gray-500 mb-1">{customer.phone}</div>
                    <div className="text-xs text-gray-400">{customer.history}</div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 h-12"
                  onClick={() => {
                    setShowDuplicates(false);
                    setDuplicateCustomers([]);
                  }}
                  data-testid="cancel-merge"
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 h-12 bg-blue-500 hover:bg-blue-600 text-white"
                  onClick={() => mergeDuplicateAccounts(duplicateCustomers[0])}
                  data-testid="merge-accounts"
                >
                  Use Primary
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}