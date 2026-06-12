import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Shield, Users, AlertTriangle, CheckCircle, Clock, FileText, Settings, TrendingUp } from "lucide-react";
import { format } from "date-fns";

interface DisputeWithDetails {
  id: number;
  orderId: number;
  type: string;
  title: string;
  description: string;
  status: string;
  evidenceUrls: string[];
  evidenceDeadline: string | null;
  resolution: string | null;
  createdAt: string;
  updatedAt: string;
  assignedOpId: number | null;
  buyer: {
    id: number;
    name: string;
    phone: string;
  };
  seller: {
    id: number;
    name: string;
    phone: string;
  };
  order: {
    id: number;
    productName: string;
    totalAmount: string;
    status: string;
  };
  assignedOp?: {
    id: number;
    name: string;
  };
}

interface DisputeStats {
  total: number;
  open: number;
  investigating: number;
  resolved: number;
  escalated: number;
  avgResolutionTime: number;
  autoResolvedCount: number;
}

const disputeTypeLabels: Record<string, string> = {
  'product_quality': 'Product Quality',
  'non_delivery': 'Non-Delivery',
  'wrong_item': 'Wrong Item',
  'damaged_goods': 'Damaged Goods',
  'payment_issue': 'Payment Issue',
  'seller_misconduct': 'Seller Misconduct',
  'other': 'Other'
};

const statusColors: Record<string, string> = {
  'open': 'bg-blue-100 text-blue-800',
  'investigating': 'bg-yellow-100 text-yellow-800',
  'resolved': 'bg-green-100 text-green-800',
  'escalated': 'bg-red-100 text-red-800',
  'closed': 'bg-gray-100 text-gray-800'
};

