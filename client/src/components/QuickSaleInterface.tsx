import React, { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useFeatureFlag } from '@/lib/feature-flags';
import { usePOSLayout } from '@/hooks/use-screen-size';
import { useSellerContext } from '@/hooks/use-seller-context';
// Enhanced UX hooks
import { useRepeatSale } from '@/hooks/use-repeat-sale';
import { useCelebrationMoments } from '@/hooks/use-celebration-moments';
import { useNetworkOptimization } from '@/hooks/use-network-optimization';
import { useBackgroundIntelligence } from '@/hooks/use-background-intelligence';
import { useWorkflowOptimization } from '@/hooks/use-workflow-optimization';
import { Phone, DollarSign, Check, Loader2, Smartphone, Clock, CreditCard, Banknote, AlertTriangle, Tablet, Users, MapPin, Plus, ShoppingCart, Repeat, Zap, Star, Target, Wifi, User, Trash2, MessageSquare, RefreshCw } from 'lucide-react';

interface QuickSaleItem {
  id: string;
  description: string;
  amount: number;
}

interface QuickSaleData {
  customerPhone: string;
  amount: number;
  paymentMethod: 'cash' | 'credit' | 'mobile_money';
  dueDate?: string;
  items: QuickSaleItem[];
  description?: string; // For multi-item sales
}

interface QuickSaleProps {
  onSaleComplete?: (saleId: string) => void;
  // POS-specific props
  forceMobileLayout?: boolean; // Force mobile layout even on tablets
  showPOSFeatures?: boolean;   // Enable POS-specific features
  // Multi-item mode switching
  onSwitchToMultiItem?: () => void; // Switch to Multi-Item mode
}

