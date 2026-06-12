import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Receipt, X, QrCode, Plus, Users, Calendar, BarChart3, CreditCard } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";

export function FloatingReferenceCodesFAB() {
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const [showQuickView, setShowQuickView] = useState(false);
  
  // Get active reference codes
  const { data: referenceCodes = [] } = useQuery<any[]>({
    queryKey: ['/api/reference-transactions/buyer'],
    enabled: !!user
  });

  const activeCodes = (referenceCodes || []).filter((code: any) => 
    ['pending', 'contacted', 'negotiating'].includes(code.status) && 
    new Date(code.expiresAt) > new Date()
  );
  
  // Don't show FAB if no active codes
  if (activeCodes.length === 0) return null;

  const handleQuickView = () => {
    setShowQuickView(true);
    setIsExpanded(false);
  };

  return (
    <>
      {/* Floating Action Button */}
      <div className="fixed bottom-20 right-4 z-40">
        {isExpanded ? (
          <Card className="bg-white shadow-lg border-2 border-green-200 mb-2">
            <CardContent className="p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-green-700">Active Codes</span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsExpanded(false)}
                  className="h-6 w-6 p-0"
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
              
              <div className="space-y-2">
                <Button
                  size="sm"
                  onClick={handleQuickView}
                  className="w-full bg-green-500 hover:bg-green-600 text-white h-8"
                  data-testid="button-quick-view-codes"
                >
                  <QrCode className="w-3 h-3 mr-1" />
                  Quick View
                </Button>
                
                <div className="grid grid-cols-2 gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-blue-300 text-blue-700 hover:bg-blue-50 h-7 text-xs"
                    data-testid="button-quick-bulk"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Bulk
                  </Button>
                  
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-purple-300 text-purple-700 hover:bg-purple-50 h-7 text-xs"
                    data-testid="button-quick-group"
                  >
                    <Users className="w-3 h-3 mr-1" />
                    Group
                  </Button>
                </div>
                
                <Link href="/reference-codes">
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full border-green-300 text-green-700 hover:bg-green-50 h-8"
                    data-testid="button-manage-codes"
                  >
                    <Receipt className="w-3 h-3 mr-1" />
                    Manage All
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : null}
        
        <Button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-14 h-14 rounded-full bg-green-500 hover:bg-green-600 shadow-lg relative animate-pulse"
          data-testid="fab-reference-codes"
        >
          <Receipt className="w-6 h-6 text-white" />
          <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs min-w-[20px] h-5 rounded-full flex items-center justify-center p-0 animate-bounce">
            {activeCodes.length}
          </Badge>
        </Button>
      </div>

      {/* Quick View Modal */}
      <Dialog open={showQuickView} onOpenChange={setShowQuickView}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5 text-green-500" />
              Active Reference Codes
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {activeCodes.slice(0, 3).map((code: any) => (
              <Card key={code.id} className="border-green-200">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-sm">{code.product}</span>
                    <Badge variant="outline" className="text-xs">
                      {Math.ceil((new Date(code.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60))}h left
                    </Badge>
                  </div>
                  
                  <div className="text-center bg-gray-50 rounded p-2 mb-2">
                    <div className="text-lg font-mono font-bold text-green-600">
                      {code.code}
                    </div>
                  </div>
                  
                  <div className="text-xs text-gray-600 space-y-1">
                    <div className="flex items-center justify-between">
                      <span>📍 {code.sellerName}</span>
                      <Badge variant="outline" className="text-xs px-1">
                        {code.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>💰 {code.price}</span>
                      {code.status === 'contacted' && (
                        <Button size="sm" variant="ghost" className="h-5 w-5 p-0">
                          <CreditCard className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {activeCodes.length > 3 && (
              <div className="text-center">
                <Link href="/reference-codes">
                  <Button variant="outline" size="sm" className="mt-2">
                    View {activeCodes.length - 3} more codes
                  </Button>
                </Link>
              </div>
            )}
          </div>
          
          <div className="flex gap-2 mt-4">
            <Button onClick={() => setShowQuickView(false)} variant="outline" className="flex-1">
              Close
            </Button>
            <Link href="/reference-codes" className="flex-1">
              <Button className="w-full bg-green-500 hover:bg-green-600">
                Manage All
              </Button>
            </Link>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}