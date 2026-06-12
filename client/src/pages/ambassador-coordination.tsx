import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Phone, 
  MessageSquare, 
  Clock, 
  CheckCircle, 
  User,
  ShoppingCart,
  DollarSign,
  Truck
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { AmbassadorCoordination, type BuyerRequest } from '@/components/AmbassadorCoordination';

// Demo requests showing the coordination flow
const demoRequests: BuyerRequest[] = [
  {
    id: 'req_001',
    buyerId: 'buyer_1',
    sellerId: '1',
    sellerName: 'Mama Akosua',
    productName: 'Fresh Tomatoes',
    productPrice: 25.00,
    context: 'want_to_buy',
    buyerMessage: 'Hi Jennifer! I want to buy Fresh Tomatoes from Mama Akosua at GH₵25.00. Can you coordinate this?',
    timestamp: new Date(Date.now() - 300000).toISOString(), // 5 minutes ago
    status: 'pending',
    ambassadorNotes: ''
  },
  {
    id: 'req_002',
    buyerId: 'buyer_2',
    sellerId: '2',
    sellerName: 'Sister Mary',
    productName: 'Local Rice',
    productPrice: 22.00,
    context: 'price_check',
    buyerMessage: 'Hi Jennifer! Can you check the current price for Local Rice from Sister Mary?',
    timestamp: new Date(Date.now() - 600000).toISOString(), // 10 minutes ago
    status: 'coordinating',
    ambassadorNotes: 'Called Sister Mary, waiting for callback'
  },
  {
    id: 'req_003',
    buyerId: 'buyer_3',
    sellerId: '3',
    sellerName: 'Auntie Grace',
    productName: 'Plantain',
    productPrice: 15.00,
    context: 'delivery_question',
    buyerMessage: 'Hi Jennifer! Does Auntie Grace deliver Plantain? What are the delivery charges?',
    timestamp: new Date(Date.now() - 1200000).toISOString(), // 20 minutes ago
    status: 'completed',
    ambassadorNotes: 'Confirmed: Delivers within 5km for GH₵3',
    sellerResponse: 'Yes, I deliver within 5km for GH₵3. Beyond 5km is GH₵5.'
  }
];

