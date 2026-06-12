import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/hooks/useCart";
import { Link } from "wouter";

export function CartButton() {
  const { totalItems, totalAmount } = useCart();

  if (totalItems === 0) {
    return (
      <Button variant="outline" size="sm" disabled className="relative">
        <ShoppingBag className="w-4 h-4" />
      </Button>
    );
  }

  return (
    <Link href="/cart">
      <Button variant="outline" size="sm" className="relative bg-white/20 border-white/30 text-white hover:bg-white/30">
        <ShoppingBag className="w-4 h-4 mr-2" />
        <span className="text-sm font-medium">GH₵{totalAmount.toFixed(2)}</span>
        <Badge className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs min-w-[20px] h-5 flex items-center justify-center">
          {totalItems}
        </Badge>
      </Button>
    </Link>
  );
}