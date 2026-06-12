import React, { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { 
  ArrowLeft, 
  ShoppingCart, 
  Receipt, 
  Plus,
  Clock,
  CheckCircle,
  Navigation,
  QrCode,
  MessageSquare,
  Phone
} from 'lucide-react';

interface ReferenceTransaction {
  id: number;
  referenceCode: string;
  buyerId: number;
  productName: string;
  estimatedPrice: string | null;
  actualPrice: string | null;
  sellerName?: string;
  status: 'pending' | 'contacted' | 'negotiating' | 'completed' | 'expired' | 'cancelled';
  expiresAt: string;
  createdAt: string;
}

export default function MyActivitiesPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [defaultTab, setDefaultTab] = useState<string>('lists');
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [listToShare, setListToShare] = useState<any>(null);

  // Fetch reference transactions
  const { data: referenceTransactions = [] } = useQuery({
    queryKey: ['/api/reference-transactions/buyer'],
    enabled: !!user
  });

  // Sample shopping list data (in real app, this would come from backend)
  const shoppingLists = [
    {
      id: 1,
      name: 'Weekly Groceries',
      items: ['Rice', 'Gari', 'Tomatoes', 'Onions'],
      created: '2 days ago',
      status: 'active'
    },
    {
      id: 2,
      name: 'Party Shopping',
      items: ['Chicken', 'Pepper', 'Palm Oil'],
      created: '1 week ago', 
      status: 'completed'
    }
  ];

  const activeCodes = Array.isArray(referenceTransactions) ? referenceTransactions.filter((t: ReferenceTransaction) => 
    ['pending', 'contacted', 'negotiating'].includes(t.status) && 
    new Date(t.expiresAt) > new Date()
  ) : [];

  const getTimeRemaining = (expiresAt: string) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diff = expiry.getTime() - now.getTime();
    
    if (diff <= 0) return 'Expired';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}d ${hours % 24}h`;
    }
    return `${hours}h ${minutes}m`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'contacted': return 'bg-blue-100 text-blue-800';
      case 'negotiating': return 'bg-purple-100 text-purple-800';
      case 'completed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  React.useEffect(() => {
    // If user has active codes, default to codes tab
    if (activeCodes.length > 0) {
      setDefaultTab('codes');
    }
  }, [activeCodes.length]);

  const shareListWithFatima = (list?: any) => {
    if (list) {
      setListToShare(list);
      setShowShareDialog(true);
    } else {
      // Share from action bar - use current active list or show dialog
      setShowShareDialog(true);
    }
  };

  const proceedToFatimaChat = () => {
    const listItems = listToShare ? listToShare.items.join(', ') : 'Weekly groceries list';
    setLocation(`/fatima?context=list&items=${encodeURIComponent(listItems)}&action=find-deals`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto">
        
        {/* Header - Consistent with other pages */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white p-4 shadow-lg">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-white hover:bg-white/20 p-2 rounded-full"
              onClick={() => setLocation('/')}
              data-testid="back-home"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-xl font-bold">My Shopping Hub</h1>
              <p className="text-blue-100 text-sm">Lists, deals & reference codes</p>
            </div>
          </div>
        </div>

        {/* Enhanced Quick Action Bar */}
        <div className="bg-white border-b border-gray-100 p-4 shadow-sm">
          <div className="grid grid-cols-3 gap-2">
            <Link href="/pre-shopping">
              <Button 
                variant="outline" 
                className="w-full h-10 flex items-center justify-center gap-1 hover:bg-blue-50 hover:border-blue-300 transition-all border-blue-200"
                data-testid="button-create-list"
              >
                <Plus className="w-4 h-4" />
                <span className="text-xs font-medium">New List</span>
              </Button>
            </Link>
            <Button 
              variant="outline" 
              className="w-full h-10 flex items-center justify-center gap-1 hover:bg-green-50 hover:border-green-300 transition-all border-green-200"
              data-testid="button-share-with-fatima"
              onClick={() => shareListWithFatima()}
            >
              <MessageSquare className="w-4 h-4" />
              <span className="text-xs font-medium">Share List</span>
            </Button>
            <Link href="/fatima">
              <Button 
                variant="outline" 
                className="w-full h-10 flex items-center justify-center gap-1 hover:bg-purple-50 hover:border-purple-300 transition-all border-purple-200"
                data-testid="button-ask-fatima"
              >
                <QrCode className="w-4 h-4" />
                <span className="text-xs font-medium">Get Deals</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Main Content with Tabs */}
        <div className="p-4">
          <Tabs value={defaultTab} onValueChange={setDefaultTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-gray-50 p-1 rounded-lg">
              <TabsTrigger 
                value="lists" 
                className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all"
                data-testid="tab-lists"
              >
                <ShoppingCart className="w-4 h-4" />
                <span className="hidden sm:inline">Shopping Lists</span>
                <span className="sm:hidden">Lists</span>
              </TabsTrigger>
              <TabsTrigger 
                value="codes" 
                className="flex items-center gap-2 relative data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all"
                data-testid="tab-codes"
              >
                <Receipt className="w-4 h-4" />
                <span className="hidden sm:inline">Reference Codes</span>
                <span className="sm:hidden">Codes</span>
                {activeCodes.length > 0 && (
                  <Badge className="ml-1 bg-red-500 text-white text-xs px-1.5 py-0 h-4 min-w-[16px] rounded-full animate-pulse">
                    {activeCodes.length}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            {/* Shopping Lists Tab */}
            <TabsContent value="lists" className="mt-4 space-y-4">
              {shoppingLists.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center">
                    <ShoppingCart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">No Shopping Lists</h3>
                    <p className="text-gray-500 mb-4">Create your first shopping list to get started</p>
                    <Link href="/pre-shopping">
                      <Button className="bg-blue-500 hover:bg-blue-600">
                        <Plus className="w-4 h-4 mr-2" />
                        Create First List
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ) : (
                shoppingLists.map((list) => (
                  <Card key={list.id} className="hover:shadow-md transition-all duration-200 border-l-4 border-l-blue-500 hover:border-l-blue-600">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-gray-800">{list.name}</h3>
                        <Badge 
                          variant={list.status === 'active' ? 'default' : 'secondary'}
                          className={list.status === 'active' ? 'bg-green-100 text-green-700 border-green-300' : 'bg-gray-100 text-gray-600'}
                        >
                          {list.status}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-1 mb-3">
                        {list.items.slice(0, 3).map((item, index) => (
                          <Badge key={index} variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                            {item}
                          </Badge>
                        ))}
                        {list.items.length > 3 && (
                          <Badge variant="outline" className="text-xs bg-gray-50 text-gray-600">
                            +{list.items.length - 3} more
                          </Badge>
                        )}
                      </div>
                      
                      {/* Enhanced Action Buttons */}
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Created {list.created}</span>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="text-green-600 hover:bg-green-50"
                            onClick={() => shareListWithFatima(list)}
                          >
                            <MessageSquare className="w-3 h-3 mr-1" />
                            Share
                          </Button>
                          <Link href="/pre-shopping">
                            <Button size="sm" variant="outline" className="hover:bg-blue-50 hover:border-blue-300">
                              {list.status === 'active' ? 'Continue' : 'View'}
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            {/* Reference Codes Tab */}
            <TabsContent value="codes" className="mt-4 space-y-4">
              {activeCodes.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center">
                    <Receipt className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">No Active Reference Codes</h3>
                    <p className="text-gray-500 mb-4">Ask Fatima to connect you with sellers to get reference codes</p>
                    <Link href="/fatima">
                      <Button className="bg-green-500 hover:bg-green-600">
                        <MessageSquare className="w-4 h-4 mr-2" />
                        Chat with Fatima
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ) : (
                <>
                  <div className="space-y-3">
                    {activeCodes.map((code: ReferenceTransaction) => (
                      <Card key={code.id} className="border-l-4 border-l-green-500 hover:shadow-lg transition-all duration-200 bg-gradient-to-r from-white to-green-50">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                                {code.productName}
                                <Badge variant="outline" className="bg-green-100 text-green-700 text-xs">
                                  Auto-Generated
                                </Badge>
                              </h3>
                              <p className="text-sm text-gray-600">{code.sellerName || 'Via Fatima AI'}</p>
                            </div>
                            <div className="text-right">
                              <Badge className={`${getStatusColor(code.status)} font-medium`}>
                                {code.status}
                              </Badge>
                              <p className="text-xs text-gray-500 mt-1 flex items-center">
                                <Clock className="w-3 h-3 mr-1" />
                                {getTimeRemaining(code.expiresAt)}
                              </p>
                            </div>
                          </div>
                          
                          <div className="bg-gradient-to-r from-gray-50 to-blue-50 p-3 rounded-lg mb-3 border border-gray-100">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-gray-700">Reference Code:</span>
                              <div className="flex items-center gap-2">
                                <code className="bg-white px-3 py-1.5 rounded-md text-sm font-mono border shadow-sm">
                                  {code.referenceCode}
                                </code>
                                <Button size="sm" variant="ghost" className="h-8 w-8 p-0 hover:bg-blue-100">
                                  <QrCode className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="flex-1 hover:bg-blue-50 hover:border-blue-300">
                              <Phone className="w-3 h-3 mr-1" />
                              Call Seller
                            </Button>
                            <Button size="sm" variant="outline" className="flex-1 hover:bg-green-50 hover:border-green-300">
                              <MessageSquare className="w-3 h-3 mr-1" />
                              Message
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                  
                  <div className="text-center pt-4">
                    <Link href="/references">
                      <Button variant="outline">
                        View All Reference Codes
                      </Button>
                    </Link>
                  </div>
                </>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Share with Fatima Dialog */}
        <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
          <DialogContent className="max-w-sm mx-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-green-600" />
                Share with Fatima AI
              </DialogTitle>
              <DialogDescription className="text-left space-y-3">
                <div className="text-sm">
                  Fatima will help you <span className="font-semibold text-green-700">save money and time</span> on your shopping list.
                </div>
                {listToShare && (
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <div className="text-sm font-medium text-blue-800 mb-2">
                      📋 {listToShare.name}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {listToShare.items.slice(0, 4).map((item: string, index: number) => (
                        <Badge key={index} variant="outline" className="text-xs bg-white text-blue-700">
                          {item}
                        </Badge>
                      ))}
                      {listToShare.items.length > 4 && (
                        <Badge variant="outline" className="text-xs">
                          +{listToShare.items.length - 4} more
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
                
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <span className="text-green-500">💰</span>
                    <span><strong>Save Money:</strong> Compare prices across all markets</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-green-500">⏰</span>
                    <span><strong>Save Time:</strong> One trip, multiple purchases coordinated</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-green-500">🛡️</span>
                    <span><strong>Safe Transactions:</strong> Reference codes protect your deals</span>
                  </div>
                </div>
              </DialogDescription>
            </DialogHeader>
            
            <div className="flex gap-3 mt-4">
              <Button 
                variant="outline" 
                className="flex-1" 
                onClick={() => setShowShareDialog(false)}
              >
                Cancel
              </Button>
              <Button 
                className="flex-1 bg-green-600 hover:bg-green-700" 
                onClick={proceedToFatimaChat}
              >
                Share with Fatima
              </Button>
            </div>
          </DialogContent>
        </Dialog>

      </div>
    </div>
  );
}