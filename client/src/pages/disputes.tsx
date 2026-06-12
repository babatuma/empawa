import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { FileText, MessageSquare, Clock, CheckCircle, AlertTriangle, Shield } from "lucide-react";
import { format } from "date-fns";
import { DisputeForm } from "../components/dispute-form";
import { DisputeMessages } from "../components/dispute-messages";

interface Dispute {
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
}

const disputeTypeLabels: Record<string, string> = {
  'product_quality': 'Product Quality Issue',
  'non_delivery': 'Non-Delivery',
  'wrong_item': 'Wrong Item Sent',
  'damaged_goods': 'Damaged Goods',
  'payment_issue': 'Payment Issue',
  'seller_misconduct': 'Seller Misconduct',
  'other': 'Other Issue'
};

const statusColors: Record<string, string> = {
  'open': 'bg-blue-100 text-blue-800',
  'investigating': 'bg-yellow-100 text-yellow-800',
  'resolved': 'bg-green-100 text-green-800',
  'escalated': 'bg-red-100 text-red-800',
  'closed': 'bg-gray-100 text-gray-800'
};

const statusIcons: Record<string, any> = {
  'open': AlertTriangle,
  'investigating': Clock,
  'resolved': CheckCircle,
  'escalated': Shield,
  'closed': FileText
};

