import { useState, useEffect } from 'react';

interface LastSale {
  amount: number;
  paymentMethod: 'cash' | 'credit' | 'mobile_money';
  productName?: string;
  timestamp: number;
}

interface RepeatSaleData {
  [customerPhone: string]: LastSale;
}

export function useRepeatSale() {
  const [lastSales, setLastSales] = useState<RepeatSaleData>({});

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('empawa-last-sales');
      if (stored) {
        setLastSales(JSON.parse(stored));
      }
    } catch (error) {
      console.log('Failed to load last sales:', error);
    }
  }, []);

  // Save to localStorage when data changes
  useEffect(() => {
    try {
      localStorage.setItem('empawa-last-sales', JSON.stringify(lastSales));
    } catch (error) {
      console.log('Failed to save last sales:', error);
    }
  }, [lastSales]);

  const saveLastSale = (customerPhone: string, saleData: Omit<LastSale, 'timestamp'>) => {
    if (!customerPhone) return;
    
    setLastSales(prev => ({
      ...prev,
      [customerPhone]: {
        ...saleData,
        timestamp: Date.now()
      }
    }));
  };

  const getLastSale = (customerPhone: string): LastSale | null => {
    if (!customerPhone) return null;
    
    const lastSale = lastSales[customerPhone];
    if (!lastSale) return null;
    
    // Check if sale is from within last 30 days
    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
    if (lastSale.timestamp < thirtyDaysAgo) return null;
    
    return lastSale;
  };

  const clearLastSales = () => {
    setLastSales({});
    localStorage.removeItem('empawa-last-sales');
  };

  return {
    saveLastSale,
    getLastSale,
    clearLastSales
  };
}