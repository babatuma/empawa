import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { 
  Plus, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Clock,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  CreditCard,
  Banknote,
  Target,
  BarChart3
} from "lucide-react";

export default function Sales() {
  const { user } = useAuth();

  // Mock sales data - replace with real API call
  const { data: salesStats } = useQuery({
    queryKey: ['/api/seller/stats'],
    queryFn: () => Promise.resolve({
      totalSales: 1247.50,
      todaySales: 156.75,
      creditOwed: 340.75,
      overdueAmount: 85.50,
      totalCustomers: 45,
      onTimePayments: 12,
      overduePayments: 3
    }),
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto space-y-6">
        
        {/* Header */}
        <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0 rounded-none md:rounded-b-xl">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                <DollarSign className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Sales Hub</h1>
                <p className="text-green-100">Track sales & payments</p>
              </div>
            </div>
            
            {/* Today's Performance */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/20">
              <div>
                <div className="text-lg font-bold">GH₵{salesStats?.todaySales?.toFixed(2) || '0.00'}</div>
                <div className="text-xs text-green-100">Today's Sales</div>
              </div>
              <div>
                <div className="text-lg font-bold">GH₵{salesStats?.creditOwed?.toFixed(2) || '0.00'}</div>
                <div className="text-xs text-green-100">Owed to Me</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Plus className="w-5 h-5" />
              <span>Quick Actions</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/record-sale">
              <Button className="w-full bg-green-500 hover:bg-green-600" data-testid="button-record-sale">
                <Plus className="w-4 h-4 mr-2" />
                Record New Sale
              </Button>
            </Link>
            
            <div className="grid grid-cols-2 gap-3">
              <Link href="/record-sale?type=cash">
                <Button variant="outline" className="w-full" data-testid="button-cash-sale">
                  <Banknote className="w-4 h-4 mr-2" />
                  Cash Sale
                </Button>
              </Link>
              <Link href="/record-sale?type=credit">
                <Button variant="outline" className="w-full" data-testid="button-credit-sale">
                  <CreditCard className="w-4 h-4 mr-2" />
                  Credit Sale
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Sales Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5" />
              <span>Sales Reports</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/sales/history">
              <Button variant="outline" className="w-full" data-testid="button-view-sales-history">
                <BarChart3 className="w-4 h-4 mr-2" />
                View Sales History
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Receivables Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5" />
                <span>Who Owes Me</span>
              </div>
              <Link href="/receivables">
                <Button variant="ghost" size="sm" data-testid="link-view-all">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-lg font-bold text-green-600">{salesStats?.onTimePayments || 0}</div>
                <div className="text-xs text-gray-600">On Time</div>
              </div>
              <div>
                <div className="text-lg font-bold text-yellow-600">{salesStats?.overduePayments || 0}</div>
                <div className="text-xs text-gray-600">Overdue</div>
              </div>
              <div>
                <div className="text-lg font-bold text-red-600">GH₵{salesStats?.overdueAmount?.toFixed(2) || '0.00'}</div>
                <div className="text-xs text-gray-600">At Risk</div>
              </div>
            </div>
            
            <Link href="/receivables">
              <Button variant="outline" className="w-full" data-testid="button-manage-receivables">
                <Target className="w-4 h-4 mr-2" />
                Manage Receivables
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Sales Analytics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <span>Sales Performance</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">Total Revenue</span>
              <span className="font-bold">GH₵{salesStats?.totalSales?.toFixed(2) || '0.00'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Total Customers</span>
              <span className="font-bold">{salesStats?.totalCustomers || 0}</span>
            </div>
            
            <Link href="/analytics">
              <Button variant="outline" className="w-full" data-testid="button-view-analytics">
                <TrendingUp className="w-4 h-4 mr-2" />
                View Analytics
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Payment Alerts */}
        {salesStats?.overduePayments && salesStats.overduePayments > 0 && (
          <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <AlertCircle className="w-5 h-5 text-yellow-600" />
                <div>
                  <div className="font-medium text-yellow-800">Payment Reminders</div>
                  <div className="text-sm text-yellow-600">
                    {salesStats.overduePayments} customer{salesStats.overduePayments > 1 ? 's' : ''} have overdue payments
                  </div>
                </div>
              </div>
              <Link href="/receivables?filter=overdue">
                <Button variant="outline" size="sm" className="w-full mt-3" data-testid="button-view-overdue">
                  Send Reminders
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}