export function QuickSaleInterface({ onSaleComplete, forceMobileLayout, showPOSFeatures, onSwitchToMultiItem }: QuickSaleProps) {
  const [saleData, setSaleData] = useState<QuickSaleData>({
    customerPhone: '',
    amount: 0,
    paymentMethod: 'mobile_money',
    items: []
  });
  const [phoneValidation, setPhoneValidation] = useState({ isValid: false, warning: '' });
  const [predictedPayment, setPredictedPayment] = useState<'cash' | 'credit' | 'mobile_money'>('mobile_money');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showBulkSalePrompt, setShowBulkSalePrompt] = useState(false);
  const [productSearchTerm, setProductSearchTerm] = useState('');
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [momoProgress, setMomoProgress] = useState<'idle' | 'pending' | 'confirmed' | 'failed'>('idle');
  const [isOfflineQueued, setIsOfflineQueued] = useState(false);
  const [lastCompletedSale, setLastCompletedSale] = useState<{id: string, phone: string} | null>(null);
  const [showOptionalPhone, setShowOptionalPhone] = useState(false);
  const [showPostSaleReceipt, setShowPostSaleReceipt] = useState(false);
  const [postSaleData, setPostSaleData] = useState<{saleId: string, amount: number} | null>(null);
  const [tempReceiptPhone, setTempReceiptPhone] = useState('');
  const [paymentMethodChanging, setPaymentMethodChanging] = useState(false);
  const [amountAdjusting, setAmountAdjusting] = useState(false);
  const [customerLookupLoading, setCustomerLookupLoading] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Load saved payment method preference
  const [savedPaymentMethod, setSavedPaymentMethod] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('empawa_preferred_payment') as 'cash' | 'mobile_money' | 'credit' || 'cash';
    }
    return 'cash';
  });

  // Sample Ghana market products for search
  const marketProducts = [
    { name: 'Rice', price: 12.50, category: 'Staples' },
    { name: 'Tomato', price: 3.20, category: 'Vegetables' },
    { name: 'Onion', price: 4.80, category: 'Vegetables' },
    { name: 'Plantain', price: 2.50, category: 'Fruits' },
    { name: 'Yam', price: 8.00, category: 'Vegetables' },
    { name: 'Cassava', price: 5.50, category: 'Vegetables' },
    { name: 'Gari', price: 6.00, category: 'Staples' },
    { name: 'Palm Oil', price: 15.00, category: 'Cooking' },
    { name: 'Cooking Oil', price: 18.00, category: 'Cooking' },
    { name: 'Soap', price: 4.50, category: 'Household' },
  ];

  // Filter products based on search term
  const filteredProducts = marketProducts.filter(product =>
    productSearchTerm.length > 1 && 
    product.name.toLowerCase().includes(productSearchTerm.toLowerCase())
  );

  // Handle product selection with professional loading feedback
  const handleProductSelect = async (product: any) => {
    setAmountAdjusting(true);
    
    // Smooth transition with minimum display time
    await new Promise(resolve => setTimeout(resolve, 200));
    
    setSaleData(prev => ({
      ...prev,
      amount: product.price,
      paymentMethod: savedPaymentMethod // Use saved preference
    }));
    setProductSearchTerm('');
    setAmountAdjusting(false);
    
    toast({
      title: "Product Selected",
      description: `${product.name} - GH₵ ${product.price.toFixed(2)}`,
      duration: 2000,
    });
    
    // Auto-focus CTA after selection
    setTimeout(() => {
      const ctaButton = document.querySelector('[data-testid="button-record-sale"]') as HTMLButtonElement;
      if (ctaButton && !ctaButton.disabled) {
        ctaButton.focus();
        ctaButton.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 300);
  };
  
  // POS System hooks
  const posInterfaceEnabled = useFeatureFlag('FF_POS_INTERFACE');
  const tabletLayoutEnabled = useFeatureFlag('FF_TABLET_LAYOUT');
  const { layoutMode, shouldShowPOS } = usePOSLayout();
  const { currentUser, currentLocation, shouldRespectCulturalTime } = useSellerContext();
  
  // ✨ Enhanced UX Hooks
  const { saveLastSale, getLastSale } = useRepeatSale();
  const { recordSale, getDailyProgress, milestones } = useCelebrationMoments();
  const { networkState, dataSaverMode, shouldLoadImages, shouldUseAnimations, getOptimizedQuerySettings, getNetworkIndicator } = useNetworkOptimization();
  const intelligence = useBackgroundIntelligence(saleData.customerPhone);
  const { recordTransaction, getSuggestedAmounts, getSessionMetrics, isInFlowState, getNextCustomerSuggestion } = useWorkflowOptimization();
  
  // 📱 Receipt Management Hooks
  const optimizedQuerySettings = getOptimizedQuerySettings();
  const receiptStatusQuery = useQuery({
    queryKey: ['/api/receipts/status', lastCompletedSale?.id],
    queryFn: () => apiRequest(`/api/receipts/status/${lastCompletedSale?.id}`, 'GET'),
    enabled: !!lastCompletedSale?.id && lastCompletedSale.id.length > 0 && !lastCompletedSale.id.startsWith('sale-'),
    ...optimizedQuerySettings,
    staleTime: 30 * 1000 // Fresh for 30 seconds
  });

  const resendReceiptMutation = useMutation({
    mutationFn: async (saleId: string) => {
      return apiRequest(`/api/receipts/resend/${saleId}`, 'POST', {});
    },
    onSuccess: () => {
      toast({
        title: "Receipt Resent! 📱",
        description: "SMS receipt sent successfully",
        duration: 3000,
      });
      // Refresh receipt status after resend
      queryClient.invalidateQueries({ queryKey: ['/api/receipts/status', lastCompletedSale?.id] });
    },
    onError: (error: any) => {
      const message = error?.message || "Failed to resend receipt";
      toast({
        title: "Resend Failed",
        description: message,
        variant: "destructive",
        duration: 4000,
      });
    }
  });
  
  // Determine layout mode with better tablet handling
  const isTabletPOS = !forceMobileLayout && tabletLayoutEnabled && shouldShowPOS && (showPOSFeatures || posInterfaceEnabled);
  const isMobileMode = forceMobileLayout || !isTabletPOS;
  const isTabletMode = isTabletPOS && !isMobileMode;

  // Recent customers for auto-population (Ghana market optimization) - Enhanced with network optimization
  const { data: recentCustomers = [], isLoading: isLoadingCustomers } = useQuery({
    queryKey: ['/api/customers/recent'],
    queryFn: async () => {
      try {
        const res = await fetch('/api/customers/recent?limit=5', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('auth-token') || sessionStorage.getItem('sessionId') || ''}`
          }
        });
        if (!res.ok) return [];
        return res.json();
      } catch (error) {
        console.log('Failed to fetch customers:', error);
        return [];
      }
    },
    ...optimizedQuerySettings,
    refetchOnWindowFocus: false,
    enabled: !shouldRespectCulturalTime // Respect prayer times - no unnecessary API calls
  });

  // Network status and offline queue management
  const isOnline = navigator.onLine;
  const hasOfflineQueue = isOfflineQueued;
  
  // Skeleton state for recent customers - now properly using useQuery's isLoading
  // isLoadingCustomers is now extracted from useQuery above

  // Ghana-friendly phone validation - accepts multiple formats
  const getPhoneValidationStatus = (phone: string) => {
    if (!phone || phone.length < 8) return { isValid: false, warning: '' };
    
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, ''); // Remove spaces, dashes, parentheses
    const digitsOnly = cleanPhone.replace(/\D/g, '');
    
    // Check various Ghana formats:
    // - 0XX XXX XXXX (local format like 024, 054, 055, 059)
    // - +233XX XXX XXXX (international)
    // - 233XX XXX XXXX (international without +)
    const validPatterns = [
      /^0[23589]\d{8}$/,           // 024XXXXXXX, 054XXXXXXX, etc.
      /^\+233[23589]\d{8}$/,       // +23324XXXXXXX
      /^233[23589]\d{8}$/,         // 23324XXXXXXX
    ];
    
    const isValid = validPatterns.some(pattern => pattern.test(cleanPhone)) || 
                   validPatterns.some(pattern => pattern.test(digitsOnly));
    
    // More helpful warning message for Ghana context
    const getWarning = () => {
      if (phone.length < 10) return '';
      if (!isValid) return 'Try: 024 XXX XXXX or +233 24 XXX XXXX';
      return '';
    };
    
    return { 
      isValid, 
      warning: getWarning()
    };
  };

  // Smart due date calculation
  const calculateDueDate = (customer: any) => {
    if (!customer) {
      // New customer: 7 days
      return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    }
    // Existing customer: based on trust level
    const trustDays = customer.trustLevel === 'high' ? 30 : 
                      customer.trustLevel === 'medium' ? 14 : 7;
    return new Date(Date.now() + trustDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  };

  // Format phone number as user types - fixed for proper Ghana 10-digit numbers
  const formatPhoneNumber = (value: string): string => {
    const digits = value.replace(/\D/g, '');
    if (digits.startsWith('233')) {
      // International format: +233 24 463 6333 (13 digits total)
      return `+233 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 12)}`.trim();
    }
    if (digits.startsWith('0')) {
      // Local format: 024 463 6333 (10 digits total)
      return `0${digits.slice(1, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 10)}`.trim();
    }
    return digits;
  };

  // Customer recognition query with professional loading feedback
  const { data: recognizedCustomer, isLoading: isCustomerLookupLoading } = useQuery({
    queryKey: ['/api/credit/recognize', saleData.customerPhone],
    queryFn: async () => {
      if (!saleData.customerPhone || saleData.customerPhone.length < 8) return null;
      
      setCustomerLookupLoading(true);
      const startTime = Date.now();
      
      try {
        const res = await fetch(`/api/credit/recognize?phone=${encodeURIComponent(saleData.customerPhone)}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('auth-token') || sessionStorage.getItem('sessionId') || ''}`
          }
        });
        
        // Ensure minimum loading display (600ms) for smooth UX
        const loadingDuration = Date.now() - startTime;
        const minDisplayTime = 600;
        
        if (loadingDuration < minDisplayTime) {
          await new Promise(resolve => setTimeout(resolve, minDisplayTime - loadingDuration));
        }
        
        if (!res.ok) {
          console.log('Customer lookup failed:', {});
          return null;
        }
        
        const customer = await res.json();
        console.log('✅ Found customer with credit profile:', customer);
        return customer;
      } catch (error) {
        console.log('Customer lookup failed:', {});
        return null;
      }
    },
    enabled: saleData.customerPhone.length >= 8, // Soft threshold
    retry: false,
    refetchOnWindowFocus: false
  });

  // Smart payment prediction based on customer recognition
  useEffect(() => {
    if (recognizedCustomer) {
      const predicted = recognizedCustomer.preferredPaymentMethod || 'mobile_money';
      setPredictedPayment(predicted as 'cash' | 'credit' | 'mobile_money');
      setSaleData(prev => ({ 
        ...prev, 
        paymentMethod: predicted as 'cash' | 'credit' | 'mobile_money',
        dueDate: predicted === 'credit' ? calculateDueDate(recognizedCustomer) : undefined
      }));
    } else {
      // New customer defaults
      setPredictedPayment('mobile_money');
    }
  }, [recognizedCustomer]);

  // Update phone validation status as user types
  useEffect(() => {
    setPhoneValidation(getPhoneValidationStatus(saleData.customerPhone));
  }, [saleData.customerPhone]);

  // ✨ Enhanced Features Effects
  
  // Bulk Sale Detection - Smart suggestion for Multi-Item mode
  useEffect(() => {
    if (saleData.amount >= 100 && onSwitchToMultiItem) {
      setShowBulkSalePrompt(true);
    } else {
      setShowBulkSalePrompt(false);
    }
  }, [saleData.amount, onSwitchToMultiItem]);

  // Get last sale for repeat functionality
  const lastSale = getLastSale(saleData.customerPhone);
  
  // Background intelligence summary
  const intelligenceSummary = intelligence.getIntelligenceSummary();
  
  // Workflow optimization suggestions
  const sessionMetrics = getSessionMetrics();
  const isInFlow = isInFlowState();
  const nextCustomerSuggestion = getNextCustomerSuggestion();
  const suggestedAmounts = getSuggestedAmounts();
  
  // Network indicator
  const networkIndicator = getNetworkIndicator();
  
  // Progress tracking
  const dailyProgress = getDailyProgress();

  // ✨ Enhanced Quick sale submission with all UX improvements
  const quickSaleMutation = useMutation({
    mutationFn: async (data: QuickSaleData) => {
      setIsProcessing(true);
      
      // Check if offline and queue if necessary
      if (!isOnline) {
        setIsOfflineQueued(true);
        toast({
          title: "Queued Offline ⏳",
          description: "Sale queued - will process when connection returns",
          duration: 3000,
        });
        // Simulate offline queuing
        return { id: 'offline-' + Date.now(), queued: true };
      }
      
      // Start MoMo progress for mobile money transactions
      if (data.paymentMethod === 'mobile_money') {
        setMomoProgress('pending');
        toast({
          title: "Processing Mobile Money... 📱",
          description: "Initiating payment request",
          duration: 2000,
        });
      }
      
      // Prepare sale data with smart defaults
      const saleSubmission = {
        productName: 'Sale', // Generic product name for quick sales
        amount: data.amount,
        customerPhone: data.customerPhone,
        customerName: recognizedCustomer?.customerName || 'Customer',
        paymentType: data.paymentMethod,
        dueDate: data.paymentMethod === 'credit' ? data.dueDate : undefined,
        description: data.description || `Quick Sale - GHS ${data.amount} (${data.paymentMethod.toUpperCase()})`,
        // Background processing data (invisible to user)
        isQuickSale: true,
        generateReferenceCode: true,
        sendSMSReceipt: true,
        recordForCreditScoring: true
      };

      const response = await apiRequest('/api/sales', 'POST', saleSubmission);
      
      // ✨ Enhanced: Save as last sale for repeat functionality
      saveLastSale(data.customerPhone, {
        amount: data.amount,
        paymentMethod: data.paymentMethod,
        productName: 'Sale'
      });
      
      return response;
    },
    onSuccess: (data) => {
      setIsProcessing(false);
      
      // 🚀 FIX #1: Handle offline queue vs actual completion
      const isQueued = (data as any)?.queued;
      
      if (isQueued) {
        // Show distinct queued message, don't call onSaleComplete until actual sync
        toast({
          title: "Queued Offline ⏳",
          description: "Sale queued - will process when connection returns",
          duration: 3000,
        });
        
        // Reset offline queue state
        setIsOfflineQueued(true);
        
        // Don't call onSaleComplete for queued sales
        return;
      }
      
      // 🚀 FIX #2: Set MoMo confirmed state for successful mobile money payments
      if (saleData.paymentMethod === 'mobile_money') {
        setMomoProgress('confirmed');
        toast({
          title: "MoMo Payment Confirmed ✅",
          description: "Mobile money payment successful!",
          duration: 3000,
        });
        // Reset MoMo state after delay
        setTimeout(() => setMomoProgress('idle'), 4000);
      }
      
      // ✨ Enhanced: Record transaction for workflow optimization
      recordTransaction(saleData.amount, saleData.paymentMethod);
      
      // ✨ Enhanced: Check for celebration moments
      const isNewCustomer = !recognizedCustomer;
      const celebration = recordSale(saleData.amount, isNewCustomer);
      
      // Show enhanced success message with celebration (but not for MoMo - already shown above)
      if (saleData.paymentMethod !== 'mobile_money') {
        const paymentTypeText = saleData.paymentMethod === 'credit' ? 
          `Credit sale (due ${saleData.dueDate})` : 'Cash sale';
        
        const baseMessage = `GHS ${saleData.amount} ${paymentTypeText} completed. SMS receipt sent.`;
        const celebrationMessage = celebration ? 
          `${baseMessage} 🎉 ${celebration.message}` : baseMessage;
        
        toast({
          title: celebration ? celebration.message : "Sale Recorded! ✅",
          description: celebration ? "Keep up the excellent work!" : baseMessage,
          variant: "default",
          duration: celebration ? 4000 : 3000
        });
      }

      // ✨ Enhanced: Smart form reset based on flow state
      const nextSuggestion = getNextCustomerSuggestion();
      if (nextSuggestion?.showQuickReset) {
        // In flow state - quick reset for next customer
        setSaleData({ 
          customerPhone: '', 
          amount: suggestedAmounts[0]?.amount || 0, 
          paymentMethod: saleData.paymentMethod, // Keep same payment method
          items: [] // Clear items after sale
        });
      } else {
        // Normal reset
        setSaleData({ customerPhone: '', amount: 0, paymentMethod: 'mobile_money', items: [] }); // Clear all data after sale
        setPredictedPayment('mobile_money');
      }
      
      // Haptic feedback on mobile devices
      if ('vibrate' in navigator && shouldUseAnimations()) {
        navigator.vibrate([50, 50, 100]);
      }
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['/api/sales'] });
      queryClient.invalidateQueries({ queryKey: ['/api/customers'] });
      
      // Store last completed sale for receipt management - only with real sale ID
      const saleId = (data as any)?.id;
      if (saleId && typeof saleId === 'string' && saleId.length > 0) {
        setLastCompletedSale({
          id: saleId,
          phone: saleData.customerPhone
        });
      }
      
      // Show post-sale receipt prompt for cash sales without phone
      if (saleData.paymentMethod === 'cash' && !saleData.customerPhone && saleId) {
        setPostSaleData({
          saleId: saleId,
          amount: saleData.amount
        });
        setShowPostSaleReceipt(true);
        
        // Auto-dismiss after 12 seconds
        setTimeout(() => {
          setShowPostSaleReceipt(false);
          setPostSaleData(null);
        }, 12000);
      }
      
      // Only call onSaleComplete for actual successful sales (not queued) with real sale ID
      if (saleId) {
        onSaleComplete?.(saleId);
      }
    },
    onError: (error: any) => {
      setIsProcessing(false);
      
      // Handle MoMo failure
      if (saleData.paymentMethod === 'mobile_money') {
        setMomoProgress('failed');
        setTimeout(() => setMomoProgress('idle'), 5000);
        toast({
          title: "Mobile Money Failed 🚫",
          description: "Payment could not be processed. Please try again.",
          variant: "destructive",
          duration: 4000,
        });
      } else {
        toast({
          title: "Sale Failed",
          description: error.message || "Please try again",
          variant: "destructive"
        });
      }
    }
  });

  // Post-sale receipt mutation
  const sendPostSaleReceiptMutation = useMutation({
    mutationFn: async (params: { saleId: string; phone: string }) => {
      const response = await apiRequest('/api/sales/resend-receipt', 'POST', {
        saleId: params.saleId,
        customerPhone: params.phone
      });
      return response;
    },
    onSuccess: () => {
      toast({
        title: "Receipt Sent! ✅",
        description: "SMS receipt has been sent to the customer",
        duration: 3000,
      });
      setShowPostSaleReceipt(false);
      setPostSaleData(null);
      setTempReceiptPhone('');
    },
    onError: (error: any) => {
      toast({
        title: "Receipt Failed",
        description: error.message || "Could not send receipt",
        variant: "destructive",
        duration: 3000,
      });
    }
  });

  const handlePhoneChange = (value: string) => {
    const formatted = formatPhoneNumber(value);
    setSaleData(prev => ({ ...prev, customerPhone: formatted }));
    setShowSuggestions(false); // Hide suggestions when user types
  };

  const selectRecentCustomer = (phone: string) => {
    setSaleData(prev => ({ ...prev, customerPhone: formatPhoneNumber(phone) }));
    setShowSuggestions(false);
  };

  // ✨ Enhanced: Repeat Last Sale functionality
  const handleRepeatLastSale = () => {
    if (lastSale) {
      setSaleData(prev => ({
        ...prev,
        amount: lastSale.amount,
        paymentMethod: lastSale.paymentMethod,
        dueDate: lastSale.paymentMethod === 'credit' ? calculateDueDate(recognizedCustomer) : undefined
      }));
      
      // Show delightful feedback
      toast({
        title: "Repeated! ♾️",
        description: `Same as last time: GHS ${lastSale.amount} (${lastSale.paymentMethod.replace('_', ' ')})`,
        duration: 2000
      });
    }
  };

  // ✨ Enhanced: Quick amount selection with professional loading
  const handleQuickAmountSelect = async (amount: number) => {
    setAmountAdjusting(true);
    
    // Smooth transition with haptic feedback
    if ('vibrate' in navigator && shouldUseAnimations()) {
      navigator.vibrate(30);
    }
    
    // Minimum display time for smooth UX
    await new Promise(resolve => setTimeout(resolve, 150));
    
    setSaleData(prev => ({ ...prev, amount }));
    setAmountAdjusting(false);
  };

  // Premium Calculator Number Pad Handlers
  const handleNumberPadInput = (input: string) => {
    setSaleData(prev => {
      const currentAmount = prev.amount.toString();
      let newAmount = '';
      
      if (input === '.') {
        // Don't allow multiple decimal points
        if (currentAmount.includes('.')) {
          return prev;
        }
        newAmount = currentAmount === '0' ? '0.' : currentAmount + '.';
      } else {
        // Handle number input
        newAmount = currentAmount === '0' ? input : currentAmount + input;
      }
      
      const parsedAmount = parseFloat(newAmount);
      
      // Limit to reasonable amounts (max 9999.99)
      if (parsedAmount > 9999.99) {
        return prev;
      }
      
      return { ...prev, amount: parsedAmount };
    });
    
    // Micro-interaction feedback
    if ('vibrate' in navigator && shouldUseAnimations()) {
      navigator.vibrate(20);
    }
  };

  const handleClearAmount = () => {
    setSaleData(prev => ({ ...prev, amount: 0 }));
    
    // Micro-interaction feedback
    if ('vibrate' in navigator && shouldUseAnimations()) {
      navigator.vibrate(50);
    }
  };

  // Seamless Multi-Item Functionality
  const addCurrentAmountAsItem = (description?: string) => {
    if (saleData.amount <= 0) return;
    
    const newItem: QuickSaleItem = {
      id: `item-${Date.now()}`,
      description: description || `GH₵ ${saleData.amount} item`,
      amount: saleData.amount
    };
    
    setSaleData(prev => ({
      ...prev,
      items: [...prev.items, newItem],
      amount: 0 // Reset for next item
    }));
    
    // Micro-interaction feedback
    if ('vibrate' in navigator && shouldUseAnimations()) {
      navigator.vibrate(40);
    }
    
    toast({
      title: "Item Added",
      description: `${newItem.description} added to sale`,
      duration: 1500
    });
  };

  const removeItem = (itemId: string) => {
    setSaleData(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== itemId)
    }));
  };

  const getTotalAmount = () => {
    const itemsTotal = saleData.items.reduce((sum, item) => sum + item.amount, 0);
    return itemsTotal + saleData.amount;
  };

  const isMultiItemMode = saleData.items.length > 0;
  const showAddItemButton = saleData.amount > 0; // Always show when amount entered

  // ✨ Enhanced: Smart bulk sale prompt
  const handleBulkSaleSwitch = () => {
    setShowBulkSalePrompt(false);
    onSwitchToMultiItem?.();
    
    // Show helpful message
    toast({
      title: "Switched to Multi-Item Mode! 🛍️",
      description: "Perfect for itemized sales and better accuracy",
      duration: 2500
    });
  };

  const handleAmountChange = (value: string) => {
    const numValue = parseFloat(value) || 0;
    setSaleData(prev => ({ ...prev, amount: numValue }));
  };

  const handlePaymentMethodChange = (method: 'cash' | 'credit' | 'mobile_money') => {
    setSaleData(prev => ({
      ...prev, 
      paymentMethod: method,
      dueDate: method === 'credit' ? calculateDueDate(recognizedCustomer) : undefined
    }));
    // Save preference for next time
    setSavedPaymentMethod(method);
    if (typeof window !== 'undefined') {
      localStorage.setItem('empawa_preferred_payment', method);
    }
  };

  // Get button configuration based on payment method
  const getButtonConfig = () => {
    switch (saleData.paymentMethod) {
      case 'cash':
        return {
          text: 'Record Cash Sale',
          color: 'bg-green-600 hover:bg-green-700',
          icon: <Banknote className="w-6 h-6" />
        };
      case 'credit':
        const dueDateText = saleData.dueDate ? ` (Due ${formatDueDate(saleData.dueDate)})` : '';
        return {
          text: `Record Credit${dueDateText}`,
          color: 'bg-yellow-600 hover:bg-yellow-700',
          icon: <Clock className="w-6 h-6" />
        };
      case 'mobile_money':
        return {
          text: 'Request MoMo Payment',
          color: 'bg-blue-600 hover:bg-blue-700',
          icon: <Smartphone className="w-6 h-6" />
        };
      default:
        return {
          text: 'Record Sale',
          color: 'bg-green-600 hover:bg-green-700',
          icon: <Check className="w-6 h-6" />
        };
    }
  };

  // Format due date for display
  const formatDueDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const diffDays = Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 1) return 'Tomorrow';
    if (diffDays <= 7) return `${diffDays} days`;
    return date.toLocaleDateString('en-GB', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const handleSubmit = () => {
    // Soft validation - warn but don't block
    const phoneStatus = getPhoneValidationStatus(saleData.customerPhone);
    if (phoneStatus.warning) {
      toast({
        title: "Phone Warning",
        description: phoneStatus.warning + " - Sale will still be recorded",
        variant: "default",
        duration: 2000
      });
    }

    const finalTotal = getTotalAmount();
    if (finalTotal <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter an amount greater than 0",
        variant: "destructive"
      });
      return;
    }

    // Send total amount for multi-item sales
    const salePayload = {
      ...saleData,
      amount: finalTotal,
      description: isMultiItemMode ? `${saleData.items.length + (saleData.amount > 0 ? 1 : 0)} items` : undefined
    };
    quickSaleMutation.mutate(salePayload);
  };

  // Make customer info truly optional - validate total amount
  const totalAmount = getTotalAmount();
  const isFormValid = totalAmount > 0;
  const buttonConfig = getButtonConfig();
  
  // Single source of truth for CTA label
  const ctaLabel = (() => {
    const itemCount = saleData.items.length + (saleData.amount > 0 ? 1 : 0);
    return totalAmount <= 0
      ? 'Enter an amount to record sale'
      : isMultiItemMode
        ? `Checkout — GH₵ ${totalAmount.toFixed(2)} (${itemCount} item${itemCount !== 1 ? 's' : ''})`
        : `Record — GH₵ ${totalAmount.toFixed(2)}`;
  })();

  // Show respectful message during cultural times
  if (shouldRespectCulturalTime) {
    return (
      <Card className="w-full bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950">
        <CardContent className="p-6 text-center space-y-4">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-purple-100 dark:bg-purple-800 flex items-center justify-center">
            <Clock className="w-8 h-8 text-purple-600 dark:text-purple-300" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Respectful Mode
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            System paused during prayer time or cultural observance. Sales recording will resume shortly.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 ${
      isTabletMode ? 'max-w-5xl mx-auto min-h-[600px]' : ''
    }`}>
      <CardContent className={`space-y-6 ${
        isMobileMode ? 'p-4' : isTabletMode ? 'p-8' : 'p-6 lg:p-8'
      }`}>
        {/* POS Status Bar (Tablet only) */}
        {isTabletPOS && (currentUser || currentLocation) && (
          <div className="flex items-center justify-between p-3 bg-gray-100 dark:bg-gray-800 rounded-lg mb-4">
            <div className="flex items-center gap-4">
              {currentUser && (
                <div className="flex items-center gap-2 text-sm">
                  <Users className="w-4 h-4 text-blue-600" />
                  <span className="font-medium text-gray-900 dark:text-white">{currentUser.name}</span>
                  <span className="text-gray-500">({currentUser.role})</span>
                </div>
              )}
              {currentLocation && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-green-600" />
                  <span className="text-gray-700 dark:text-gray-300">{currentLocation.name}</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Tablet className="w-4 h-4" />
              <span>POS Mode</span>
            </div>
          </div>
        )}
        
        {/* 🌍 Enhanced Header with Network Status & Daily Progress */}
        <div className="text-center">
          {/* Network indicator - subtle but helpful */}
          {networkState.quality === 'slow' && (
            <div className="mb-3 px-3 py-1 bg-orange-100 dark:bg-orange-900 rounded-lg text-xs text-orange-700 dark:text-orange-300 flex items-center gap-2 justify-center">
              <Wifi className="w-3 h-3" />
              {networkIndicator.text} - Data saver mode active
            </div>
          )}
          
          {/* Daily progress indicator */}
          {milestones.dailySales > 0 && (
            <div className="mb-4 px-4 py-2 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <div className="flex items-center justify-center gap-2 text-sm text-blue-700 dark:text-blue-300">
                <Target className="w-4 h-4" />
                <span>{milestones.dailySales} sales today</span>
                <span className="text-xs opacity-75">• GHS {milestones.totalRevenue.toFixed(2)} revenue</span>
              </div>
              {dailyProgress.percentage < 100 && (
                <div className="mt-2 w-full bg-blue-200 dark:bg-blue-800 rounded-full h-1.5">
                  <div 
                    className="bg-blue-500 h-1.5 rounded-full transition-all duration-500"
                    style={{ width: `${dailyProgress.percentage}%` }}
                  />
                </div>
              )}
            </div>
          )}

          <div className={`mx-auto mb-4 rounded-full bg-green-100 dark:bg-green-800 flex items-center justify-center ${
            isMobileMode ? 'w-12 h-12' : isTabletMode ? 'w-20 h-20' : 'w-16 h-16'
          }`}>
            <Smartphone className={`text-green-600 dark:text-green-300 ${
              isMobileMode ? 'w-6 h-6' : isTabletMode ? 'w-10 h-10' : 'w-8 h-8'
            }`} />
          </div>
          <h2 className={`font-bold text-gray-900 dark:text-white mb-2 ${
            isMobileMode ? 'text-xl' : isTabletMode ? 'text-3xl' : 'text-2xl lg:text-3xl'
          }`}>
            Quick Sale
          </h2>
          <p className={`text-gray-600 dark:text-gray-300 ${
            isMobileMode ? 'text-sm' : isTabletMode ? 'text-lg' : 'text-base lg:text-lg'
          }`}>
            10-second sales for busy market days
          </p>
        </div>

        {/* Mode Indicator - Always Visible */}
        <div className="flex items-center justify-center mb-4">
          <div className={`px-4 py-2 rounded-full text-sm font-medium ${
            isMultiItemMode 
              ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300' 
              : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
          }`}>
            {isMultiItemMode ? '📋 Multi-item Sale' : '⚡ Single Item Sale'}
          </div>
        </div>

        {/* Premium Calculator Interface - Toast/Square Style */}
        <div className="space-y-6">
          {/* Current Entry Display - Always Visible */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-6 border-2 border-gray-100 dark:border-gray-700">
            <div className="text-center">
              <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                Current Entry
              </div>
              <div className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white tracking-tight">
                GH₵ {saleData.amount.toFixed(2)}
              </div>
              {isMultiItemMode && (
                <div className="text-xs text-green-600 dark:text-green-400 mt-1">
                  Will be added to {saleData.items.length} existing item{saleData.items.length > 1 ? 's' : ''}
                </div>
              )}
            </div>
          </div>

          {/* Items List - Clean receipt view without current entry */}
          {isMultiItemMode && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border-2 border-gray-100 dark:border-gray-700 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4" />
                  Items Added
                </h3>
                <div className="text-sm text-blue-600 dark:text-blue-400">
                  {saleData.items.length} item{saleData.items.length > 1 ? 's' : ''}
                </div>
              </div>
              
              <div className="space-y-2 max-h-32 overflow-y-auto mb-4">
                {saleData.items.map((item, index) => (
                  <div key={item.id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-600 last:border-0">
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {item.description}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-gray-900 dark:text-white">
                        GH₵ {item.amount.toFixed(2)}
                      </span>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900 p-2 rounded-lg transition-colors"
                        data-testid={`button-remove-item-${index}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Enhanced Subtotal Breakdown */}
              <div className="pt-3 border-t border-gray-200 dark:border-gray-600 space-y-2">
                <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                  <span>Items subtotal ({saleData.items.length} item{saleData.items.length !== 1 ? 's' : ''}):</span>
                  <span>GH₵ {saleData.items.reduce((sum, item) => sum + item.amount, 0).toFixed(2)}</span>
                </div>
                {saleData.amount > 0 && (
                  <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                    <span>Current entry:</span>
                    <span>GH₵ {saleData.amount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-600">
                  <span className="font-semibold text-gray-900 dark:text-white">Total:</span>
                  <span className="text-lg font-bold text-green-600" data-testid="quick-sale-total">
                    GH₵ {getTotalAmount().toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons - Clear separation between Add vs Submit */}
          {saleData.amount > 0 && (
            <div className="space-y-3">
              {/* Large prominent Add Item button */}
              <Button
                onClick={() => addCurrentAmountAsItem()}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-4 font-semibold text-lg transition-all duration-200 active:scale-95 flex items-center justify-center gap-3 shadow-lg"
                data-testid="button-add-item"
              >
                <Plus className="w-6 h-6" />
                Add Item - GH₵ {saleData.amount.toFixed(2)}
              </Button>
              
              {/* Helper text for mode clarity */}
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {isMultiItemMode 
                    ? "Add another item or checkout below" 
                    : "Add to create multi-item sale, or checkout for single item"
                  }
                </p>
              </div>
            </div>
          )}

          {/* Premium Quick Presets - Toast Style Large Buttons */}
          <div className="grid grid-cols-2 gap-4">
            {[5, 15, 25, 50].map((amount, index) => {
              const labels = ['Small items', 'Rice, Oil', 'Mixed items', 'Bulk purchase'];
              return (
                <button
                  key={amount}
                  type="button"
                  onClick={() => handleQuickAmountSelect(amount)}
                  className={`p-5 rounded-2xl border-2 transition-all duration-200 text-left min-h-[80px] shadow-sm active:scale-95 ${
                    saleData.amount === amount 
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 shadow-blue-100 dark:shadow-blue-900/20' 
                      : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-blue-300 hover:shadow-md'
                  }`}
                  data-testid={`preset-amount-${amount}`}
                >
                  <div className="font-bold text-2xl mb-1">GH₵ {amount}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">{labels[index]}</div>
                </button>
              );
            })}
          </div>

          {/* Professional Calculator Number Pad */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border-2 border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="text-center mb-4">
              <div className="text-sm font-medium text-gray-500 dark:text-gray-400">Custom Amount</div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleNumberPadInput(num.toString())}
                  className="h-14 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-xl font-semibold text-lg transition-all duration-150 active:scale-95 border border-gray-200 dark:border-gray-600"
                  data-testid={`number-${num}`}
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleNumberPadInput('0')}
                className="h-14 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-xl font-semibold text-lg transition-all duration-150 active:scale-95 border border-gray-200 dark:border-gray-600"
                data-testid="number-0"
              >
                0
              </button>
              <button
                type="button"
                onClick={() => handleNumberPadInput('.')}
                className="h-14 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-xl font-semibold text-lg transition-all duration-150 active:scale-95 border border-gray-200 dark:border-gray-600"
                data-testid="number-dot"
              >
                .
              </button>
              <button
                type="button"
                onClick={handleClearAmount}
                className="h-14 bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-800/40 text-red-600 dark:text-red-400 rounded-xl font-semibold text-sm transition-all duration-150 active:scale-95 border border-red-200 dark:border-red-800"
                data-testid="button-clear"
              >
                Clear
              </button>
            </div>
            
            {/* Large Add Item Button - After Keypad */}
            {saleData.amount > 0 && (
              <div className="mt-4 space-y-2">
                <Button
                  onClick={() => addCurrentAmountAsItem()}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-4 font-bold text-lg transition-all duration-200 active:scale-95 flex items-center justify-center gap-3 shadow-lg"
                  data-testid="button-add-item"
                >
                  <Plus className="w-6 h-6" />
                  Add Item — GH₵ {saleData.amount.toFixed(2)}
                </Button>
                
                {/* Helper Text */}
                <p className="text-sm text-gray-700 dark:text-gray-300 text-center font-medium" data-testid="text-helper-add-item">
                  Tap Add Item to build a list; use Checkout when ready.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Optional Customer Info - Behind Toggle */}
        <div className="space-y-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowCustomerForm(!showCustomerForm)}
            className="w-full border-dashed border-2 border-gray-300 dark:border-gray-600 bg-transparent hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-lg py-3"
            data-testid="button-toggle-customer"
          >
            <div className="flex items-center gap-2">
              <User className="w-4 h-4" />
              <span>{showCustomerForm ? 'Hide' : 'Add'} Customer Details</span>
              <span className="text-xs opacity-60">(optional)</span>
            </div>
          </Button>

          {showCustomerForm && (
            <div className="space-y-4 p-4 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-800">
              {/* Phone Number Input */}
              <div className="space-y-2 relative">
                <div className="relative">
                  <Phone className={`absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 ${
                    isMobileMode ? 'w-6 h-6' : isTabletMode ? 'w-8 h-8' : 'w-7 h-7'
                  }`} />
                  <Input
                    type="tel"
                    placeholder={recentCustomers.length > 0 ? "Recent customers available ↓" : "0XX XXX XXXX"}
                    value={saleData.customerPhone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    onFocus={() => setShowSuggestions(recentCustomers.length > 0 && saleData.customerPhone === '')}
                    className={`bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 focus:border-green-500 dark:focus:border-green-400 rounded-xl font-medium ${
                      isMobileMode ? 'pl-14 pr-4 py-6 text-xl' : isTabletMode ? 'pl-20 pr-4 py-8 text-xl' : 'pl-16 pr-4 py-7 text-2xl'
                    }`}
                    data-testid="input-customer-phone"
                  />
                  {recentCustomers.length > 0 && saleData.customerPhone === '' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 text-blue-600 hover:text-blue-700"
                      onClick={() => setShowSuggestions(!showSuggestions)}
                    >
                      📱
                    </Button>
                  )}
                </div>
          
                {/* 🚀 FIX #3: Recent Customers Suggestions with Skeleton Loading */}
                {showSuggestions && (
                  <div className="absolute top-full left-0 right-0 z-10 bg-white dark:bg-gray-800 rounded-lg border-2 border-gray-200 dark:border-gray-600 shadow-lg mt-1">
                    <div className="p-2 border-b border-gray-200 dark:border-gray-600">
                      <span className="text-xs font-medium text-gray-600 dark:text-gray-300">Recent Customers</span>
                    </div>
                    <div className="max-h-40 overflow-y-auto">
                      {isLoadingCustomers ? (
                        // Skeleton loading states with proper data-testids
                        Array.from({ length: 4 }).map((_, index) => (
                          <div 
                            key={index}
                            className="w-full px-3 py-2 flex items-center gap-2 text-sm"
                            data-testid={`skeleton-customer-${index}`}
                          >
                            <div className="w-4 h-4 bg-gray-300 dark:bg-gray-600 rounded animate-pulse" />
                            <div className="flex-1">
                              <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded animate-pulse mb-1 w-3/4" />
                              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2" />
                            </div>
                          </div>
                        ))
                      ) : recentCustomers.length > 0 ? (
                        recentCustomers.slice(0, 4).map((customer: any, index: number) => (
                          <button
                            key={index}
                            onClick={() => selectRecentCustomer(customer.phone)}
                            className="w-full px-3 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2 text-sm"
                            data-testid={`button-recent-customer-${index}`}
                          >
                            <Phone className="w-4 h-4 text-gray-400" />
                            <div>
                              <div className="font-medium text-gray-900 dark:text-white">
                                {customer.name || 'Customer'}
                              </div>
                              <div className="text-gray-500 dark:text-gray-400">
                                {formatPhoneNumber(customer.phone)}
                              </div>
                            </div>
                          </button>
                        ))
                      ) : (
                        <div className="px-3 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                          No recent customers
                        </div>
                      )}
                    </div>
                  </div>
                )}
          
                {/* Click outside to close suggestions */}
                {showSuggestions && (
                  <div 
                    className="fixed inset-0 z-5"
                    onClick={() => setShowSuggestions(false)}
                  />
                )}
              </div>
            </div>
          )}
        </div>

        {/* Phone validation warning */}
        {phoneValidation.warning && (
          <div className="flex items-center gap-2 text-sm text-amber-600 dark:text-amber-400">
            <AlertTriangle className="w-4 h-4" />
            <span>{phoneValidation.warning}</span>
          </div>
        )}

        {/* 💰 Enhanced Amount Input */}
        <div className="space-y-3">
          <div className="relative">
            <DollarSign className={`absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 ${
              isMobileMode ? 'w-6 h-6' : isTabletMode ? 'w-8 h-8' : 'w-7 h-7'
            }`} />
            <span className={`absolute top-1/2 transform -translate-y-1/2 font-medium text-gray-600 dark:text-gray-300 ${
              isMobileMode ? 'left-12 text-xl' : isTabletMode ? 'left-16 text-xl' : 'left-14 text-2xl'
            }`}>
              GHS
            </span>
            <Input
              type="number"
              placeholder="0.00"
              min="0"
              step="0.01"
              value={saleData.amount || ''}
              onChange={(e) => handleAmountChange(e.target.value)}
              className={`bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 focus:border-green-500 dark:focus:border-green-400 rounded-xl font-black ${
                isMobileMode ? 'pl-24 pr-4 py-8 text-4xl' : isTabletMode ? 'pl-28 pr-4 py-8 text-3xl' : 'pl-28 pr-4 py-10 text-5xl lg:text-6xl'
              }`}
              data-testid="input-sale-amount"
            />
          </div>
        </div>

        {/* Optional Customer Phone - Collapsed by Default */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowOptionalPhone(!showOptionalPhone)}
              className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              data-testid="button-toggle-phone"
            >
              <User className="w-4 h-4 mr-1" />
              Customer (optional)
              {showOptionalPhone ? ' ▲' : ' ▼'}
            </Button>
            {saleData.customerPhone && (
              <span className="text-xs text-green-600 dark:text-green-400">✓ Added</span>
            )}
          </div>
          
          {showOptionalPhone && (
            <div className="mt-2">
              <Input
                type="tel"
                placeholder="024 XXX XXXX (for receipt)"
                value={saleData.customerPhone}
                onChange={(e) => {
                  const formatted = formatPhoneNumber(e.target.value);
                  setSaleData(prev => ({ ...prev, customerPhone: formatted }));
                }}
                className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg"
                data-testid="input-optional-phone"
              />
              {phoneValidation.warning && (
                <div className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 mt-1">
                  <AlertTriangle className="w-3 h-3" />
                  <span>{phoneValidation.warning}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Payment Method Selection */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Payment Method</h3>
          <div className="grid grid-cols-3 gap-2">
            <Button
              type="button"
              variant={saleData.paymentMethod === 'cash' ? 'default' : 'outline'}
              onClick={() => handlePaymentMethodChange('cash')}
              className={`flex flex-col items-center gap-1 h-auto py-4 ${
                saleData.paymentMethod === 'cash' ? 'bg-green-600 hover:bg-green-700' : ''
              }`}
              data-testid="button-payment-cash"
            >
              <Banknote className="w-6 h-6" />
              <span>Cash</span>
            </Button>
            <Button
              type="button"
              variant={saleData.paymentMethod === 'mobile_money' ? 'default' : 'outline'}
              onClick={() => handlePaymentMethodChange('mobile_money')}
              className={`flex flex-col items-center gap-1 h-auto py-4 ${
                saleData.paymentMethod === 'mobile_money' ? 'bg-blue-600 hover:bg-blue-700' : ''
              }`}
              data-testid="button-payment-mobile-money"
            >
              <Smartphone className="w-6 h-6" />
              <span>MoMo</span>
            </Button>
            <Button
              type="button"
              variant={saleData.paymentMethod === 'credit' ? 'default' : 'outline'}
              onClick={() => handlePaymentMethodChange('credit')}
              className={`flex flex-col items-center gap-1 h-auto py-4 ${
                saleData.paymentMethod === 'credit' ? 'bg-yellow-600 hover:bg-yellow-700' : ''
              }`}
              data-testid="button-payment-credit"
            >
              <Clock className="w-6 h-6" />
              <span>Credit</span>
            </Button>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-4 pb-20 md:pb-8">
          <Button
            onClick={handleSubmit}
            disabled={!isFormValid || isProcessing}
            className={`w-full py-6 text-xl font-bold rounded-xl transition-all ${
              buttonConfig.color
            } disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3`}
            data-testid="button-record-sale"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                {buttonConfig.icon}
                <span>{ctaLabel}</span>
              </>
            )}
          </Button>
        </div>

        {/* 📱 Receipt Management - Show after successful sale */}
        {lastCompletedSale && (
          <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <div className="flex items-center gap-2 mb-3">
              <MessageSquare className="w-5 h-5 text-green-600 dark:text-green-400" />
              <span className="font-medium text-green-800 dark:text-green-200">
                Receipt Status
              </span>
            </div>
            
            <div className="space-y-3">
              {receiptStatusQuery.isLoading ? (
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Checking receipt status...</span>
                </div>
              ) : receiptStatusQuery.data ? (
                <>
                  <div className="flex items-center gap-2 text-sm">
                    <div className={`w-2 h-2 rounded-full ${
                      String(receiptStatusQuery.data.status) === 'sent' 
                        ? 'bg-green-500' 
                        : 'bg-red-500'
                    }`} />
                    <span className="text-gray-700 dark:text-gray-300">
                      SMS receipt {String(receiptStatusQuery.data.status) === 'sent' ? 'sent' : 'failed'} to {lastCompletedSale.phone}
                    </span>
                  </div>
                  
                  {(receiptStatusQuery.data as any).sentAt && (
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      Sent: {new Date((receiptStatusQuery.data as any).sentAt).toLocaleString()}
                    </div>
                  )}
                  
                  <div className="flex gap-2">
                    <Button
                      onClick={() => resendReceiptMutation.mutate(lastCompletedSale.id)}
                      disabled={resendReceiptMutation.isPending}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                      data-testid="button-resend-receipt"
                    >
                      {resendReceiptMutation.isPending ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin mr-1" />
                          Resending...
                        </>
                      ) : (
                        <>
                          <RefreshCw className="w-3 h-3 mr-1" />
                          Resend Receipt
                        </>
                      )}
                    </Button>
                    
                    <Button
                      onClick={() => setLastCompletedSale(null)}
                      variant="ghost"
                      size="sm"
                      className="text-xs text-gray-500"
                      data-testid="button-dismiss-receipt"
                    >
                      Dismiss
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-sm text-gray-600 dark:text-gray-300">
                  No receipt information available
                </div>
              )}
            </div>
          </div>
        )}

        {/* Post-Sale Receipt Prompt - Bottom Sheet */}
        {showPostSaleReceipt && postSaleData && (
          <>
            {/* Overlay */}
            <div 
              className="fixed inset-0 bg-black/20 z-40" 
              onClick={() => setShowPostSaleReceipt(false)}
            />
            
            {/* Bottom Sheet */}
            <div className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 rounded-t-2xl border-t border-gray-200 dark:border-gray-700 p-6 shadow-2xl animate-slide-up">
              <div className="max-w-md mx-auto space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Send Receipt?
                  </h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPostSaleReceipt(false)}
                    data-testid="button-close-receipt-prompt"
                  >
                    ✕
                  </Button>
                </div>
                
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Sale completed! Send GHS {postSaleData.amount.toFixed(2)} receipt to customer?
                </p>
                
                <div className="space-y-3">
                  <Input
                    type="tel"
                    placeholder="024 XXX XXXX"
                    value={tempReceiptPhone}
                    onChange={(e) => setTempReceiptPhone(formatPhoneNumber(e.target.value))}
                    className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg"
                    data-testid="input-receipt-phone"
                  />
                  
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setShowPostSaleReceipt(false)}
                      className="flex-1"
                      data-testid="button-skip-receipt"
                    >
                      Skip
                    </Button>
                    <Button
                      onClick={() => {
                        if (tempReceiptPhone && postSaleData) {
                          sendPostSaleReceiptMutation.mutate({
                            saleId: postSaleData.saleId,
                            phone: tempReceiptPhone
                          });
                        }
                      }}
                      disabled={!tempReceiptPhone || sendPostSaleReceiptMutation.isPending}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                      data-testid="button-send-receipt"
                    >
                      {sendPostSaleReceiptMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        'Send Receipt'
                      )}
                    </Button>
                  </div>
                </div>
                
                <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
                  Auto-dismisses in 12 seconds
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}