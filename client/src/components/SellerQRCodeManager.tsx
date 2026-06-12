import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { QRCodeGenerator } from "@/components/QRCodeGenerator";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { 
  QrCode,
  Plus,
  Download,
  Eye,
  TrendingUp,
  Users,
  Calendar,
  Trash2,
  AlertCircle,
  CheckCircle,
  Copy,
  ExternalLink,
  ShoppingCart,
  Activity,
  BarChart3,
  Clock,
  Target,
  Zap,
  ArrowUp,
  ArrowDown
} from "lucide-react";

interface QRCodeData {
  id: number;
  sellerId: number;
  qrCode: string;
  qrCodeUrl?: string;
  landingPageUrl: string;
  scansTotal: number;
  scansThisWeek: number;
  lastScannedAt?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface SellerQRCodeManagerProps {
  businessName?: string;
  sellerPhone?: string;
}

export function SellerQRCodeManager({ businessName = "My Shop", sellerPhone }: SellerQRCodeManagerProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showQRDetailModal, setShowQRDetailModal] = useState(false);
  const [selectedQR, setSelectedQR] = useState<QRCodeData | null>(null);
  const [createForm, setCreateForm] = useState({
    stallName: businessName,
  });

  // Fetch seller's QR codes
  const { data: qrCodesData, isLoading } = useQuery({
    queryKey: ['/api/seller/qr-codes'],
    enabled: !!user && user.role === 'seller'
  });
  const qrCodes = qrCodesData?.qrCodes || [];

