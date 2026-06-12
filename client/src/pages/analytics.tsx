import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { 
  ArrowLeft, 
  TrendingUp,
  DollarSign,
  Users,
  CreditCard,
  Calendar,
  BarChart3,
  Clock,
  Target,
  AlertCircle,
  CheckCircle,
  Banknote,
  Phone
} from "lucide-react";

interface DailyStats {
  date: string;
  sales: number;
  customers: number;
  revenue: number;
}

interface WeeklyStats {
  weekStart: string;
  totalSales: number;
  totalRevenue: number;
  newCustomers: number;
  repeatCustomers: number;
}

const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-GB', {
    month: 'short',
    day: 'numeric'
  });
};

export default function Analytics() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [timeframe, setTimeframe] = useState<"daily" | "weekly">("daily");

  // Mock analytics data - replace with real API
  const { data: analyticsData } = useQuery({
    queryKey: ['/api/analytics/overview'],
    queryFn: () => Promise.resolve({
      totalRevenue: 2847.50,
      totalSales: 156,
      totalCustomers: 48,
      avgOrderValue: 18.25,
      topProducts: [
        { name: "Rice (25kg)", sales: 23, revenue: 1265.50 },
        { name: "Palm Oil (5L)", sales: 18, revenue: 742.50 },
        { name: "Plantain (bunch)", sales: 31, revenue: 387.50 }
      ],
      paymentMethods: {
        cash: 62,
        mobile_money: 78,
        credit: 16
      },
      creditStats: {
        totalCredit: 456.75,
        overdue: 89.25,
        averagePaymentTime: 4.2
      }
    })
  });

  const { data: dailyStats = [] } = useQuery<DailyStats[]>({
    queryKey: ['/api/analytics/daily'],
    queryFn: () => Promise.resolve([
      { date: "2025-09-16", sales: 12, customers: 8, revenue: 234.50 },
      { date: "2025-09-15", sales: 18, customers: 12, revenue: 367.25 },
      { date: "2025-09-14", sales: 15, customers: 9, revenue: 298.75 },
      { date: "2025-09-13", sales: 21, customers: 14, revenue: 445.00 },
      { date: "2025-09-12", sales: 9, customers: 6, revenue: 187.50 },
      { date: "2025-09-11", sales: 16, customers: 11, revenue: 312.75 },
      { date: "2025-09-10", sales: 13, customers: 9, revenue: 267.25 }
    ])
  });

  const { data: weeklyStats = [] } = useQuery<WeeklyStats[]>({
    queryKey: ['/api/analytics/weekly'],
    queryFn: () => Promise.resolve([
      { weekStart: "2025-09-09", totalSales: 89, totalRevenue: 1634.50, newCustomers: 12, repeatCustomers: 31 },
      { weekStart: "2025-09-02", totalSales: 67, totalRevenue: 1213.00, newCustomers: 8, repeatCustomers: 28 },
      { weekStart: "2025-08-26", totalSales: 74, totalRevenue: 1387.25, newCustomers: 15, repeatCustomers: 24 },
      { weekStart: "2025-08-19", totalSales: 52, totalRevenue: 976.50, newCustomers: 6, repeatCustomers: 22 }
    ])
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto space-y-4">
        
        {/* Header */}
        <Card className="bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0 rounded-none md:rounded-b-xl">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/sales')}
                className="text-white hover:bg-white/20 p-2"
                data-testid="button-back"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold">Sales Analytics</h1>
                <p className="text-blue-100">Performance insights & trends</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mx-auto mb-2">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(analyticsData?.totalRevenue || 0)}
              </div>
              <div className="text-sm text-gray-600">Total Revenue</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mx-auto mb-2">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-blue-600">
                {analyticsData?.totalSales || 0}
              </div>
              <div className="text-sm text-gray-600">Total Sales</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-full mx-auto mb-2">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <div className="text-2xl font-bold text-purple-600">
                {analyticsData?.totalCustomers || 0}
              </div>
              <div className="text-sm text-gray-600">Customers</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center w-12 h-12 bg-orange-100 rounded-full mx-auto mb-2">
                <Target className="w-6 h-6 text-orange-600" />
              </div>
              <div className="text-2xl font-bold text-orange-600">
                {formatCurrency(analyticsData?.avgOrderValue || 0)}
              </div>
              <div className="text-sm text-gray-600">Avg Order</div>
            </CardContent>
          </Card>
        </div>

        {/* Time Period Toggle */}
        <Card>
          <CardContent className="p-4">
            <div className="flex space-x-2">
              <Button
                variant={timeframe === "daily" ? "default" : "outline"}
                size="sm"
                onClick={() => setTimeframe("daily")}
                data-testid="button-daily"
              >
                Daily
              </Button>
              <Button
                variant={timeframe === "weekly" ? "default" : "outline"}
                size="sm"
                onClick={() => setTimeframe("weekly")}
                data-testid="button-weekly"
              >
                Weekly
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Daily/Weekly Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-5 h-5" />
              <span>{timeframe === "daily" ? "Daily" : "Weekly"} Summary</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {timeframe === "daily" ? (
              dailyStats.map((day, index) => (
                <div key={day.date} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded">
                  <div>
                    <div className="font-medium">{formatDate(day.date)}</div>
                    <div className="text-sm text-gray-600">{day.sales} sales • {day.customers} customers</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-green-600">{formatCurrency(day.revenue)}</div>
                    <div className="text-xs text-gray-500">
                      {formatCurrency(day.revenue / day.sales)} avg
                    </div>
                  </div>
                </div>
              ))
            ) : (
              weeklyStats.map((week, index) => (
                <div key={week.weekStart} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded">
                  <div>
                    <div className="font-medium">Week of {formatDate(week.weekStart)}</div>
                    <div className="text-sm text-gray-600">
                      {week.totalSales} sales • {week.newCustomers} new + {week.repeatCustomers} repeat
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-green-600">{formatCurrency(week.totalRevenue)}</div>
                    <div className="text-xs text-gray-500">
                      {formatCurrency(week.totalRevenue / week.totalSales)} avg
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <span>Top Products</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {analyticsData?.topProducts?.map((product, index) => (
              <div key={product.name} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-bold text-blue-600">#{index + 1}</span>
                  </div>
                  <div>
                    <div className="font-medium">{product.name}</div>
                    <div className="text-sm text-gray-600">{product.sales} sales</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold">{formatCurrency(product.revenue)}</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Payment Methods */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CreditCard className="w-5 h-5" />
              <span>Payment Methods</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mx-auto mb-2">
                  <Banknote className="w-6 h-6 text-green-600" />
                </div>
                <div className="text-xl font-bold">{analyticsData?.paymentMethods?.cash || 0}</div>
                <div className="text-xs text-gray-600">Cash</div>
              </div>
              <div>
                <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mx-auto mb-2">
                  <Phone className="w-6 h-6 text-blue-600" />
                </div>
                <div className="text-xl font-bold">{analyticsData?.paymentMethods?.mobile_money || 0}</div>
                <div className="text-xs text-gray-600">MoMo</div>
              </div>
              <div>
                <div className="flex items-center justify-center w-12 h-12 bg-orange-100 rounded-full mx-auto mb-2">
                  <CreditCard className="w-6 h-6 text-orange-600" />
                </div>
                <div className="text-xl font-bold">{analyticsData?.paymentMethods?.credit || 0}</div>
                <div className="text-xs text-gray-600">Credit</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Credit Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5" />
              <span>Credit Performance</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">Total Credit Outstanding</span>
              <span className="font-bold text-orange-600">
                {formatCurrency(analyticsData?.creditStats?.totalCredit || 0)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Overdue Amount</span>
              <span className="font-bold text-red-600">
                {formatCurrency(analyticsData?.creditStats?.overdue || 0)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Avg Payment Time</span>
              <span className="font-bold">
                {analyticsData?.creditStats?.averagePaymentTime || 0} days
              </span>
            </div>
            
            <Link href="/receivables">
              <Button variant="outline" className="w-full mt-3" data-testid="button-manage-credit">
                <CreditCard className="w-4 h-4 mr-2" />
                Manage Credit
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-2 gap-3">
              <Link href="/seller-record-sale-enhanced">
                <Button className="w-full bg-green-500 hover:bg-green-600" data-testid="button-new-sale">
                  <DollarSign className="w-4 h-4 mr-2" />
                  New Sale
                </Button>
              </Link>
              <Link href="/customers">
                <Button variant="outline" className="w-full" data-testid="button-customers">
                  <Users className="w-4 h-4 mr-2" />
                  Customers
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}