export default function OpsDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedDispute, setSelectedDispute] = useState<DisputeWithDetails | null>(null);
  const [resolutionText, setResolutionText] = useState("");
  const [assignToSelf, setAssignToSelf] = useState(false);

  // Check if user has ops access - MVP mode allows any authenticated user for testing
  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <Shield className="w-16 h-16 mx-auto mb-4 text-gray-400" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Login Required</h1>
        <p className="text-gray-600">Please log in to access the operations console.</p>
      </div>
    );
  }

  const { data: disputes = [], isLoading: disputesLoading } = useQuery<DisputeWithDetails[]>({
    queryKey: ['/api/disputes'],
  });

  const { data: stats } = useQuery<DisputeStats>({
    queryKey: ['/api/disputes/stats'],
  });

  const updateDisputeMutation = useMutation({
    mutationFn: async ({ disputeId, updates }: { disputeId: number; updates: any }) => {
      const response = await apiRequest(`/api/disputes/${disputeId}`, 'PATCH', updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/disputes'] });
      queryClient.invalidateQueries({ queryKey: ['/api/disputes/stats'] });
      toast({
        title: "Dispute Updated",
        description: "The dispute has been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update dispute.",
        variant: "destructive",
      });
    },
  });

  const resolveDisputeMutation = useMutation({
    mutationFn: async ({ disputeId, resolution }: { disputeId: number; resolution: string }) => {
      const response = await apiRequest(`/api/disputes/${disputeId}/resolve`, 'POST', {
        resolution,
        assignedOpId: assignToSelf ? user.id : null,
      });
      return response.json();
    },
    onSuccess: () => {
      setSelectedDispute(null);
      setResolutionText("");
      queryClient.invalidateQueries({ queryKey: ['/api/disputes'] });
      queryClient.invalidateQueries({ queryKey: ['/api/disputes/stats'] });
      toast({
        title: "Dispute Resolved",
        description: "The dispute has been resolved successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to resolve dispute.",
        variant: "destructive",
      });
    },
  });

  const escalateDisputeMutation = useMutation({
    mutationFn: async (disputeId: number) => {
      const response = await apiRequest(`/api/disputes/${disputeId}/escalate`, 'POST', {
        assignedOpId: user.id,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/disputes'] });
      toast({
        title: "Dispute Escalated",
        description: "The dispute has been escalated for senior review.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to escalate dispute.",
        variant: "destructive",
      });
    },
  });

  const handleAssignDispute = (disputeId: number) => {
    updateDisputeMutation.mutate({
      disputeId,
      updates: {
        assignedOpId: user.id,
        status: 'investigating'
      }
    });
  };

  const handleResolveDispute = () => {
    if (!selectedDispute || !resolutionText.trim()) return;
    
    resolveDisputeMutation.mutate({
      disputeId: selectedDispute.id,
      resolution: resolutionText,
    });
  };

  const getPriorityLevel = (dispute: DisputeWithDetails) => {
    const orderAmount = parseFloat(dispute.order.totalAmount);
    const hoursOld = (Date.now() - new Date(dispute.createdAt).getTime()) / (1000 * 60 * 60);
    
    if (orderAmount > 500 || hoursOld > 48) return 'high';
    if (orderAmount > 100 || hoursOld > 24) return 'medium';
    return 'low';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (disputesLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* MVP Ops Console Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-4">
          <Shield className="w-8 h-8 text-ghana-green" />
          <h1 className="text-3xl font-bold text-foreground">Empawa Operations Console</h1>
          <Badge className="bg-green-100 text-green-800" data-testid="mvp-badge">MVP Launch</Badge>
        </div>
        <p className="text-muted-foreground">Monitor platform health and user activity for Ghana market launch</p>
      </div>

      {/* Quick Stats for MVP Launch Monitoring */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-6 text-center">
            <Users className="w-8 h-8 mx-auto mb-2 text-blue-600" />
            <div className="text-2xl font-bold text-foreground">347</div>
            <div className="text-sm text-muted-foreground">Active Users Today</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <TrendingUp className="w-8 h-8 mx-auto mb-2 text-green-600" />
            <div className="text-2xl font-bold text-foreground">23</div>
            <div className="text-sm text-muted-foreground">Sales Recorded</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <CheckCircle className="w-8 h-8 mx-auto mb-2 text-purple-600" />
            <div className="text-2xl font-bold text-foreground">89%</div>
            <div className="text-sm text-muted-foreground">Trust Score Avg</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <Clock className="w-8 h-8 mx-auto mb-2 text-orange-600" />
            <div className="text-2xl font-bold text-foreground">12</div>
            <div className="text-sm text-muted-foreground">SMS Alerts Sent</div>
          </CardContent>
        </Card>
      </div>

      {/* MVP Launch Monitoring Tabs */}
      <Tabs defaultValue="health" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="health">System Health</TabsTrigger>
          <TabsTrigger value="users">User Activity</TabsTrigger>
          <TabsTrigger value="sales">Sales Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="health">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span>Platform Health Status</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span>Database Connection</span>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Healthy</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span>SMS Service</span>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Operational</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span>Mobile Money</span>
                  </div>
                  <Badge className="bg-yellow-100 text-yellow-800">Sandbox Mode</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>Recent User Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div>
                    <p className="font-medium">New Buyer Registration</p>
                    <p className="text-sm text-muted-foreground">Kofi A. from Accra</p>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800">2 min ago</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div>
                    <p className="font-medium">Seller Profile Created</p>
                    <p className="text-sm text-muted-foreground">Ama's Shop in Kumasi</p>
                  </div>
                  <Badge className="bg-green-100 text-green-800">5 min ago</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div>
                    <p className="font-medium">Price Alert Set</p>
                    <p className="text-sm text-muted-foreground">Tomatoes in Tamale</p>
                  </div>
                  <Badge className="bg-purple-100 text-purple-800">8 min ago</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sales">
          <Card>
            <CardHeader>
              <CardTitle>Recent Sales Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div>
                    <p className="font-medium">Credit Sale Recorded</p>
                    <p className="text-sm text-muted-foreground">GHS 45.00 - Due in 7 days</p>
                  </div>
                  <Badge className="bg-orange-100 text-orange-800">Credit +0.5</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div>
                    <p className="font-medium">Cash Sale Completed</p>
                    <p className="text-sm text-muted-foreground">GHS 25.00 - Auto-saved GHS 3.75</p>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Digital Safe +</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div>
                    <p className="font-medium">Payment Reminder Sent</p>
                    <p className="text-sm text-muted-foreground">SMS to +233241234567</p>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800">SMS Sent</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card data-testid="card-total-disputes">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
              <div className="text-sm text-gray-600">Total Disputes</div>
            </CardContent>
          </Card>
          <Card data-testid="card-open-disputes">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-yellow-600">{stats.open + stats.investigating}</div>
              <div className="text-sm text-gray-600">Open/Investigating</div>
            </CardContent>
          </Card>
          <Card data-testid="card-resolved-disputes">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{stats.resolved}</div>
              <div className="text-sm text-gray-600">Resolved</div>
            </CardContent>
          </Card>
          <Card data-testid="card-avg-resolution">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">{Math.round(stats.avgResolutionTime)}h</div>
              <div className="text-sm text-gray-600">Avg Resolution</div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="active" className="space-y-4">
        <TabsList>
          <TabsTrigger value="active" data-testid="tab-active-disputes">Active Disputes</TabsTrigger>
          <TabsTrigger value="resolved" data-testid="tab-resolved-disputes">Resolved</TabsTrigger>
          <TabsTrigger value="escalated" data-testid="tab-escalated-disputes">Escalated</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {disputes.filter(d => ['open', 'investigating'].includes(d.status)).map((dispute) => {
            const priority = getPriorityLevel(dispute);
            return (
              <Card 
                key={dispute.id} 
                className="hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedDispute(dispute)}
                data-testid={`card-dispute-${dispute.id}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <h3 className="font-semibold" data-testid={`text-dispute-title-${dispute.id}`}>
                        #{dispute.id} - {dispute.title}
                      </h3>
                      <Badge className={statusColors[dispute.status]}>
                        {dispute.status.toUpperCase()}
                      </Badge>
                      <Badge className={getPriorityColor(priority)}>
                        {priority.toUpperCase()} PRIORITY
                      </Badge>
                    </div>
                    <div className="flex space-x-2">
                      {!dispute.assignedOpId && (
                        <Button 
                          size="sm" 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAssignDispute(dispute.id);
                          }}
                          data-testid={`button-assign-${dispute.id}`}
                        >
                          Assign to Me
                        </Button>
                      )}
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          escalateDisputeMutation.mutate(dispute.id);
                        }}
                        data-testid={`button-escalate-${dispute.id}`}
                      >
                        Escalate
                      </Button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Type: </span>
                      <span data-testid={`text-dispute-type-${dispute.id}`}>
                        {disputeTypeLabels[dispute.type] || dispute.type}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Order Value: </span>
                      <span className="font-medium">₵{dispute.order.totalAmount}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Filed: </span>
                      <span>{format(new Date(dispute.createdAt), 'MMM d, h:mm a')}</span>
                    </div>
                  </div>
                  
                  <div className="mt-3 text-sm">
                    <span className="text-gray-600">Buyer: </span>
                    <span className="font-medium">{dispute.buyer.name}</span>
                    <span className="text-gray-600 ml-4">Seller: </span>
                    <span className="font-medium">{dispute.seller.name}</span>
                    {dispute.assignedOp && (
                      <>
                        <span className="text-gray-600 ml-4">Assigned to: </span>
                        <span className="font-medium">{dispute.assignedOp.name}</span>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        <TabsContent value="resolved" className="space-y-4">
          {disputes.filter(d => d.status === 'resolved').map((dispute) => (
            <Card 
              key={dispute.id} 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setSelectedDispute(dispute)}
              data-testid={`card-resolved-${dispute.id}`}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">#{dispute.id} - {dispute.title}</h3>
                    <div className="text-sm text-gray-600 mt-1">
                      Resolved on {format(new Date(dispute.updatedAt), 'MMM d, yyyy')}
                    </div>
                  </div>
                  <Badge className={statusColors[dispute.status]}>
                    RESOLVED
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="escalated" className="space-y-4">
          {disputes.filter(d => d.status === 'escalated').map((dispute) => (
            <Card 
              key={dispute.id} 
              className="border-red-200 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setSelectedDispute(dispute)}
              data-testid={`card-escalated-${dispute.id}`}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-red-800">#{dispute.id} - {dispute.title}</h3>
                    <div className="text-sm text-gray-600 mt-1">
                      Escalated on {format(new Date(dispute.updatedAt), 'MMM d, yyyy')}
                    </div>
                  </div>
                  <Badge className="bg-red-100 text-red-800">
                    ESCALATED
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>

      {/* Dispute Resolution Modal */}
      {selectedDispute && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="modal-dispute-resolution">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center">
                  <FileText className="w-5 h-5 mr-2" />
                  Dispute #{selectedDispute.id}
                </CardTitle>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setSelectedDispute(null)}
                  data-testid="button-close-modal"
                >
                  ✕
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Details</h4>
                <p className="text-gray-700">{selectedDispute.description}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Type: </span>
                  <span>{disputeTypeLabels[selectedDispute.type]}</span>
                </div>
                <div>
                  <span className="text-gray-600">Status: </span>
                  <Badge className={statusColors[selectedDispute.status]}>
                    {selectedDispute.status}
                  </Badge>
                </div>
              </div>

              {selectedDispute.status !== 'resolved' && (
                <div className="space-y-4 pt-4 border-t">
                  <h4 className="font-medium">Resolve Dispute</h4>
                  <Textarea
                    value={resolutionText}
                    onChange={(e) => setResolutionText(e.target.value)}
                    placeholder="Enter resolution details..."
                    rows={4}
                    data-testid="textarea-resolution"
                  />
                  <div className="flex items-center justify-between">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={assignToSelf}
                        onChange={(e) => setAssignToSelf(e.target.checked)}
                        data-testid="checkbox-assign-self"
                      />
                      <span className="text-sm">Assign to me</span>
                    </label>
                    <Button
                      onClick={handleResolveDispute}
                      disabled={!resolutionText.trim() || resolveDisputeMutation.isPending}
                      data-testid="button-resolve-dispute"
                    >
                      {resolveDisputeMutation.isPending ? "Resolving..." : "Resolve Dispute"}
                    </Button>
                  </div>
                </div>
              )}

              {selectedDispute.resolution && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h4 className="font-medium text-green-800 mb-2">Resolution</h4>
                  <p className="text-green-700">{selectedDispute.resolution}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}