export default function AmbassadorCoordination() {
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data: requests = demoRequests } = useQuery({
    queryKey: ['/api/ambassador/buyer-requests'],
    queryFn: () => Promise.resolve(demoRequests)
  });

  const updateRequestMutation = useMutation({
    mutationFn: ({ requestId, status, notes }: { requestId: string; status: string; notes?: string }) =>
      apiRequest(`/api/ambassador/requests/${requestId}`, 'PATCH', { status, ambassadorNotes: notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ambassador/buyer-requests'] });
    }
  });

  const contactSellerMutation = useMutation({
    mutationFn: ({ requestId, sellerId }: { requestId: string; sellerId: string }) =>
      apiRequest('/api/ambassador/contact-seller', 'POST', { requestId, sellerId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ambassador/buyer-requests'] });
    }
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300';
      case 'medium': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'low': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getContextIcon = (context: string) => {
    switch (context) {
      case 'want_to_buy': return <ShoppingCart className="w-4 h-4" />;
      case 'price_check': return <DollarSign className="w-4 h-4" />;
      case 'delivery_question': return <Truck className="w-4 h-4" />;
      default: return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-orange-100 text-orange-700';
      case 'coordinating': return 'bg-blue-100 text-blue-700';
      case 'completed': return 'bg-green-100 text-green-700';
      case 'cancelled': return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-purple-600 text-white p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-12 h-12 bg-purple-700 rounded-full flex items-center justify-center">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Jennifer's Coordination Hub</h1>
              <p className="text-purple-200">Managing buyer requests for local sellers</p>
            </div>
          </div>
          
          {/* Quick Stats */}
          <div className="flex space-x-6 mt-4 text-sm">
            <div className="text-center">
              <div className="font-bold text-lg">{requests.filter(r => r.status === 'pending').length}</div>
              <div className="text-purple-200">Pending</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-lg">{requests.filter(r => r.status === 'coordinating').length}</div>
              <div className="text-purple-200">Active</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-lg">{requests.filter(r => r.status === 'completed').length}</div>
              <div className="text-purple-200">Completed Today</div>
            </div>
          </div>
        </div>
      </div>

      {/* Request Queue */}
      <div className="max-w-4xl mx-auto p-6">
        <div className="space-y-4">
          {requests.map((request) => {
            const coordination = AmbassadorCoordination.createCoordinationContext(request);
            
            return (
              <Card key={request.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        {getContextIcon(request.context)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className="font-semibold text-lg">
                            {request.context.replace('_', ' ').toUpperCase()}
                          </h3>
                          <Badge className={getPriorityColor(coordination.priority)}>
                            {coordination.priority}
                          </Badge>
                          <Badge className={getStatusColor(request.status)}>
                            {request.status}
                          </Badge>
                        </div>
                        
                        <div className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                          <strong>{request.productName}</strong> from <strong>{request.sellerName}</strong>
                          {request.productPrice && (
                            <span className="ml-2 font-semibold text-green-600">
                              GH₵{request.productPrice.toFixed(2)}
                            </span>
                          )}
                        </div>
                        
                        <div className="text-xs text-gray-500 mb-3">
                          <Clock className="w-3 h-3 inline mr-1" />
                          {formatDistanceToNow(new Date(request.timestamp), { addSuffix: true })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Required */}
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mb-4">
                    <div className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                      Action Required: {coordination.actionType}
                    </div>
                    <div className="text-sm text-blue-800 dark:text-blue-200 mb-3">
                      📞 <strong>Script:</strong> {coordination.suggestedSellerScript}
                    </div>
                    
                    {request.status === 'pending' && (
                      <div className="flex space-x-2">
                        <Button 
                          size="sm"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => {
                            // Mark as coordinating and simulate calling seller
                            updateRequestMutation.mutate({ 
                              requestId: request.id, 
                              status: 'coordinating',
                              notes: `Calling ${request.sellerName}...`
                            });
                            
                            // Simulate contacting seller
                            contactSellerMutation.mutate({
                              requestId: request.id,
                              sellerId: request.sellerId
                            });
                          }}
                        >
                          <Phone className="w-4 h-4 mr-1" />
                          Call {request.sellerName}
                        </Button>
                        
                        <Button 
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedRequest(
                            selectedRequest === request.id ? null : request.id
                          )}
                        >
                          View Details
                        </Button>
                      </div>
                    )}

                    {request.status === 'coordinating' && (
                      <div className="flex space-x-2">
                        <Button 
                          size="sm"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => {
                            updateRequestMutation.mutate({ 
                              requestId: request.id, 
                              status: 'completed',
                              notes: 'Coordinated successfully'
                            });
                          }}
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Mark Complete
                        </Button>
                        
                        <Button 
                          size="sm"
                          variant="outline"
                        >
                          <Phone className="w-4 h-4 mr-1" />
                          Call Again
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Buyer Message */}
                  {selectedRequest === request.id && (
                    <div className="border-t pt-4 mt-4">
                      <div className="text-sm">
                        <strong>Buyer Message:</strong>
                        <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg mt-2 italic">
                          "{request.buyerMessage}"
                        </div>
                      </div>
                      
                      {request.ambassadorNotes && (
                        <div className="mt-3 text-sm">
                          <strong>Your Notes:</strong>
                          <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg mt-2">
                            {request.ambassadorNotes}
                          </div>
                        </div>
                      )}

                      {request.sellerResponse && (
                        <div className="mt-3 text-sm">
                          <strong>Seller Response:</strong>
                          <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg mt-2">
                            {request.sellerResponse}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}