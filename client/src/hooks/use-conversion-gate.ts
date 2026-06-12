import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { isFeatureEnabled } from '@/lib/feature-flags';

export interface ConversionAction {
  type: 'create_alert' | 'follow_seller' | 'buy_product' | 'contact_seller' | 'save_to_safe' | 'subscribe_channel';
  description: string;
  requiresAuth: boolean;
  requiresVerification: boolean;
}

const conversionActions: Record<string, ConversionAction> = {
  create_alert: {
    type: 'create_alert',
    description: 'setting up price alerts',
    requiresAuth: true,
    requiresVerification: true,
  },
  follow_seller: {
    type: 'follow_seller',
    description: 'following this seller',
    requiresAuth: true,
    requiresVerification: true,
  },
  buy_product: {
    type: 'buy_product',
    description: 'making a purchase',
    requiresAuth: true,
    requiresVerification: true,
  },
  contact_seller: {
    type: 'contact_seller',
    description: 'contacting the seller',
    requiresAuth: true,
    requiresVerification: true,
  },
  save_to_safe: {
    type: 'save_to_safe',
    description: 'saving money to your digital safe',
    requiresAuth: true,
    requiresVerification: true,
  },
  subscribe_channel: {
    type: 'subscribe_channel',
    description: 'subscribing to this channel',
    requiresAuth: true,
    requiresVerification: false,
  },
};

export function useConversionGate() {
  const { user, isAuthenticated } = useAuth();
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [currentAction, setCurrentAction] = useState<ConversionAction | null>(null);
  const [pendingCallback, setPendingCallback] = useState<(() => void) | null>(null);
  
  const isConversionEnforcementEnabled = isFeatureEnabled('FF_CONVERSION_ENFORCE');

  const executeWithGate = async (
    actionType: keyof typeof conversionActions,
    callback: () => void | Promise<void>,
    options?: {
      customDescription?: string;
      skipVerification?: boolean;
    }
  ) => {
    const action = conversionActions[actionType];
    if (!action) {
      console.error(`Unknown conversion action: ${actionType}`);
      return;
    }

    // Override description if provided
    if (options?.customDescription) {
      action.description = options.customDescription;
    }

    // Check if conversion enforcement is enabled
    if (!isConversionEnforcementEnabled) {
      // Feature flag disabled, execute directly
      await callback();
      return;
    }

    // Check authentication requirement
    if (action.requiresAuth && !isAuthenticated) {
      // Redirect to login (would be handled by auth flow)
      window.location.href = '/login?action=' + encodeURIComponent(action.description);
      return;
    }

    // Check verification requirement
    const needsVerification = action.requiresVerification && 
      !options?.skipVerification && 
      user && 
      !user.phoneVerified;

    if (needsVerification) {
      // Show OTP modal for verification
      setCurrentAction(action);
      setPendingCallback(() => callback);
      setOtpModalOpen(true);
      return;
    }

    // No gate needed, execute directly
    await callback();
  };

  const handleOTPSuccess = async () => {
    if (pendingCallback) {
      try {
        await pendingCallback();
      } catch (error) {
        console.error('Error executing pending callback:', error);
      } finally {
        // Clean up state
        setPendingCallback(null);
        setCurrentAction(null);
        setOtpModalOpen(false);
      }
    }
  };

  const handleOTPClose = () => {
    setPendingCallback(null);
    setCurrentAction(null);
    setOtpModalOpen(false);
  };

  const canPerformAction = (actionType: keyof typeof conversionActions): boolean => {
    const action = conversionActions[actionType];
    if (!action) return false;

    // Check auth requirement
    if (action.requiresAuth && !isAuthenticated) {
      return false;
    }

    return true;
  };

  const getActionRequirements = (actionType: keyof typeof conversionActions) => {
    const action = conversionActions[actionType];
    if (!action) return null;

    return {
      needsAuth: action.requiresAuth && !isAuthenticated,
      needsVerification: action.requiresVerification && user && !user.phoneVerified,
      canProceed: canPerformAction(actionType),
    };
  };

  return {
    executeWithGate,
    canPerformAction,
    getActionRequirements,
    otpModalOpen,
    currentAction,
    userPhone: user?.phone || '',
    handleOTPSuccess,
    handleOTPClose,
    isConversionEnforcementEnabled,
  };
}