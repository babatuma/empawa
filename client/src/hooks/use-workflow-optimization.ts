import { useState, useEffect, useCallback } from 'react';

interface WorkflowSession {
  startTime: number;
  transactionCount: number;
  totalRevenue: number;
  isActive: boolean;
  lastTransactionTime?: number;
  customerQueue: string[];
}

interface QuickAmountSuggestion {
  amount: number;
  label: string;
  usage: number; // How often this amount is used
}

export function useWorkflowOptimization() {
  const [session, setSession] = useState<WorkflowSession>({
    startTime: Date.now(),
    transactionCount: 0,
    totalRevenue: 0,
    isActive: false,
    customerQueue: []
  });

  const [quickAmounts, setQuickAmounts] = useState<QuickAmountSuggestion[]>([
    { amount: 5, label: '5 GHS', usage: 0 },
    { amount: 10, label: '10 GHS', usage: 0 },
    { amount: 20, label: '20 GHS', usage: 0 },
    { amount: 50, label: '50 GHS', usage: 0 }
  ]);

  const [recentTransactions, setRecentTransactions] = useState<Array<{
    amount: number;
    paymentMethod: string;
    timestamp: number;
  }>>([]);

  // Load session data from localStorage
  useEffect(() => {
    try {
      const storedSession = localStorage.getItem('empawa-workflow-session');
      const storedAmounts = localStorage.getItem('empawa-quick-amounts');
      const storedTransactions = localStorage.getItem('empawa-recent-transactions');
      
      if (storedSession) {
        const parsed = JSON.parse(storedSession);
        // Check if session is from today
        const today = new Date().toDateString();
        const sessionDate = new Date(parsed.startTime).toDateString();
        
        if (today === sessionDate) {
          setSession(parsed);
        } else {
          // Reset for new day
          setSession(prev => ({
            ...prev,
            startTime: Date.now(),
            transactionCount: 0,
            totalRevenue: 0,
            isActive: false
          }));
        }
      }

      if (storedAmounts) {
        setQuickAmounts(JSON.parse(storedAmounts));
      }

      if (storedTransactions) {
        const transactions = JSON.parse(storedTransactions);
        // Keep only transactions from last 24 hours
        const yesterday = Date.now() - (24 * 60 * 60 * 1000);
        setRecentTransactions(transactions.filter((t: any) => t.timestamp > yesterday));
      }
    } catch (error) {
      console.log('Failed to load workflow session:', error);
    }
  }, []);

  // Save session data to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('empawa-workflow-session', JSON.stringify(session));
      localStorage.setItem('empawa-quick-amounts', JSON.stringify(quickAmounts));
      localStorage.setItem('empawa-recent-transactions', JSON.stringify(recentTransactions));
    } catch (error) {
      console.log('Failed to save workflow session:', error);
    }
  }, [session, quickAmounts, recentTransactions]);

  // Start active selling session
  const startSession = useCallback(() => {
    setSession(prev => ({
      ...prev,
      isActive: true,
      startTime: Date.now()
    }));
  }, []);

  // End active selling session
  const endSession = useCallback(() => {
    setSession(prev => ({
      ...prev,
      isActive: false
    }));
  }, []);

  // Record a transaction
  const recordTransaction = useCallback((amount: number, paymentMethod: string) => {
    const now = Date.now();
    
    setSession(prev => ({
      ...prev,
      transactionCount: prev.transactionCount + 1,
      totalRevenue: prev.totalRevenue + amount,
      lastTransactionTime: now,
      isActive: true
    }));

    // Update quick amounts usage
    setQuickAmounts(prev => prev.map(qa => 
      qa.amount === amount ? { ...qa, usage: qa.usage + 1 } : qa
    ));

    // Add to recent transactions
    setRecentTransactions(prev => [
      { amount, paymentMethod, timestamp: now },
      ...prev.slice(0, 49) // Keep last 50 transactions
    ]);
  }, []);

  // Get suggested amounts based on usage
  const getSuggestedAmounts = useCallback(() => {
    // Sort by usage and get top 4
    const sorted = [...quickAmounts]
      .sort((a, b) => b.usage - a.usage)
      .slice(0, 4);
    
    // Add common Ghana amounts if not present
    const commonAmounts = [5, 10, 20, 50];
    const suggestions = [...sorted];
    
    commonAmounts.forEach(amount => {
      if (!suggestions.find(s => s.amount === amount)) {
        suggestions.push({ amount, label: `${amount} GHS`, usage: 0 });
      }
    });

    return suggestions.slice(0, 4);
  }, [quickAmounts]);

  // Get recent amount patterns
  const getRecentPatterns = useCallback(() => {
    const last10 = recentTransactions.slice(0, 10);
    
    if (last10.length === 0) return null;

    // Find most common amount
    const amountCounts: { [key: number]: number } = {};
    last10.forEach(t => {
      amountCounts[t.amount] = (amountCounts[t.amount] || 0) + 1;
    });

    const mostCommon = Object.entries(amountCounts)
      .sort((a, b) => parseInt(b[1].toString()) - parseInt(a[1].toString()))
      .slice(0, 3);

    // Average transaction value
    const average = last10.reduce((sum, t) => sum + t.amount, 0) / last10.length;

    // Most common payment method
    const paymentCounts: { [key: string]: number } = {};
    last10.forEach(t => {
      paymentCounts[t.paymentMethod] = (paymentCounts[t.paymentMethod] || 0) + 1;
    });
    
    const topPaymentMethod = Object.entries(paymentCounts)
      .sort((a, b) => parseInt(b[1].toString()) - parseInt(a[1].toString()))[0];

    return {
      mostCommonAmounts: mostCommon.map(([amount, count]) => ({
        amount: parseFloat(amount),
        count: parseInt(count.toString()),
        percentage: (parseInt(count.toString()) / last10.length) * 100
      })),
      averageAmount: Math.round(average * 100) / 100,
      topPaymentMethod: topPaymentMethod ? {
        method: topPaymentMethod[0],
        percentage: (parseInt(topPaymentMethod[1].toString()) / last10.length) * 100
      } : null
    };
  }, [recentTransactions]);

  // Calculate session metrics
  const getSessionMetrics = useCallback(() => {
    const duration = session.isActive ? Date.now() - session.startTime : 
                    (session.lastTransactionTime || session.startTime) - session.startTime;
    
    const hours = duration / (1000 * 60 * 60);
    const averagePerHour = hours > 0 ? session.transactionCount / hours : 0;
    const averageTransactionValue = session.transactionCount > 0 ? 
      session.totalRevenue / session.transactionCount : 0;

    return {
      duration: Math.round(duration / (1000 * 60)), // minutes
      transactionsPerHour: Math.round(averagePerHour * 10) / 10,
      averageValue: Math.round(averageTransactionValue * 100) / 100,
      totalTransactions: session.transactionCount,
      totalRevenue: session.totalRevenue
    };
  }, [session]);

  // Check if in flow state (multiple recent transactions)
  const isInFlowState = useCallback(() => {
    if (!session.isActive) return false;
    
    const last5Minutes = Date.now() - (5 * 60 * 1000);
    const recentCount = recentTransactions.filter(t => t.timestamp > last5Minutes).length;
    
    return recentCount >= 3; // 3+ transactions in 5 minutes
  }, [session.isActive, recentTransactions]);

  // Get next customer suggestion
  const getNextCustomerSuggestion = useCallback(() => {
    if (!isInFlowState()) return null;
    
    return {
      suggestion: 'Stay in flow mode',
      message: 'Keep selling! Ready for next customer?',
      showQuickReset: true
    };
  }, [isInFlowState]);

  return {
    session,
    startSession,
    endSession,
    recordTransaction,
    getSuggestedAmounts,
    getRecentPatterns,
    getSessionMetrics,
    isInFlowState,
    getNextCustomerSuggestion,
    recentTransactions: recentTransactions.slice(0, 10) // Return only last 10
  };
}