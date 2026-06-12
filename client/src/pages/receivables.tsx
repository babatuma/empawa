import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Search, 
  Phone, 
  Clock, 
  AlertTriangle, 
  DollarSign, 
  ArrowLeft,
  MessageSquare,
  Calendar,
  TrendingDown
} from "lucide-react";

interface Receivable {
  id: string;
  customerName: string;
  customerPhone: string;
  amount: number;
  daysOverdue: number;
  originalSaleDate: string;
  status: 'current' | 'overdue' | 'critical';
  lastPayment?: string;
}

export default function ReceivablesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // Mock receivables data - replace with real API call
  const { data: receivables = [], isLoading } = useQuery<Receivable[]>({
    queryKey: ['/api/receivables'],
    queryFn: () => Promise.resolve([
      {
        id: "1",
        customerName: "Akosua Mensah",
        customerPhone: "+233244123456",
        amount: 85.50,
        daysOverdue: 12,
        originalSaleDate: "2025-09-04",
        status: "overdue" as const,
        lastPayment: "2025-08-15"
      },
      {
        id: "2", 
        customerName: "Kwame Osei",
        customerPhone: "+233501234567",
        amount: 156.25,
        daysOverdue: 5,
        originalSaleDate: "2025-09-11",
        status: "overdue" as const
      },
      {
        id: "3",
        customerName: "Fatima Ibrahim", 
        customerPhone: "+233241234569",
        amount: 98.75,
        daysOverdue: 0,
        originalSaleDate: "2025-09-16",
        status: "current" as const
      },
      {
        id: "4",
        customerName: "Yaw Asante",
        customerPhone: "+233509876543", 
        amount: 234.80,
        daysOverdue: 28,
        originalSaleDate: "2025-08-19",
        status: "critical" as const,
        lastPayment: "2025-08-25"
      }
    ]),
  });

  // Filter receivables based on search and status
  const filteredReceivables = receivables.filter(receivable => {
    const matchesSearch = receivable.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         receivable.customerPhone.includes(searchQuery);
    
    if (!matchesSearch) return false;
    
    if (filterStatus === "overdue") return receivable.status === "overdue" || receivable.status === "critical";
    if (filterStatus === "current") return receivable.status === "current";
    if (filterStatus === "critical") return receivable.status === "critical";
    
    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'current': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'overdue': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'critical': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getCustomerInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const totalOwed = filteredReceivables.reduce((sum, r) => sum + r.amount, 0);
  const overdueCount = filteredReceivables.filter(r => r.status === "overdue" || r.status === "critical").length;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center py-8">
            <div className="text-lg text-gray-600 dark:text-gray-400">Loading receivables...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <Link href="/sales">
                <Button variant="ghost" size="sm" data-testid="button-back">
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Who Owes Me</h1>
                <div className="text-sm text-gray-600 dark:text-gray-400">Manage customer payments</div>
              </div>
            </div>
          </div>
          
          {/* Summary Stats */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <Card className="p-3">
              <div className="flex items-center space-x-2">
                <DollarSign className="w-4 h-4 text-green-600" />
                <div>
                  <div className="text-lg font-bold text-gray-900 dark:text-white">GH₵{totalOwed.toFixed(2)}</div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">Total Owed</div>
                </div>
              </div>
            </Card>
            <Card className="p-3">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <div>
                  <div className="text-lg font-bold text-gray-900 dark:text-white">{overdueCount}</div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">Overdue</div>
                </div>
              </div>
            </Card>
          </div>
          
          {/* Search and Filter */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search by name or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search"
              />
            </div>
            
            <div className="flex gap-2">
              <Button
                variant={filterStatus === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterStatus("all")}
                data-testid="filter-all"
              >
                All
              </Button>
              <Button
                variant={filterStatus === "current" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterStatus("current")}
                data-testid="filter-current"
              >
                Current
              </Button>
              <Button
                variant={filterStatus === "overdue" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterStatus("overdue")}
                data-testid="filter-overdue"
              >
                Overdue
              </Button>
              <Button
                variant={filterStatus === "critical" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterStatus("critical")}
                data-testid="filter-critical"
              >
                Critical
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Receivables List */}
      <div className="max-w-2xl mx-auto p-4">
        {filteredReceivables.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <div className="text-gray-500 dark:text-gray-400">
                {receivables.length === 0 ? "No outstanding payments" : "No receivables match your search"}
              </div>
              <Link href="/seller-record-sale-enhanced">
                <Button className="mt-4" data-testid="button-make-sale">
                  Record a sale
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredReceivables.map((receivable) => (
              <Card key={receivable.id} className="hover:shadow-md transition-shadow" data-testid={`card-receivable-${receivable.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-10 h-10">
                        <AvatarFallback className="text-sm font-medium">
                          {getCustomerInitials(receivable.customerName)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white" data-testid={`text-name-${receivable.id}`}>
                          {receivable.customerName}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center gap-1" data-testid={`text-phone-${receivable.id}`}>
                          <Phone className="w-3 h-3" />
                          {receivable.customerPhone}
                        </div>
                        {receivable.daysOverdue > 0 && (
                          <div className="text-xs text-red-600 flex items-center gap-1 mt-1">
                            <Clock className="w-3 h-3" />
                            {receivable.daysOverdue} days overdue
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-right space-y-2">
                      <div className="text-lg font-bold text-gray-900 dark:text-white" data-testid={`text-amount-${receivable.id}`}>
                        GH₵{receivable.amount.toFixed(2)}
                      </div>
                      <Badge className={getStatusColor(receivable.status)} data-testid={`badge-status-${receivable.id}`}>
                        {receivable.status}
                      </Badge>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex gap-2 mt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      data-testid={`button-remind-${receivable.id}`}
                    >
                      <MessageSquare className="w-3 h-3 mr-1" />
                      Remind
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      data-testid={`button-details-${receivable.id}`}
                    >
                      <Calendar className="w-3 h-3 mr-1" />
                      Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}