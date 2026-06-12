// Core payment logic - pure functions, no UI
export interface PaymentConfig {
  acceptedMethods: ('cash' | 'credit' | 'mobile_money')[];
  creditTermsOptions: { days: number; interestRate: number }[];
  mobileProviders: ('mtn_momo' | 'vodafone_cash' | 'airteltigo_money')[];
  requireCustomerForCredit: boolean;
  enableTipping?: boolean;  // Restaurant-specific
  enableSplitBilling?: boolean; // Restaurant-specific  
  enableQueueIntegration?: boolean; // Queue management
}

export interface PaymentState {
  method: 'cash' | 'credit' | 'mobile_money';
  provider?: string;
  amount: number;
  tip?: number;
  splitAmounts?: number[];
  creditTerms?: { days: number; interestRate: number };
  queuePosition?: number;
}

export class PaymentCore {
  constructor(private config: PaymentConfig) {}

  // Core validation logic
  validatePayment(state: PaymentState): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!this.config.acceptedMethods.includes(state.method)) {
      errors.push(`Payment method ${state.method} not accepted`);
    }
    
    if (state.method === 'credit' && this.config.requireCustomerForCredit && !state.creditTerms) {
      errors.push('Customer required for credit transactions');
    }
    
    if (state.method === 'mobile_money' && state.provider && 
        !this.config.mobileProviders.includes(state.provider as any)) {
      errors.push(`Mobile provider ${state.provider} not supported`);
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Calculate final amount with tips, fees, etc.
  calculateFinalAmount(state: PaymentState): number {
    let total = state.amount;
    
    // Add tip if enabled (restaurant feature)
    if (this.config.enableTipping && state.tip) {
      total += state.tip;
    }
    
    return total;
  }

  // Get available payment methods based on config
  getAvailableMethods(): typeof this.config.acceptedMethods {
    return this.config.acceptedMethods;
  }

  // Check if specific features are enabled
  isFeatureEnabled(feature: keyof PaymentConfig): boolean {
    return !!this.config[feature];
  }
}

// Preset configurations for different verticals
export const PaymentConfigs = {
  retail: {
    acceptedMethods: ['cash', 'credit', 'mobile_money'] as const,
    creditTermsOptions: [
      { days: 7, interestRate: 0.02 },
      { days: 14, interestRate: 0.05 },
      { days: 30, interestRate: 0.10 }
    ],
    mobileProviders: ['mtn_momo', 'vodafone_cash'] as const,
    requireCustomerForCredit: true,
    enableTipping: false,
    enableSplitBilling: false,
    enableQueueIntegration: false
  },

  restaurant: {
    acceptedMethods: ['cash', 'mobile_money'] as const, // Less credit in restaurants
    creditTermsOptions: [{ days: 7, interestRate: 0.05 }],
    mobileProviders: ['mtn_momo', 'vodafone_cash', 'airteltigo_money'] as const,
    requireCustomerForCredit: false,
    enableTipping: true,        // Restaurant-specific
    enableSplitBilling: true,   // Restaurant-specific
    enableQueueIntegration: true // Integrate with table/queue system
  },

  quickService: {
    acceptedMethods: ['cash', 'mobile_money'] as const,
    creditTermsOptions: [],
    mobileProviders: ['mtn_momo', 'vodafone_cash'] as const,
    requireCustomerForCredit: false,
    enableTipping: false,
    enableSplitBilling: false,
    enableQueueIntegration: true // Queue for order management
  }
} satisfies Record<string, PaymentConfig>;