  // Fetch QR analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['/api/seller/qr-analytics', user?.id],
    queryFn: () => fetch(`/api/seller/qr-analytics/${user?.id}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('sessionId') || ''}`
      }
    }).then(res => res.json()),
    enabled: !!user && user.role === 'seller' && !!user.id
  });

  // Create new QR code
  const createQRMutation = useMutation({
    mutationFn: async (data: { stallName: string }) => {
      // Server generates unique QR ID and proper landing URL
      return apiRequest('/api/seller/qr-codes', 'POST', {
        stallName: data.stallName
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/seller/qr-codes'] });
      queryClient.invalidateQueries({ queryKey: ['/api/seller/qr-analytics'] });
      setShowCreateModal(false);
      setCreateForm({
        stallName: businessName,
      });
      toast({
        title: "QR Code Created! ✅",
        description: "Your new QR code is ready for customers to scan.",
      });
    },
    onError: () => {
      toast({
        title: "Creation Failed",
        description: "Could not create QR code. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Toggle QR code status
  const toggleQRMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: number; isActive: boolean }) => {
      return apiRequest(`/api/seller/qr-codes/${id}`, 'PATCH', { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/seller/qr-codes'] });
      queryClient.invalidateQueries({ queryKey: ['/api/seller/qr-analytics'] });
      toast({
        title: "Status Updated",
        description: "QR code status has been changed.",
      });
    }
  });

  // Delete QR code
  const deleteQRMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest(`/api/seller/qr-codes/${id}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/seller/qr-codes'] });
      queryClient.invalidateQueries({ queryKey: ['/api/seller/qr-analytics'] });
      toast({
        title: "QR Code Deleted",
        description: "QR code has been removed successfully.",
      });
    }
  });

  const handleCreateQR = () => {
    if (!createForm.stallName.trim()) {
      toast({
        title: "Stall Name Required",
        description: "Please enter a name for your stall or product.",
        variant: "destructive"
      });
      return;
    }
    createQRMutation.mutate(createForm);
  };

  const handleDownloadQR = async (qrCode: QRCodeData) => {
    try {
      // Use server-generated QR image if available, otherwise generate ordering QR
      if (qrCode.qrCodeUrl) {
        // Download server-generated QR image
        const link = document.createElement('a');
        link.download = `QR_${qrCode.qrCode}_${businessName}.png`;
        link.href = qrCode.qrCodeUrl;
        link.click();
      } else {
        // Generate ordering QR with proper URL assembly
        const orderingURL = `${window.location.origin}${qrCode.landingPageUrl}`;
        const canvas = document.createElement('canvas');
        const QRCode = await import('qrcode');
        
        await QRCode.toCanvas(canvas, orderingURL, {
          width: 300,
          margin: 2,
          color: {
            dark: '#059669', // Empawa green
            light: '#FFFFFF'
          }
        });

        const link = document.createElement('a');
        link.download = `QR_${qrCode.qrCode}_${businessName}.png`;
        link.href = canvas.toDataURL();
        link.click();
      }

      toast({
        title: "Downloaded! 📥",
        description: "QR code saved to your device.",
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Could not download QR code. Please try again.",
        variant: "destructive"
      });
    }
  };

  const copyQRLink = (qrCode: QRCodeData) => {
    // Proper URL assembly for ordering link
    const link = `${window.location.origin}${qrCode.landingPageUrl}`;
    navigator.clipboard.writeText(link);
    toast({
      title: "Link Copied! 📋",
      description: "QR code link copied to clipboard.",
    });
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (!user || user.role !== 'seller') {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Analytics Overview */}
      {analytics && !analyticsLoading && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 border-0">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium">Total Scans</p>
                  <p className="text-2xl font-bold text-white" data-testid="text-total-scans">
                    {(analytics?.totalScans || 0).toLocaleString()}
                  </p>
                </div>
                <div className="w-10 h-10 bg-blue-400 rounded-full flex items-center justify-center">
                  <Eye className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 border-0">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm font-medium">Orders Placed</p>
                  <p className="text-2xl font-bold text-white" data-testid="text-total-conversions">
                    {(analytics?.totalConversions || 0).toLocaleString()}
                  </p>
                </div>
                <div className="w-10 h-10 bg-green-400 rounded-full flex items-center justify-center">
                  <ShoppingCart className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 border-0">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium">Conversion Rate</p>
                  <p className="text-2xl font-bold text-white" data-testid="text-conversion-rate">
                    {(analytics?.conversionRate || 0).toFixed(1)}%
                  </p>
                </div>
                <div className="w-10 h-10 bg-purple-400 rounded-full flex items-center justify-center">
                  <Target className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-500 to-amber-600 border-0">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-amber-100 text-sm font-medium">Revenue</p>
                  <p className="text-2xl font-bold text-white" data-testid="text-total-revenue">
                    GH₵{(analytics?.totalOrderValue || 0).toFixed(0)}
                  </p>
                </div>
                <div className="w-10 h-10 bg-amber-400 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Weekly Trends Chart */}
      {analytics?.weeklyTrends && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5" />
              <span>Weekly Performance</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-7 gap-2">
                {analytics.weeklyTrends.map((day: any, index: number) => (
                  <div key={index} className="text-center">
                    <div className="text-xs text-gray-500 mb-1">
                      {new Date(day.date).toLocaleDateString('en-GB', { weekday: 'short' })}
                    </div>
                    <div className="bg-gray-100 rounded-lg p-3 space-y-1">
                      <div className="flex flex-col items-center">
                        <div className="text-sm font-medium text-blue-600">{day.scans}</div>
                        <div className="text-xs text-gray-500">scans</div>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="text-sm font-medium text-green-600">{day.conversions}</div>
                        <div className="text-xs text-gray-500">orders</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Peak Times Analytics */}
      {analytics?.peakTimes && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="w-5 h-5" />
              <span>Peak Scanning Times</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {analytics.peakTimes.map((time: any, index: number) => (
                <div key={index} className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-900">{time.time}</div>
                  <div className="text-xs text-blue-600 mt-1">{time.scans} scans</div>
                  <div className="text-xs text-green-600">{time.conversions} orders</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Individual QR Performance Table */}
      {analytics?.qrCodePerformance && analytics.qrCodePerformance.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="w-5 h-5" />
              <span>QR Code Performance</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-2 font-medium text-gray-700">QR Code</th>
                    <th className="text-right py-3 px-2 font-medium text-gray-700">Scans</th>
                    <th className="text-right py-3 px-2 font-medium text-gray-700">Orders</th>
                    <th className="text-right py-3 px-2 font-medium text-gray-700">Conversion</th>
                    <th className="text-right py-3 px-2 font-medium text-gray-700">Revenue</th>
                    <th className="text-right py-3 px-2 font-medium text-gray-700">Avg Order</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.qrCodePerformance.map((qr: any, index: number) => (
                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-2">
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 bg-purple-100 rounded flex items-center justify-center">
                            <QrCode className="w-3 h-3 text-purple-600" />
                          </div>
                          <span className="font-medium text-gray-900">{qr.qrCode}</span>
                        </div>
                      </td>
                      <td className="text-right py-3 px-2">
                        <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                          <Eye className="w-3 h-3 mr-1" />
                          {qr.scans}
                        </span>
                      </td>
                      <td className="text-right py-3 px-2">
                        <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                          <ShoppingCart className="w-3 h-3 mr-1" />
                          {qr.conversions}
                        </span>
                      </td>
                      <td className="text-right py-3 px-2">
                        <div className="flex items-center justify-end space-x-1">
                          <span className={`font-medium ${
                            qr.conversionRate >= 15 ? 'text-green-600' : 
                            qr.conversionRate >= 10 ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            {qr.conversionRate.toFixed(1)}%
                          </span>
                          {qr.conversionRate >= 15 ? (
                            <ArrowUp className="w-3 h-3 text-green-600" />
                          ) : qr.conversionRate < 5 ? (
                            <ArrowDown className="w-3 h-3 text-red-600" />
                          ) : null}
                        </div>
                      </td>
                      <td className="text-right py-3 px-2">
                        <span className="font-medium text-gray-900">
                          GH₵{qr.orderValue.toFixed(0)}
                        </span>
                      </td>
                      <td className="text-right py-3 px-2">
                        <span className="text-gray-600">
                          GH₵{qr.avgOrderValue.toFixed(0)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Header Section */}
      <Card className="bg-gray-900 border border-gray-800">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                <QrCode className="w-5 h-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-white text-lg">QR Code Manager</CardTitle>
                <p className="text-gray-400 text-sm">Create QR codes for easy customer ordering</p>
              </div>
            </div>
            <Button
              onClick={() => setShowCreateModal(true)}
              className="bg-green-500 hover:bg-green-600 text-white"
              size="sm"
              data-testid="create-qr-button"
            >
              <Plus className="w-4 h-4 mr-1" />
              New QR
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* QR Codes List */}
      {isLoading ? (
        <Card className="bg-gray-900 border border-gray-800">
          <CardContent className="p-6 text-center">
            <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <p className="text-gray-400">Loading your QR codes...</p>
          </CardContent>
        </Card>
      ) : (qrCodes as QRCodeData[]).length === 0 ? (
        <Card className="bg-gray-900 border border-gray-800">
          <CardContent className="p-6 text-center">
            <QrCode className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <h3 className="text-white font-medium mb-2">No QR Codes Yet</h3>
            <p className="text-gray-400 text-sm mb-4">
              Create your first QR code so customers can easily find and order from you
            </p>
            <Button
              onClick={() => setShowCreateModal(true)}
              className="bg-green-500 hover:bg-green-600 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create First QR Code
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {(qrCodes as QRCodeData[]).map((qr: QRCodeData) => (
            <Card key={qr.id} className="bg-gray-900 border border-gray-800">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-white rounded-lg p-1 flex items-center justify-center">
                      {qr.qrCodeUrl ? (
                        <img 
                          src={qr.qrCodeUrl} 
                          alt="Ordering QR Code"
                          className="w-10 h-10 object-contain"
                        />
                      ) : (
                        <QrCode className="w-6 h-6 text-gray-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="text-white font-medium">QR #{qr.id}</h3>
                        <Badge 
                          className={qr.isActive ? "bg-green-500 text-white" : "bg-gray-600 text-gray-300"}
                        >
                          {qr.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-4 mt-1 text-xs text-gray-400">
                        <div className="flex items-center space-x-1">
                          <Users className="w-3 h-3" />
                          <span>{qr.scansTotal} total scans</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <TrendingUp className="w-3 h-3" />
                          <span>{qr.scansThisWeek} this week</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-3 h-3" />
                          <span>Last: {formatDate(qr.lastScannedAt)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedQR(qr);
                        setShowQRDetailModal(true);
                      }}
                      className="text-blue-400 border-blue-400 hover:bg-blue-400 hover:text-white"
                      data-testid={`view-qr-${qr.id}`}
                    >
                      <Eye className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownloadQR(qr)}
                      className="text-green-400 border-green-400 hover:bg-green-400 hover:text-white"
                      data-testid={`download-qr-${qr.id}`}
                    >
                      <Download className="w-3 h-3" />
                    </Button>
                    <Switch
                      checked={qr.isActive}
                      onCheckedChange={(checked) => 
                        toggleQRMutation.mutate({ id: qr.id, isActive: checked })
                      }
                      data-testid={`toggle-qr-${qr.id}`}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create QR Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-white">Create New QR Code</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="stall-name" className="text-white">
                Stall/Product Name
              </Label>
              <Input
                id="stall-name"
                value={createForm.stallName}
                onChange={(e) => setCreateForm(prev => ({ ...prev, stallName: e.target.value }))}
                className="bg-gray-800 border-gray-700 text-white mt-1"
                placeholder="e.g., Afia's Gari Stand"
                data-testid="input-stall-name"
              />
            </div>
            <div className="bg-gray-800 rounded-lg p-3">
              <h4 className="text-white text-sm font-medium mb-2">Landing Page:</h4>
              <p className="text-gray-400 text-xs">/qr-order (Auto-generated for security)</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-3">
              <h4 className="text-white text-sm font-medium mb-2">How it works:</h4>
              <ul className="text-gray-400 text-xs space-y-1">
                <li>• Customers scan your QR code</li>
                <li>• They see your products and can order</li>
                <li>• You get notified of new orders</li>
                <li>• Track scans and orders in analytics</li>
              </ul>
            </div>
            <div className="flex space-x-2 pt-4">
              <Button 
                onClick={() => setShowCreateModal(false)}
                variant="outline"
                className="flex-1 border-gray-600 text-gray-400 hover:bg-gray-800"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleCreateQR}
                disabled={createQRMutation.isPending}
                className="flex-1 bg-green-500 hover:bg-green-600"
                data-testid="confirm-create-qr"
              >
                {createQRMutation.isPending ? "Creating..." : "Create QR Code"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* QR Detail Modal */}
      <Dialog open={showQRDetailModal} onOpenChange={setShowQRDetailModal}>
        <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-white">QR Code Details</DialogTitle>
          </DialogHeader>
          {selectedQR && (
            <div className="space-y-4 py-4">
              {/* Large QR Code Display */}
              <div className="flex justify-center">
                <div className="bg-white rounded-lg p-4">
                  {selectedQR.qrCodeUrl ? (
                    <img 
                      src={selectedQR.qrCodeUrl} 
                      alt="Ordering QR Code"
                      className="w-48 h-48 object-contain"
                    />
                  ) : (
                    <div className="w-48 h-48 flex items-center justify-center border-2 border-gray-300 rounded-lg">
                      <div className="text-center">
                        <QrCode className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-500 text-sm">QR Image Loading...</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Analytics Cards */}
              <div className="grid grid-cols-2 gap-3">
                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-3 text-center">
                    <div className="text-2xl font-bold text-white">{selectedQR.scansTotal}</div>
                    <div className="text-xs text-gray-400">Total Scans</div>
                  </CardContent>
                </Card>
                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-3 text-center">
                    <div className="text-2xl font-bold text-green-400">{selectedQR.scansThisWeek}</div>
                    <div className="text-xs text-gray-400">This Week</div>
                  </CardContent>
                </Card>
              </div>

              <div className="text-center text-sm text-gray-400">
                <p>Last scanned: {formatDate(selectedQR.lastScannedAt)}</p>
                <p>Created: {formatDate(selectedQR.createdAt)}</p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <Button
                  onClick={() => handleDownloadQR(selectedQR)}
                  className="w-full bg-green-500 hover:bg-green-600"
                  data-testid="download-qr-detail"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download QR Code
                </Button>
                <Button
                  onClick={() => copyQRLink(selectedQR)}
                  variant="outline"
                  className="w-full border-gray-600 text-gray-400 hover:bg-gray-800"
                  data-testid="copy-qr-link"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Link
                </Button>
                <Button
                  onClick={() => deleteQRMutation.mutate(selectedQR.id)}
                  variant="outline"
                  className="w-full border-red-600 text-red-400 hover:bg-red-600 hover:text-white"
                  data-testid="delete-qr"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete QR Code
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}