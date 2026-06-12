import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useFeatureFlag } from "@/lib/feature-flags";
import { formatCurrency } from "@/lib/auth-utils";
import { 
  ArrowLeft,
  DollarSign, 
  CreditCard,
  CheckCircle,
  Clock,
  User,
  Calendar,
  Smartphone
} from "lucide-react";

// Mock transaction data for Feature Release
const getMockTransactions = () => [
  {
    id: 1,
    date: new Date().toISOString(),
    customerName: "Afia Serwaa",
    amount: 45.50,
    type: "mobile_money",
    provider: "MTN MoMo",
    status: "paid",
    product: "Gari, Plantain"
  },
  {
    id: 2,
    date: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    customerName: "Kojo Mensah", 
    amount: 28.00,
    type: "cash",
    status: "completed",
    product: "Rice (3kg)"
  },
  {
    id: 3,
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    customerName: "Ama Boateng",
    amount: 67.25,
    type: "credit",
    status: "pending",
    product: "Tomatoes, Onions"
  },
  {
    id: 4,
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    customerName: "Kwame Asante",
    amount: 22.75,
    type: "mobile_money",
    provider: "Vodafone Cash", 
    status: "completed",
    product: "Yam (2 tubers)"
  },
  {
    id: 5,
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    customerName: "Grace Adjei",
    amount: 35.00,
    type: "credit",
    status: "overdue",
    product: "Cassava, Plantain"
  },
  {
    id: 6,
    date: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    customerName: "Akosua Mensah",
    amount: 52.00,
    type: "cash",
    status: "completed",
    product: "Banku, Fish"
  }
];

const formatTimeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 1) return "Just now";
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  return `${diffDays} days ago`;
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "completed":
    case "paid":
      return "bg-green-500";
    case "pending":
      return "bg-yellow-500";
    case "overdue":
      return "bg-red-500";
    default:
      return "bg-gray-500";
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case "completed":
    case "paid":
      return CheckCircle;
    case "pending":
    case "overdue":
      return Clock;
    default:
      return DollarSign;
  }
};

export default function SalesSimplified() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const simplifiedUI = useFeatureFlag('FF_SIMPLIFIED_SELLER_UI');
  const [filter, setFilter] = useState<"all" | "cash" | "mobile_money" | "credit">("all");
  
  const transactions = getMockTransactions();
  
  // Filter transactions based on selected filter
  const filteredTransactions = filter === "all" 
    ? transactions 
    : transactions.filter(t => t.type === filter);

  // Calculate summary stats
  const totalToday = transactions
    .filter(t => new Date(t.date).toDateString() === new Date().toDateString())
    .reduce((sum, t) => sum + t.amount, 0);
  
  const totalWeek = transactions
    .filter(t => {
      const transactionDate = new Date(t.date);
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      return transactionDate > weekAgo;
    })
    .reduce((sum, t) => sum + t.amount, 0);

  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">This page is only available to sellers.</p>
            <Link href="/">
              <Button>Go Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If not using simplified UI, redirect to complex sales page
  if (!simplifiedUI) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
        <div className="max-w-md mx-auto p-4">
          <Card>
            <CardContent className="p-6 text-center">
              <h2 className="text-xl font-semibold mb-2">Loading History...</h2>
              <p className="text-muted-foreground">Redirecting to full sales page</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pb-24" data-testid="simplified-sales-history">
      <div className="max-w-md mx-auto">
        
        {/* Header with Back Button */}
        <div className="bg-black text-white px-6 pt-16 pb-6">
          <div className="flex items-center justify-between mb-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/seller')}
              className="text-white hover:bg-white/10 p-2"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-semibold text-white">Sales History</h1>
            <div className="w-10"></div> {/* Spacer for centering */}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="bg-black text-white px-6 pb-8">
          <div className="grid grid-cols-2 gap-4 mb-6">
            <Card className="bg-gray-900 border border-gray-800">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-white mb-1">{formatCurrency(totalToday)}</div>
                <div className="text-gray-400 text-sm">Today</div>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border border-gray-800">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-white mb-1">{formatCurrency(totalWeek)}</div>
                <div className="text-gray-400 text-sm">This Week</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Simple Filter Tabs */}
        <div className="px-6 mb-6">
          <div className="flex space-x-2">
            {[
              { key: "all", label: "All" },
              { key: "cash", label: "Cash" },
              { key: "mobile_money", label: "MoMo" },
              { key: "credit", label: "Credit" }
            ].map((tab) => (
              <Button
                key={tab.key}
                variant={filter === tab.key ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(tab.key as "all" | "cash" | "mobile_money" | "credit")}
                className={filter === tab.key 
                  ? "bg-white text-black" 
                  : "border-gray-600 text-gray-400 hover:bg-gray-800"
                }
                data-testid={`filter-${tab.key}`}
              >
                {tab.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Transaction List - WhatsApp Chat Style */}
        <div className="px-6 space-y-3">
          {filteredTransactions.map((transaction) => {
            const StatusIcon = getStatusIcon(transaction.status);
            
            return (
              <Card key={transaction.id} className="bg-gray-900 border border-gray-800">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 flex-1">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-white font-medium truncate">
                            {transaction.customerName}
                          </span>
                          <div className="flex items-center space-x-2">
                            {transaction.type === "credit" ? (
                              <CreditCard className="w-4 h-4 text-orange-400" />
                            ) : transaction.type === "mobile_money" ? (
                              <Smartphone className="w-4 h-4 text-blue-400" />
                            ) : (
                              <DollarSign className="w-4 h-4 text-green-400" />
                            )}
                            <Badge className={`${getStatusColor(transaction.status)} text-white text-xs`}>
                              {transaction.status}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-400 text-sm truncate">
                            {transaction.product}
                          </span>
                          <span className="text-white font-bold text-lg">
                            {formatCurrency(transaction.amount)}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 mt-2">
                          <StatusIcon className="w-3 h-3 text-gray-500" />
                          <span className="text-gray-500 text-xs">
                            {formatTimeAgo(transaction.date)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredTransactions.length === 0 && (
          <div className="px-6 text-center py-12">
            <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No {filter} transactions</h3>
            <p className="text-gray-400 mb-6">
              {filter === "all" 
                ? "No sales recorded yet"
                : `No ${filter} sales found`
              }
            </p>
            <Link href="/seller/record-sale">
              <Button className="bg-green-500 hover:bg-green-600">
                Record Your First Sale
              </Button>
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}