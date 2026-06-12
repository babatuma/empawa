import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { X, FileText } from "lucide-react";

interface Order {
  id: number;
  productName: string;
  totalAmount: string;
  status: string;
  sellerId: number;
  createdAt: string;
}

interface DisputeFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

const disputeTypes = [
  { value: 'product_quality', label: 'Product Quality Issue' },
  { value: 'non_delivery', label: 'Non-Delivery' },
  { value: 'wrong_item', label: 'Wrong Item Sent' },
  { value: 'damaged_goods', label: 'Damaged Goods' },
  { value: 'payment_issue', label: 'Payment Issue' },
  { value: 'seller_misconduct', label: 'Seller Misconduct' },
  { value: 'other', label: 'Other Issue' }
];

export function DisputeForm({ onSuccess, onCancel }: DisputeFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    orderId: '',
    type: '',
    title: '',
    description: '',
    evidenceUrls: ['']
  });

  // Get user's orders
  const { data: orders = [], isLoading: ordersLoading } = useQuery<Order[]>({
    queryKey: ['/api/orders/buyer', user?.id],
    enabled: !!user && user.role === 'buyer',
  });

  const createDisputeMutation = useMutation({
    mutationFn: async (disputeData: any) => {
      const response = await apiRequest('/api/disputes', 'POST', disputeData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Dispute Filed",
        description: "Your dispute has been submitted successfully.",
      });
      onSuccess();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to file dispute.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.orderId || !formData.type || !formData.title || !formData.description) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const evidenceUrls = formData.evidenceUrls.filter(url => url.trim());
    
    createDisputeMutation.mutate({
      orderId: parseInt(formData.orderId),
      type: formData.type,
      title: formData.title,
      description: formData.description,
      evidenceUrls,
    });
  };

  const addEvidenceField = () => {
    setFormData(prev => ({
      ...prev,
      evidenceUrls: [...prev.evidenceUrls, '']
    }));
  };

  const removeEvidenceField = (index: number) => {
    setFormData(prev => ({
      ...prev,
      evidenceUrls: prev.evidenceUrls.filter((_, i) => i !== index)
    }));
  };

  const updateEvidenceUrl = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      evidenceUrls: prev.evidenceUrls.map((url, i) => i === index ? value : url)
    }));
  };

  if (ordersLoading) {
    return (
      <Card data-testid="card-dispute-form-loading">
        <CardContent className="py-8 text-center">
          <div className="animate-pulse">Loading orders...</div>
        </CardContent>
      </Card>
    );
  }

  const eligibleOrders = orders.filter(order => 
    ['delivered', 'completed', 'confirmed'].includes(order.status)
  );

  return (
    <Card className="mb-6" data-testid="card-dispute-form">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center">
            <FileText className="w-5 h-5 mr-2" />
            File a Dispute
          </CardTitle>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onCancel}
            data-testid="button-close-dispute-form"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="orderId">Order *</Label>
            <Select
              value={formData.orderId}
              onValueChange={(value) => setFormData(prev => ({ ...prev, orderId: value }))}
              required
            >
              <SelectTrigger data-testid="select-order">
                <SelectValue placeholder="Select an order" />
              </SelectTrigger>
              <SelectContent>
                {eligibleOrders.length === 0 ? (
                  <div className="p-2 text-sm text-gray-500">
                    No eligible orders found. You can only dispute completed orders.
                  </div>
                ) : (
                  eligibleOrders.map((order) => (
                    <SelectItem key={order.id} value={order.id.toString()} data-testid={`option-order-${order.id}`}>
                      {order.productName} - ₵{order.totalAmount} ({new Date(order.createdAt).toLocaleDateString()})
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="type">Dispute Type *</Label>
            <Select
              value={formData.type}
              onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
              required
            >
              <SelectTrigger data-testid="select-dispute-type">
                <SelectValue placeholder="Select dispute type" />
              </SelectTrigger>
              <SelectContent>
                {disputeTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value} data-testid={`option-type-${type.value}`}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="title">Issue Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Brief description of the issue"
              required
              data-testid="input-dispute-title"
            />
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Provide detailed information about the issue..."
              rows={4}
              required
              data-testid="textarea-dispute-description"
            />
          </div>

          <div>
            <Label>Evidence (Optional)</Label>
            <p className="text-sm text-gray-600 mb-2">
              Add links to photos, videos, or documents that support your dispute.
            </p>
            {formData.evidenceUrls.map((url, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <Input
                  value={url}
                  onChange={(e) => updateEvidenceUrl(index, e.target.value)}
                  placeholder="https://example.com/evidence.jpg"
                  data-testid={`input-evidence-${index}`}
                />
                {formData.evidenceUrls.length > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeEvidenceField(index)}
                    data-testid={`button-remove-evidence-${index}`}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addEvidenceField}
              data-testid="button-add-evidence"
            >
              Add Evidence URL
            </Button>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onCancel}
              data-testid="button-cancel-dispute"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createDisputeMutation.isPending || eligibleOrders.length === 0}
              data-testid="button-submit-dispute"
            >
              {createDisputeMutation.isPending ? "Filing..." : "File Dispute"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}