export default function DisputesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedDispute, setSelectedDispute] = useState<Dispute | null>(null);
  const [showDisputeForm, setShowDisputeForm] = useState(false);

  const { data: disputes = [], isLoading } = useQuery<Dispute[]>({
    queryKey: ['/api/disputes'],
    enabled: !!user,
  });

  const { data: selectedDisputeDetails } = useQuery<Dispute>({
    queryKey: ['/api/disputes', selectedDispute?.id],
    enabled: !!selectedDispute,
  });

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-gray-600">Please log in to view your disputes.</p>
      </div>
    );
  }

  if (isLoading) {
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

  if (selectedDispute) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-6">
          <Button 
            variant="outline" 
            onClick={() => setSelectedDispute(null)}
            data-testid="button-back-disputes"
          >
            ← Back to Disputes
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Dispute Details */}
          <div className="md:col-span-2">
            <Card data-testid="card-dispute-details">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl">
                    {disputeTypeLabels[selectedDispute.type] || selectedDispute.type}
                  </CardTitle>
                  <Badge className={statusColors[selectedDispute.status] || 'bg-gray-100 text-gray-800'}>
                    {selectedDispute.status.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600">
                  Dispute #{selectedDispute.id} • Filed {format(new Date(selectedDispute.createdAt), 'MMM d, yyyy')}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2" data-testid="text-dispute-title">Issue: {selectedDispute.title}</h4>
                  <p className="text-gray-700" data-testid="text-dispute-description">{selectedDispute.description}</p>
                </div>

                {selectedDispute.evidenceUrls.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Evidence</h4>
                    <div className="space-y-2">
                      {selectedDispute.evidenceUrls.map((url, index) => (
                        <a 
                          key={index}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline block"
                          data-testid={`link-evidence-${index}`}
                        >
                          Evidence {index + 1}
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {selectedDispute.evidenceDeadline && (
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800">
                      <Clock className="w-4 h-4 inline mr-1" />
                      Evidence deadline: {format(new Date(selectedDispute.evidenceDeadline), 'MMM d, yyyy h:mm a')}
                    </p>
                  </div>
                )}

                {selectedDispute.resolution && (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <h4 className="font-medium text-green-800 mb-2">Resolution</h4>
                    <p className="text-green-700" data-testid="text-dispute-resolution">{selectedDispute.resolution}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Order Details */}
          <div>
            <Card data-testid="card-order-details">
              <CardHeader>
                <CardTitle className="text-lg">Order Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Product</p>
                  <p className="font-medium" data-testid="text-order-product">{selectedDispute.order.productName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Amount</p>
                  <p className="font-medium" data-testid="text-order-amount">₵{selectedDispute.order.totalAmount}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Order Status</p>
                  <Badge variant="outline" data-testid="badge-order-status">
                    {selectedDispute.order.status}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-gray-600">
                    {user.role === 'buyer' ? 'Seller' : 'Buyer'}
                  </p>
                  <p className="font-medium" data-testid="text-other-party">
                    {user.role === 'buyer' ? selectedDispute.seller.name : selectedDispute.buyer.name}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Messages */}
        <div className="mt-6">
          <DisputeMessages disputeId={selectedDispute.id} />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold" data-testid="heading-disputes">My Disputes</h1>
        {user.role === 'buyer' && (
          <Button 
            onClick={() => setShowDisputeForm(true)}
            data-testid="button-file-dispute"
          >
            <FileText className="w-4 h-4 mr-2" />
            File Dispute
          </Button>
        )}
      </div>

      {showDisputeForm && (
        <DisputeForm 
          onSuccess={() => {
            setShowDisputeForm(false);
            queryClient.invalidateQueries({ queryKey: ['/api/disputes'] });
            toast({
              title: "Dispute Filed",
              description: "Your dispute has been submitted successfully.",
            });
          }}
          onCancel={() => setShowDisputeForm(false)}
        />
      )}

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all" data-testid="tab-all-disputes">All Disputes</TabsTrigger>
          <TabsTrigger value="open" data-testid="tab-open-disputes">Open</TabsTrigger>
          <TabsTrigger value="resolved" data-testid="tab-resolved-disputes">Resolved</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {disputes.length === 0 ? (
            <Card data-testid="card-no-disputes">
              <CardContent className="py-8 text-center text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p>No disputes found.</p>
                {user.role === 'buyer' && (
                  <p className="text-sm mt-2">If you have an issue with an order, you can file a dispute.</p>
                )}
              </CardContent>
            </Card>
          ) : (
            disputes.map((dispute) => {
              const StatusIcon = statusIcons[dispute.status] || FileText;
              return (
                <Card 
                  key={dispute.id} 
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelectedDispute(dispute)}
                  data-testid={`card-dispute-${dispute.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <StatusIcon className="w-4 h-4 text-gray-500" />
                        <h3 className="font-medium" data-testid={`text-dispute-title-${dispute.id}`}>
                          {dispute.title}
                        </h3>
                      </div>
                      <Badge className={statusColors[dispute.status] || 'bg-gray-100 text-gray-800'}>
                        {dispute.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span data-testid={`text-dispute-type-${dispute.id}`}>
                        {disputeTypeLabels[dispute.type] || dispute.type}
                      </span>
                      <span data-testid={`text-dispute-date-${dispute.id}`}>
                        {format(new Date(dispute.createdAt), 'MMM d, yyyy')}
                      </span>
                    </div>
                    <div className="mt-2 text-sm">
                      <span className="text-gray-600">Order: </span>
                      <span className="font-medium" data-testid={`text-dispute-product-${dispute.id}`}>
                        {dispute.order.productName}
                      </span>
                      <span className="text-gray-600 ml-2">₵{dispute.order.totalAmount}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>

        <TabsContent value="open" className="space-y-4">
          {disputes.filter(d => ['open', 'investigating', 'escalated'].includes(d.status)).map((dispute) => {
            const StatusIcon = statusIcons[dispute.status] || FileText;
            return (
              <Card 
                key={dispute.id} 
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setSelectedDispute(dispute)}
                data-testid={`card-dispute-${dispute.id}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <StatusIcon className="w-4 h-4 text-gray-500" />
                      <h3 className="font-medium">{dispute.title}</h3>
                    </div>
                    <Badge className={statusColors[dispute.status]}>
                      {dispute.status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>{disputeTypeLabels[dispute.type] || dispute.type}</span>
                    <span>{format(new Date(dispute.createdAt), 'MMM d, yyyy')}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        <TabsContent value="resolved" className="space-y-4">
          {disputes.filter(d => ['resolved', 'closed'].includes(d.status)).map((dispute) => {
            const StatusIcon = statusIcons[dispute.status] || FileText;
            return (
              <Card 
                key={dispute.id} 
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setSelectedDispute(dispute)}
                data-testid={`card-dispute-${dispute.id}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <StatusIcon className="w-4 h-4 text-gray-500" />
                      <h3 className="font-medium">{dispute.title}</h3>
                    </div>
                    <Badge className={statusColors[dispute.status]}>
                      {dispute.status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>{disputeTypeLabels[dispute.type] || dispute.type}</span>
                    <span>{format(new Date(dispute.createdAt), 'MMM d, yyyy')}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>
      </Tabs>
    </div>
  );
}