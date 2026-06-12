/**
 * SMART DETAILED FLOW TRIGGERS
 * Progressive contextual suggestions to guide sellers from Quick Sale to Detailed Flow
 * Ghana-optimized for micro-seller growth patterns and business complexity
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  TrendingUp, 
  Users, 
  CreditCard, 
  Package, 
  Calendar,
  AlertTriangle,
  Sparkles,
  ChevronRight,
  Clock,
  X,
  ArrowUpRight,
  DollarSign,
  History,
  Target
} from 'lucide-react';

interface DetailedFlowTriggersProps {
  // Customer context
  customerName?: string;
  isRepeatCustomer?: boolean;
  customerOrderHistory?: number;
  
  // Transaction context  
  totalAmount?: number;
  itemCount?: number;
  hasCredit?: boolean;
  
  // Business growth signals
  dailyOrderCount?: number;
  recentGrowthRate?: number;
  businessType?: 'retail' | 'restaurant' | 'wholesale' | 'mini_supermarket';
  
  // Control
  onSwitchToDetailed: () => void;
  onDismiss: (triggerType: string) => void;
}

interface TriggerSuggestion {
  id: string;
  title: string;
  message: string;
  icon: React.ReactNode;
  priority: 'low' | 'medium' | 'high';
  actionText: string;
  benefits: string[];
  triggerType: 'repeat_customer' | 'multi_item' | 'credit_sale' | 'business_growth' | 'high_value';
}

export function DetailedFlowTriggers({
  customerName,
  isRepeatCustomer,
  customerOrderHistory = 0,
  totalAmount = 0,
  itemCount = 1,
  hasCredit = false,
  dailyOrderCount = 0,
  recentGrowthRate = 0,
  businessType = 'retail',
  onSwitchToDetailed,
  onDismiss
}: DetailedFlowTriggersProps) {
  const { toast } = useToast();
  const [activeTrigger, setActiveTrigger] = useState<TriggerSuggestion | null>(null);
  const [dismissedTriggers, setDismissedTriggers] = useState<Set<string>>(new Set());

  // Calculate trigger suggestions based on context
  const getTriggerSuggestions = (): TriggerSuggestion[] => {
    const suggestions: TriggerSuggestion[] = [];

    // 1. REPEAT CUSTOMER TRIGGER
    if (isRepeatCustomer && customerOrderHistory >= 3 && !dismissedTriggers.has('repeat_customer')) {
      suggestions.push({
        id: 'repeat_customer',
        title: `Welcome back ${customerName || 'valued customer'}!`,
        message: `This customer has ordered ${customerOrderHistory} times. Track their preferences and offer personalized service.`,
        icon: <Users className="h-5 w-5 text-green-600" />,
        priority: 'medium',
        actionText: 'Use Customer Flow',
        benefits: [
          'Save customer preferences',
          'Track purchase history',
          'Build stronger relationships',
          'Increase customer loyalty'
        ],
        triggerType: 'repeat_customer'
      });
    }

    // 2. MULTI-ITEM TRANSACTION TRIGGER  
    if (itemCount > 2 && !dismissedTriggers.has('multi_item')) {
      suggestions.push({
        id: 'multi_item',
        title: 'Multiple Items Detected',
        message: `Managing ${itemCount} items? The detailed flow helps track inventory and calculate totals accurately.`,
        icon: <Package className="h-5 w-5 text-blue-600" />,
        priority: 'high',
        actionText: 'Switch to Item Manager',
        benefits: [
          'Better inventory tracking',
          'Accurate item calculations',
          'Professional receipts',
          'Reduce pricing errors'
        ],
        triggerType: 'multi_item'
      });
    }

    // 3. CREDIT SALE TRIGGER
    if (hasCredit && !dismissedTriggers.has('credit_sale')) {
      suggestions.push({
        id: 'credit_sale',
        title: 'Credit Sale Management',
        message: 'Credit sales need proper documentation. Use detailed flow to set payment terms and track due dates.',
        icon: <CreditCard className="h-5 w-5 text-orange-600" />,
        priority: 'high',
        actionText: 'Set Credit Terms',
        benefits: [
          'Set clear payment dates',
          'Track outstanding credit',
          'Send payment reminders',
          'Build credit history'
        ],
        triggerType: 'credit_sale'
      });
    }

    // 4. HIGH VALUE TRANSACTION TRIGGER
    if (totalAmount > 100 && !dismissedTriggers.has('high_value')) {
      suggestions.push({
        id: 'high_value',
        title: 'High-Value Transaction',
        message: `GHS ${totalAmount.toFixed(2)} sale! Consider detailed documentation for better business records.`,
        icon: <DollarSign className="h-5 w-5 text-purple-600" />,
        priority: 'medium',
        actionText: 'Document Properly',
        benefits: [
          'Professional documentation',
          'Better tax records',
          'Customer confidence',
          'Business analytics'
        ],
        triggerType: 'high_value'
      });
    }

    // 5. BUSINESS GROWTH TRIGGER
    if (dailyOrderCount > 15 && recentGrowthRate > 20 && !dismissedTriggers.has('business_growth')) {
      suggestions.push({
        id: 'business_growth',
        title: 'Your Business is Growing! 🎉',
        message: `${dailyOrderCount} orders today (${recentGrowthRate}% growth)! Time to unlock professional features.`,
        icon: <TrendingUp className="h-5 w-5 text-green-600" />,
        priority: 'low',
        actionText: 'Upgrade Experience',
        benefits: [
          'Handle more orders efficiently',
          'Professional customer experience',
          'Better business insights',
          'Scale your operations'
        ],
        triggerType: 'business_growth'
      });
    }

    return suggestions.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  };

  // Update active trigger when context changes
  useEffect(() => {
    const suggestions = getTriggerSuggestions();
    if (suggestions.length > 0 && !activeTrigger) {
      setActiveTrigger(suggestions[0]);
    }
  }, [isRepeatCustomer, itemCount, hasCredit, totalAmount, dailyOrderCount, customerOrderHistory]);

  const handleDismiss = (triggerType: string) => {
    setDismissedTriggers(prev => new Set([...prev, triggerType]));
    setActiveTrigger(null);
    onDismiss(triggerType);
  };

  const handleAccept = () => {
    if (activeTrigger) {
      toast({
        title: "Switching to Detailed Flow",
        description: "Unlocking advanced features for better sales management",
      });
      onSwitchToDetailed();
    }
  };

  if (!activeTrigger) {
    return null;
  }

  return (
    <Card className="border-2 border-dashed border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 mb-4">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {activeTrigger.icon}
            <CardTitle className="text-lg font-semibold text-gray-800">
              {activeTrigger.title}
            </CardTitle>
            <Badge variant="outline" className={
              activeTrigger.priority === 'high' ? 'border-red-200 text-red-700' :
              activeTrigger.priority === 'medium' ? 'border-yellow-200 text-yellow-700' :
              'border-blue-200 text-blue-700'
            }>
              {activeTrigger.priority}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDismiss(activeTrigger.triggerType)}
            className="h-6 w-6 p-0 hover:bg-white/50"
            data-testid={`button-dismiss-${activeTrigger.id}`}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <p className="text-gray-600 mb-4 leading-relaxed">
          {activeTrigger.message}
        </p>

        {/* Benefits List */}
        <div className="mb-4">
          <p className="text-sm font-medium text-gray-700 mb-2">Benefits of switching:</p>
          <div className="grid grid-cols-2 gap-2">
            {activeTrigger.benefits.map((benefit, index) => (
              <div key={index} className="flex items-center gap-2 text-sm text-gray-600">
                <Sparkles className="h-3 w-3 text-blue-500" />
                {benefit}
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={handleAccept}
            className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
            data-testid={`button-switch-detailed-${activeTrigger.id}`}
          >
            <ArrowUpRight className="h-4 w-4 mr-2" />
            {activeTrigger.actionText}
          </Button>
          
          <Button
            variant="outline"
            onClick={() => handleDismiss(activeTrigger.triggerType)}
            className="px-6"
            data-testid={`button-stay-quick-${activeTrigger.id}`}
          >
            Stay Quick
          </Button>
        </div>

        {/* Progress Indicator for Business Growth */}
        {activeTrigger.triggerType === 'business_growth' && (
          <div className="mt-4 p-3 bg-white/60 rounded-lg">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Today's Progress</span>
              <span className="font-medium text-gray-800">{dailyOrderCount} orders</span>
            </div>
            <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, (dailyOrderCount / 20) * 100)}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {recentGrowthRate > 0 && `+${recentGrowthRate}% growth this week`}
            </p>
          </div>
        )}

        {/* Customer History for Repeat Customers */}
        {activeTrigger.triggerType === 'repeat_customer' && customerOrderHistory > 0 && (
          <div className="mt-4 p-3 bg-white/60 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <History className="h-4 w-4" />
              <span>Customer has {customerOrderHistory} previous orders</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}