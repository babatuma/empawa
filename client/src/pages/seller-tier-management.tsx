import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  SellerTierSystem, 
  getTierDisplayInfo, 
  getTechComfortDisplayInfo,
  type SellerTierProfile,
  type TechComfort 
} from '@/components/SellerTierSystem';
import { 
  User, 
  MessageSquare, 
  Phone, 
  CheckCircle, 
  Clock,
  ArrowUp,
  Settings
} from 'lucide-react';

// Demo seller profiles for testing
const demoSellerProfiles: SellerTierProfile[] = [
  {
    userId: 1,
    currentTier: 'yellow',
    techComfort: 'traditional',
    directMessagingEnabled: false,
    ambassadorAssigned: 100,
    preferredContactMethod: 'phone',
    successfulOrders: 45,
    totalSalesVolume: 1250.50,
    lastTechComfortAssessment: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    userId: 2,
    currentTier: 'green',
    techComfort: 'comfortable',
    directMessagingEnabled: true,
    ambassadorAssigned: 100,
    preferredContactMethod: 'app',
    successfulOrders: 120,
    totalSalesVolume: 3800.25,
    messagingOptInDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    userId: 3,
    currentTier: 'green',
    techComfort: 'power',
    directMessagingEnabled: true,
    preferredContactMethod: 'app',
    successfulOrders: 280,
    totalSalesVolume: 8950.75,
    messagingOptInDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()
  }
];

export default function SellerTierManagement() {
  const [selectedSeller, setSelectedSeller] = useState<number | null>(null);
  const queryClient = useQueryClient();

  const { data: sellers = demoSellerProfiles } = useQuery({
    queryKey: ['/api/sellers/tier-profiles'],
    queryFn: () => Promise.resolve(demoSellerProfiles)
  });

  const updateTechComfortMutation = useMutation({
    mutationFn: ({ sellerId, newComfort }: { sellerId: number; newComfort: TechComfort }) =>
      apiRequest(`/api/sellers/${sellerId}/tech-comfort`, 'PATCH', { techComfort: newComfort }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sellers/tier-profiles'] });
    }
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Seller Tier Management</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Manage communication preferences and capabilities for different seller types
          </p>
        </div>

        {/* Tier Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {(['traditional', 'comfortable', 'power'] as const).map((comfort) => {
            const info = getTechComfortDisplayInfo(comfort);
            const count = sellers.filter(s => s.techComfort === comfort).length;
            
            return (
              <Card key={comfort}>
                <CardContent className="p-6 text-center">
                  <div className="text-3xl mb-2">{info.icon}</div>
                  <h3 className="font-semibold mb-1">{info.label}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                    {info.description}
                  </p>
                  <div className="text-2xl font-bold text-green-600">
                    {count} sellers
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Seller List */}
        <div className="space-y-4">
          {sellers.map((seller) => {
            const tierInfo = getTierDisplayInfo(seller.currentTier);
            const comfortInfo = getTechComfortDisplayInfo(seller.techComfort);
            const routingInfo = SellerTierSystem.getMessagingRoute(seller);
            const upgradePath = SellerTierSystem.getUpgradePath(seller);

            return (
              <Card key={seller.userId} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-white" />
                      </div>
                      
                      <div>
                        <h3 className="font-semibold text-lg mb-1">
                          Seller #{seller.userId}
                        </h3>
                        
                        <div className="flex space-x-2 mb-2">
                          <Badge className={tierInfo.color}>
                            {tierInfo.icon} {tierInfo.label}
                          </Badge>
                          <Badge className={comfortInfo.color}>
                            {comfortInfo.icon} {comfortInfo.label}
                          </Badge>
                        </div>
                        
                        <div className="text-sm text-gray-600 dark:text-gray-300">
                          {seller.successfulOrders} orders • GH₵{seller.totalSalesVolume.toFixed(2)} total sales
                        </div>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedSeller(
                        selectedSeller === seller.userId ? null : seller.userId
                      )}
                    >
                      <Settings className="w-4 h-4 mr-1" />
                      Manage
                    </Button>
                  </div>

                  {/* Messaging Route Info */}
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mb-4">
                    <div className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                      Current Messaging Route: {routingInfo.routeType.toUpperCase()}
                    </div>
                    <div className="text-sm text-blue-800 dark:text-blue-200 mb-2">
                      {routingInfo.explanation}
                    </div>
                    <div className="text-xs text-blue-700 dark:text-blue-300">
                      Jennifer's role: {routingInfo.ambassadorRole}
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {selectedSeller === seller.userId && (
                    <div className="border-t pt-4 mt-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Current Status */}
                        <div>
                          <h4 className="font-medium mb-3">Current Capabilities</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center justify-between">
                              <span>Direct Messaging</span>
                              <Badge variant={seller.directMessagingEnabled ? "default" : "secondary"}>
                                {seller.directMessagingEnabled ? 'Enabled' : 'Disabled'}
                              </Badge>
                            </div>
                            <div className="flex items-center justify-between">
                              <span>Preferred Contact</span>
                              <span className="capitalize">{seller.preferredContactMethod}</span>
                            </div>
                            {seller.ambassadorAssigned && (
                              <div className="flex items-center justify-between">
                                <span>Ambassador</span>
                                <span>Jennifer (ID: {seller.ambassadorAssigned})</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Upgrade Path */}
                        {upgradePath.nextLevel && (
                          <div>
                            <h4 className="font-medium mb-3">
                              Upgrade to {getTechComfortDisplayInfo(upgradePath.nextLevel).label}
                            </h4>
                            <div className="space-y-2 text-sm">
                              <div>
                                <strong>Requirements:</strong>
                                <ul className="list-disc list-inside ml-2 mt-1">
                                  {upgradePath.requirements.map((req, idx) => (
                                    <li key={idx} className="text-gray-600 dark:text-gray-300">
                                      {req}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              
                              <div>
                                <strong>Benefits:</strong>
                                <ul className="list-disc list-inside ml-2 mt-1">
                                  {upgradePath.benefits.map((benefit, idx) => (
                                    <li key={idx} className="text-green-600 dark:text-green-400">
                                      {benefit}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex space-x-2 mt-4">
                        {seller.techComfort === 'traditional' && (
                          <Button
                            size="sm"
                            onClick={() => updateTechComfortMutation.mutate({
                              sellerId: seller.userId,
                              newComfort: 'comfortable'
                            })}
                          >
                            <ArrowUp className="w-4 h-4 mr-1" />
                            Upgrade to App-Comfortable
                          </Button>
                        )}
                        
                        {seller.techComfort === 'comfortable' && !seller.directMessagingEnabled && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              // Enable direct messaging
                              console.log('Enable direct messaging for seller', seller.userId);
                            }}
                          >
                            <MessageSquare className="w-4 h-4 mr-1" />
                            Enable Direct Messaging
                          </Button>
                        )}
                      </div>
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