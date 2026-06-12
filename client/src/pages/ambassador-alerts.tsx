import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertTriangle, Clock, Phone, MessageSquare, CheckCircle, AlertCircle, User, TrendingDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface Alert {
  id: number;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  isResolved: boolean;
  sellerUserId: number;
  sellerName: string;
  description: string;
  urgencyLevel: string;
  createdAt: string;
  resolvedAt?: string;
  metadata?: any;
}

export default function AmbassadorAlerts() {
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [activeTab, setActiveTab] = useState("critical");
  const [actionNotes, setActionNotes] = useState("");
  const { toast } = useToast();

  // Fetch alerts with real-time updates
  const { data: alerts = [], isLoading } = useQuery<Alert[]>({
    queryKey: ['/api/ambassador/alerts'],
    refetchInterval: 30000, // Refresh every 30 seconds for real-time alerts
  });

  // Resolve alert mutation
  const resolveAlertMutation = useMutation({
    mutationFn: async ({ alertId, action, notes }: { alertId: number; action: string; notes: string }) => {
      return await apiRequest(`/api/ambassador/alerts/${alertId}/resolve`, {
        method: 'PATCH',
        body: { action, notes, status: 'resolved' }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ambassador/alerts'] });
      toast({
        title: "Alert Resolved",
        description: "Alert has been successfully resolved and logged.",
      });
      setSelectedAlert(null);
      setActionNotes("");
    }
  });

  // Filter alerts by severity
  const filterAlerts = (severity: string) => {
    if (severity === "critical") return alerts.filter(a => a.severity === 'critical' && !a.isResolved);
    if (severity === "active") return alerts.filter(a => !a.isResolved && a.severity !== 'critical');
    if (severity === "resolved") return alerts.filter(a => a.isResolved);
    return alerts;
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50';
      case 'high': return 'text-orange-600 bg-orange-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-blue-600 bg-blue-50';
    }
  };

  const getSeverityIcon = (severity: string) => {
    return severity === 'critical' ? AlertTriangle : AlertCircle;
  };

  const handleQuickAction = async (alert: Alert, action: string) => {
    const actionMessages = {
      'call_seller': `Called seller ${alert.sellerName} about ${alert.type}`,
      'send_message': `Sent guidance message to ${alert.sellerName}`,
      'schedule_visit': `Scheduled field visit with ${alert.sellerName}`,
      'escalate': `Escalated ${alert.type} alert for ${alert.sellerName}`
    };

    await resolveAlertMutation.mutateAsync({
      alertId: alert.id,
      action,
      notes: actionMessages[action as keyof typeof actionMessages] || 'Action taken'
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const criticalCount = filterAlerts("critical").length;
  const activeCount = filterAlerts("active").length;

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Alert Summary Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display font-bold text-gray-900">Alert Triage</h1>
            <p className="text-caption text-gray-600 mt-1">Resolve seller issues quickly and effectively</p>
          </div>
          {criticalCount > 0 && (
            <Badge className="bg-red-500 text-white animate-pulse">
              {criticalCount} Critical
            </Badge>
          )}
        </div>
      </div>

      {/* Alert Tabs */}
      <div className="px-4 py-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="critical" className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Critical ({criticalCount})
            </TabsTrigger>
            <TabsTrigger value="active" className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Active ({activeCount})
            </TabsTrigger>
            <TabsTrigger value="resolved" className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Resolved
            </TabsTrigger>
          </TabsList>

          <TabsContent value="critical" className="mt-4 space-y-3">
            {filterAlerts("critical").length === 0 ? (
              <Card>
                <CardContent className="flex items-center justify-center py-8">
                  <div className="text-center">
                    <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
                    <p className="text-title text-gray-600">No critical alerts</p>
                    <p className="text-caption text-gray-500">All sellers are performing well</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              filterAlerts("critical").map((alert) => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  onQuickAction={handleQuickAction}
                  onViewDetails={() => setSelectedAlert(alert)}
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="active" className="mt-4 space-y-3">
            {filterAlerts("active").map((alert) => (
              <AlertCard
                key={alert.id}
                alert={alert}
                onQuickAction={handleQuickAction}
                onViewDetails={() => setSelectedAlert(alert)}
              />
            ))}
          </TabsContent>

          <TabsContent value="resolved" className="mt-4 space-y-3">
            {filterAlerts("resolved").slice(0, 10).map((alert) => (
              <Card key={alert.id} className="opacity-60">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <div>
                        <p className="text-title font-medium">{alert.sellerName}</p>
                        <p className="text-caption text-gray-600">{alert.type}</p>
                      </div>
                    </div>
                    <p className="text-caption text-gray-500">
                      {new Date(alert.resolvedAt!).toLocaleDateString()}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </div>

      {/* Alert Detail Dialog */}
      {selectedAlert && (
        <AlertDetailDialog
          alert={selectedAlert}
          onClose={() => setSelectedAlert(null)}
          onResolve={(action, notes) => {
            resolveAlertMutation.mutate({
              alertId: selectedAlert.id,
              action,
              notes
            });
          }}
          isResolving={resolveAlertMutation.isPending}
        />
      )}
    </div>
  );
}

interface AlertCardProps {
  alert: Alert;
  onQuickAction: (alert: Alert, action: string) => void;
  onViewDetails: () => void;
}

function AlertCard({ alert, onQuickAction, onViewDetails }: AlertCardProps) {
  const SeverityIcon = getSeverityIcon(alert.severity);
  
  return (
    <Card className={`border-l-4 ${alert.severity === 'critical' ? 'border-l-red-500' : 'border-l-orange-500'}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <SeverityIcon className={`w-5 h-5 ${alert.severity === 'critical' ? 'text-red-500' : 'text-orange-500'}`} />
            <div>
              <p className="text-title font-medium">{alert.sellerName}</p>
              <p className="text-caption text-gray-600">{alert.description}</p>
            </div>
          </div>
          <Badge className={getSeverityColor(alert.severity)}>
            {alert.severity}
          </Badge>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <User className="w-4 h-4 text-gray-400" />
          <span className="text-caption text-gray-600">{alert.type}</span>
          <Clock className="w-4 h-4 text-gray-400 ml-2" />
          <span className="text-caption text-gray-600">
            {new Date(alert.createdAt).toLocaleTimeString()}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onQuickAction(alert, 'call_seller')}
            className="flex items-center gap-1"
            data-testid={`button-call-${alert.id}`}
          >
            <Phone className="w-3 h-3" />
            Call
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onQuickAction(alert, 'send_message')}
            className="flex items-center gap-1"
            data-testid={`button-message-${alert.id}`}
          >
            <MessageSquare className="w-3 h-3" />
            Message
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={onViewDetails}
            data-testid={`button-details-${alert.id}`}
          >
            Details
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

interface AlertDetailDialogProps {
  alert: Alert;
  onClose: () => void;
  onResolve: (action: string, notes: string) => void;
  isResolving: boolean;
}

function AlertDetailDialog({ alert, onClose, onResolve, isResolving }: AlertDetailDialogProps) {
  const [notes, setNotes] = useState("");
  const [selectedAction, setSelectedAction] = useState("");

  const actionOptions = [
    { value: 'contacted_seller', label: 'Contacted Seller' },
    { value: 'provided_guidance', label: 'Provided Guidance' },
    { value: 'scheduled_visit', label: 'Scheduled Visit' },
    { value: 'escalated_issue', label: 'Escalated Issue' },
    { value: 'false_alarm', label: 'False Alarm' }
  ];

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            Resolve Alert: {alert.sellerName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <p className="text-title font-medium mb-2">Alert Details</p>
            <p className="text-caption text-gray-600">{alert.description}</p>
            <div className="mt-2 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between text-caption">
                <span>Type: {alert.type}</span>
                <span>Severity: {alert.severity}</span>
              </div>
              <div className="text-caption text-gray-500 mt-1">
                Created: {new Date(alert.createdAt).toLocaleString()}
              </div>
            </div>
          </div>

          <div>
            <p className="text-title font-medium mb-2">Action Taken</p>
            <div className="grid grid-cols-2 gap-2">
              {actionOptions.map((option) => (
                <Button
                  key={option.value}
                  size="sm"
                  variant={selectedAction === option.value ? "default" : "outline"}
                  onClick={() => setSelectedAction(option.value)}
                  data-testid={`button-action-${option.value}`}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-title font-medium mb-2">Resolution Notes</p>
            <Textarea
              placeholder="Describe what you did to resolve this alert..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              data-testid="textarea-resolution-notes"
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={() => onResolve(selectedAction, notes)}
              disabled={!selectedAction || !notes.trim() || isResolving}
              className="flex-1"
              data-testid="button-resolve-alert"
            >
              {isResolving ? "Resolving..." : "Resolve Alert"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function getSeverityColor(severity: string) {
  switch (severity) {
    case 'critical': return 'text-red-600 bg-red-50';
    case 'high': return 'text-orange-600 bg-orange-50';
    case 'medium': return 'text-yellow-600 bg-yellow-50';
    default: return 'text-blue-600 bg-blue-50';
  }
}

function getSeverityIcon(severity: string) {
  return severity === 'critical' ? AlertTriangle : AlertCircle;
}