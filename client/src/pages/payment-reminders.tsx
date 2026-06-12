import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Clock, 
  AlertTriangle, 
  MessageCircle, 
  Calendar,
  Phone,
  DollarSign,
  Bell,
  CheckCircle,
  User
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { authenticatedApiRequest } from "@/hooks/use-auth";

interface PaymentReminder {
  id: number;
  counterpartyName: string;
  counterpartyPhone: string | null;
  amount: string;
  dueDate: string;
  description: string | null;
  daysPastDue?: number;
  daysUntilDue?: number;
}

interface PaymentReminders {
  upcoming: PaymentReminder[];
  overdue: PaymentReminder[];
}

export default function PaymentReminders() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch payment reminders (Priority 2: Automated Reminders)
  const { data: reminders, isLoading } = useQuery<PaymentReminders>({
    queryKey: ['/api/ledger/reminders'],
    enabled: !!user && user.role === 'seller'
  });

  // Send reminder SMS mutation
  const sendReminderMutation = useMutation({
    mutationFn: async (reminder: PaymentReminder) => {
      return apiRequest('/api/sms/payment-reminder', 'POST', {
        ledgerEntryId: reminder.id,
        reminderType: reminder.daysUntilDue !== undefined ? reminder.daysUntilDue : undefined
      });
    },
    onSuccess: (data, variables) => {
      toast({
        title: "SMS Sent Successfully! 📱",
        description: `Reminder sent to ${variables.counterpartyName}`,
        duration: 5000
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Send SMS ❌",
        description: error.message || "Please try again.",
        variant: "destructive",
        duration: 3000
      });
    }
  });

  // Bulk send reminders mutation
  const bulkSendMutation = useMutation({
    mutationFn: async (reminderType: 'upcoming' | 'overdue') => {
      return authenticatedApiRequest('POST', '/api/sms/bulk-reminders', {
        reminderType
      });
    },
    onSuccess: (data: any) => {
      toast({
        title: "Bulk SMS Sent Successfully! 📱",
        description: `Sent ${data.sent} reminders (Cost: GHS ${data.totalCost})`,
        duration: 5000
      });
      queryClient.invalidateQueries({ queryKey: ['/api/ledger/reminders'] });
    },
    onError: (error: any) => {
      toast({
        title: "Bulk SMS Failed ❌",
        description: error.message || "Please try again.",
        variant: "destructive"
      });
    }
  });

  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <Bell className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Seller Only</h2>
          <p className="text-gray-600 dark:text-gray-400">Payment reminders are only available for sellers</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-ghana-green border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading payment reminders...</p>
        </div>
      </div>
    );
  }

  const formatDaysInfo = (reminder: PaymentReminder) => {
    if (reminder.daysPastDue) {
      return `${reminder.daysPastDue} days overdue`;
    } else if (reminder.daysUntilDue) {
      return `Due in ${reminder.daysUntilDue} days`;
    }
    return 'Due date unknown';
  };

  const ReminderCard = ({ reminder, isOverdue }: { reminder: PaymentReminder; isOverdue: boolean }) => (
    <Card className={`hover:shadow-md transition-shadow ${isOverdue ? 'border-red-200 dark:border-red-800' : 'border-yellow-200 dark:border-yellow-800'}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                isOverdue ? 'bg-red-100 dark:bg-red-900' : 'bg-yellow-100 dark:bg-yellow-900'
              }`}>
                <User className={`w-5 h-5 ${isOverdue ? 'text-red-600' : 'text-yellow-600'}`} />
              </div>
              {isOverdue && (
                <AlertTriangle className="absolute -top-1 -right-1 w-4 h-4 text-red-500 bg-white rounded-full p-0.5" />
              )}
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white" data-testid={`customer-${reminder.id}`}>
                {reminder.counterpartyName}
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {reminder.counterpartyPhone || 'No phone number'}
              </p>
            </div>
          </div>
          
          <Badge className={isOverdue ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}>
            {isOverdue ? 'Overdue' : 'Due Soon'}
          </Badge>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Amount:</span>
            <span className="font-bold text-lg">GHS {parseFloat(reminder.amount).toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Due Date:</span>
            <span className="text-sm font-medium">
              {new Date(reminder.dueDate).toLocaleDateString()}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Status:</span>
            <span className={`text-sm font-medium ${isOverdue ? 'text-red-600' : 'text-yellow-600'}`}>
              {formatDaysInfo(reminder)}
            </span>
          </div>
          {reminder.description && (
            <div className="mt-2">
              <p className="text-sm text-gray-600 dark:text-gray-400 italic">
                "{reminder.description}"
              </p>
            </div>
          )}
        </div>

        <div className="flex space-x-2">
          {reminder.counterpartyPhone && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => sendReminderMutation.mutate(reminder)}
              disabled={sendReminderMutation.isPending}
              className="flex-1"
              data-testid={`send-reminder-${reminder.id}`}
            >
              {sendReminderMutation.isPending ? (
                <>
                  <div className="animate-spin w-3 h-3 mr-1 border border-gray-400 border-t-transparent rounded-full"></div>
                  Sending...
                </>
              ) : (
                <>
                  <MessageCircle className="w-3 h-3 mr-1" />
                  Send Reminder
                </>
              )}
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={() => window.open(`tel:${reminder.counterpartyPhone}`, '_self')}
            disabled={!reminder.counterpartyPhone}
            data-testid={`call-customer-${reminder.id}`}
          >
            <Phone className="w-3 h-3 mr-1" />
            Call
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 pb-nav" data-testid="payment-reminders-page">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-3 mb-2">
            <Bell className="w-6 h-6 text-ghana-green" />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Payment Reminders
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your credit sales and send payment reminders to customers
          </p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card className="border-red-200 dark:border-red-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <span>Overdue Payments</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {reminders?.overdue.length || 0}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Total: GHS {reminders?.overdue.reduce((sum, r) => sum + parseFloat(r.amount), 0).toFixed(2) || '0.00'}
              </p>
            </CardContent>
          </Card>

          <Card className="border-yellow-200 dark:border-yellow-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center space-x-2">
                <Clock className="w-4 h-4 text-yellow-500" />
                <span>Due Soon</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {reminders?.upcoming.length || 0}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Total: GHS {reminders?.upcoming.reduce((sum, r) => sum + parseFloat(r.amount), 0).toFixed(2) || '0.00'}
              </p>
            </CardContent>
          </Card>

          <Card className="border-green-200 dark:border-green-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Automation Active</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                ON
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                SMS reminders enabled
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Reminders Tabs */}
        <Tabs defaultValue="overdue" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="overdue" className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Overdue ({reminders?.overdue.length || 0})</span>
            </TabsTrigger>
            <TabsTrigger value="upcoming" className="flex items-center space-x-2">
              <Clock className="w-4 h-4" />
              <span>Due Soon ({reminders?.upcoming.length || 0})</span>
            </TabsTrigger>
          </TabsList>

          {/* Overdue Tab */}
          <TabsContent value="overdue" className="space-y-4">
            {reminders?.overdue.length ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {reminders.overdue.map((reminder) => (
                  <ReminderCard key={reminder.id} reminder={reminder} isOverdue={true} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Overdue Payments!</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Great job! All your customers are paying on time.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Upcoming Tab */}
          <TabsContent value="upcoming" className="space-y-4">
            {reminders?.upcoming.length ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {reminders.upcoming.map((reminder) => (
                  <ReminderCard key={reminder.id} reminder={reminder} isOverdue={false} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Upcoming Payments</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    No payments are due in the next 3 days.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {/* Help Text */}
        <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
            💡 How Automated Reminders Work
          </h4>
          <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
            <li>• Customers get SMS reminders 3 days before payment due date</li>
            <li>• Reminders are sent on the due date if payment hasn't been received</li>
            <li>• Overdue notices are sent 1 day after missed payments</li>
            <li>• All payment behavior is tracked for credit score updates</li>
          </ul>
        </div>
      </div>
    </div>
  );
}