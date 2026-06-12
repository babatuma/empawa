import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { SellerMarketHeader } from "@/components/SellerMarketHeader";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Phone, 
  CheckCircle,
  Clock,
  DollarSign,
  Sparkles,
  MessageSquare,
  Calendar
} from "lucide-react";

interface Receivable {
  id: number;
  customerName: string;
  customerPhone: string;
  amount: number;
  dueDate: string;
  status: 'on-time' | 'overdue' | 'paid';
  daysOverdue?: number;
}

const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;
const formatDaysOverdue = (days: number) => days === 1 ? '1 day late' : `${days} days late`;

export default function SellerReceivablesSimplified() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Mock data with Ghana market context
  const receivables = [
    {
      id: 1,
      customerName: "Afia Serwaa",
      phone: "024 567 8901",
      amount: 45.00,
      daysLate: 2,
      dueDate: "Sep 14",
      purchaseItems: "Rice & Oil",
      status: 'overdue'
    },
    {
      id: 2,
      customerName: "Kojo Mensah", 
      phone: "055 123 4567",
      amount: 28.50,
      daysLate: 0,
      dueDate: "Sep 18",
      purchaseItems: "Gari & Tomatoes",
      status: 'due-soon'
    },
    {
      id: 3,
      customerName: "Ama Boateng",
      phone: "020 987 6543", 
      amount: 67.25,
      daysLate: 5,
      dueDate: "Sep 9",
      purchaseItems: "Plantain & Yam",
      status: 'overdue'
    },
    {
      id: 4,
      customerName: "Grace Adjei",
      phone: "026 456 7890",
      amount: 30.00,
      daysLate: 1,
      dueDate: "Sep 13",
      purchaseItems: "Cassava",
      status: 'overdue'
    }
  ];

  // Calculate totals with Ghana context
  const totalOwed = receivables.reduce((sum, r) => sum + r.amount, 0);
  const overdueAmount = receivables.filter(r => r.status === 'overdue').reduce((sum, r) => sum + r.amount, 0);
  const overdueCount = receivables.filter(r => r.status === 'overdue').length;
  const dueSoonAmount = receivables.filter(r => r.status === 'due-soon').reduce((sum, r) => sum + r.amount, 0);
  const dueSoonCount = receivables.filter(r => r.status === 'due-soon').length;

  const markAsPaidMutation = useMutation({
    mutationFn: async (receivableId: number) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "Payment received! 🎉",
        description: "Your earnings have been updated.",
        variant: "default",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/seller/receivables'] });
    }
  });

  const sendReminderMutation = useMutation({
    mutationFn: async (phone: string) => {
      await new Promise(resolve => setTimeout(resolve, 300));
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "Reminder sent",
        description: "Your customer will receive a friendly payment reminder.",
        variant: "default",
      });
    }
  });

  return (
    <div className="min-h-screen bg-black pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Universal Header */}
        <SellerMarketHeader 
          title="Who Owes Me" 
          showBackButton 
          onBackClick={() => navigate('/seller')}
        />

        {/* Total Owed - Cash App Balance Style */}
        <div className="bg-black text-white px-6 pb-8">
          <div className="text-center">
            <div className="text-7xl font-light text-white tracking-tight mb-2">
              {formatCurrency(totalOwed)}
            </div>
            <div className="text-gray-400 text-xl font-light mb-4">Total owed to you</div>
            
            {/* Ghana-style Status Summary */}
            <div className="space-y-2 mb-6">
              {overdueCount > 0 && (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  <span className="text-red-400 text-sm font-medium">
                    {formatCurrency(overdueAmount)} overdue ({overdueCount} customers)
                  </span>
                </div>
              )}
              {dueSoonCount > 0 && (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  <span className="text-yellow-400 text-sm font-medium">
                    {formatCurrency(dueSoonAmount)} due soon ({dueSoonCount} customers)
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Ghana-style Customer Cards */}
        <div className="px-6 space-y-3">
          {receivables.map((receivable) => (
            <div 
              key={receivable.id} 
              className="bg-gray-900 rounded-2xl p-4 border border-gray-800"
            >
              {/* Customer Name & Amount - Top Row */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex-1">
                  <div className="text-white text-xl font-semibold">{receivable.customerName}</div>
                  <div className="text-gray-400 text-sm font-mono">
                    📞 {receivable.phone}
                  </div>
                </div>
                <div className="text-white font-bold text-xl">
                  {formatCurrency(receivable.amount)}
                </div>
              </div>

              {/* Status & Purchase Info - Middle Row */}
              <div className="mb-3">
                <div className="flex items-center space-x-2 mb-1">
                  {receivable.status === 'overdue' && receivable.daysLate > 0 ? (
                    <>
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      <span className="text-red-400 text-sm font-medium">
                        {receivable.daysLate} days late • Due: {receivable.dueDate}
                      </span>
                    </>
                  ) : receivable.status === 'due-soon' ? (
                    <>
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <span className="text-yellow-400 text-sm font-medium">
                        Due: {receivable.dueDate}
                      </span>
                    </>
                  ) : (
                    <>
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-green-400 text-sm font-medium">
                        On time • Due: {receivable.dueDate}
                      </span>
                    </>
                  )}
                </div>
                <div className="text-gray-300 text-sm">
                  {receivable.purchaseItems} purchase
                </div>
              </div>

              {/* Ghana Action Buttons - Bottom Row */}
              <div className="flex items-center space-x-2 pt-2 border-t border-gray-800">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 h-9 bg-transparent text-blue-400 border-blue-400 hover:bg-blue-400 hover:text-black"
                  onClick={() => window.open(`tel:${receivable.phone.replace(/\s/g, '')}`, '_self')}
                  data-testid={`call-${receivable.id}`}
                >
                  📞 Call
                </Button>
                
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 h-9 bg-transparent text-yellow-400 border-yellow-400 hover:bg-yellow-400 hover:text-black"
                  onClick={() => sendReminderMutation.mutate(receivable.phone)}
                  disabled={sendReminderMutation.isPending}
                  data-testid={`remind-${receivable.id}`}
                >
                  💬 Remind
                </Button>
                
                <Button
                  size="sm"
                  className="flex-1 h-9 bg-green-500 text-white hover:bg-green-600"
                  onClick={() => markAsPaidMutation.mutate(receivable.id)}
                  disabled={markAsPaidMutation.isPending}
                  data-testid={`mark-paid-${receivable.id}`}
                >
                  ✅ Paid
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Encouragement Message - Cash App Style */}
        <div className="px-6 mt-8">
          <div className="bg-gray-900 rounded-3xl p-6 border border-gray-800 text-center">
            <div className="flex items-center justify-center space-x-2 mb-3">
              <Sparkles className="w-5 h-5 text-yellow-400" />
              <span className="text-white font-medium">Building Trust</span>
            </div>
            <div className="text-gray-400 text-sm leading-relaxed">
              Every payment builds your credit reputation.<br/>
              Your ambassador tracks this for future opportunities.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}