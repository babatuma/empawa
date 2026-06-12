import React from 'react';
import { useLocation } from 'wouter';
import { Plus, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface FloatingLogButtonProps {
  className?: string;
}

export default function FloatingLogButton({ className = '' }: FloatingLogButtonProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleQuickLog = () => {
    setLocation('/progress?tab=log');
    toast({
      title: "📝 Quick Log",
      description: "Log your purchase and earn rewards!"
    });
  };

  return (
    <Button
      onClick={handleQuickLog}
      className={`fixed bottom-20 right-4 w-14 h-14 rounded-full shadow-xl bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white border-0 z-50 transition-all duration-300 hover:scale-110 active:scale-95 ${className}`}
      data-testid="floating-log-button"
    >
      <div className="relative">
        <ShoppingCart className="w-6 h-6" />
        <Plus className="w-3 h-3 absolute -top-1 -right-1 bg-white text-green-600 rounded-full" />
      </div>
    </Button>
  );
}