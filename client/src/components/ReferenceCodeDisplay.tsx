import { QrCode, Copy, Clock, CheckCircle, AlertCircle, XCircle, Users, CreditCard, BarChart3, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';

interface ReferenceCode {
  id: number;
  referenceCode: string;
  productType: string;
  estimatedPrice: string | null;
  actualPrice: string | null;
  quantity: string | null;
  status: 'pending' | 'contacted' | 'negotiating' | 'completed' | 'abandoned' | 'expired';
  expiresAt: string;
  referralMadeAt: string;
  transactionCompletedAt?: string | null;
  fatimaRecommendation?: string | null;
}

interface ReferenceCodeDisplayProps {
  code: ReferenceCode;
  showDetails?: boolean;
  compact?: boolean;
  showActions?: boolean;
  showAnalytics?: boolean;
  showMatching?: boolean;
}

export function ReferenceCodeDisplay({ 
  code, 
  showDetails = true, 
  compact = false, 
  showActions = true,
  showAnalytics = false,
  showMatching = false
}: ReferenceCodeDisplayProps) {
  const { toast } = useToast();

  // Fetch reference analytics if enabled
  const { data: referenceAnalytics } = useQuery({
    queryKey: [`/api/references/${code.referenceCode}/analytics`],
    enabled: showAnalytics && !!code.referenceCode
  });

  // Fetch seller matches if enabled
  const { data: sellerMatches } = useQuery({
    queryKey: [`/api/references/${code.referenceCode}/matches`],
    enabled: showMatching && !!code.referenceCode
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4 text-orange-500" />;
      case 'contacted': return <AlertCircle className="w-4 h-4 text-blue-500" />;
      case 'negotiating': return <AlertCircle className="w-4 h-4 text-purple-500" />;
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'expired': return <XCircle className="w-4 h-4 text-gray-400" />;
      case 'abandoned': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'contacted': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'negotiating': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'expired': return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
      case 'abandoned': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(code.referenceCode);
      toast({
        title: "📋 Code Copied!",
        description: `Reference ${code.referenceCode} copied to clipboard`,
        duration: 2000
      });
    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = code.referenceCode;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      
      toast({
        title: "📋 Code Copied!",
        description: `Reference ${code.referenceCode} copied to clipboard`,
        duration: 2000
      });
    }
  };

  const generateQRCode = () => {
    // Generate QR code URL (using a simple QR service for now)
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(code.referenceCode)}`;
    
    // Open QR code in new window/modal
    window.open(qrUrl, '_blank', 'width=250,height=250');
  };

  const shareReference = async () => {
    const shareData = {
      title: `Empawa Transaction Reference`,
      text: `My Empawa reference code for ${code.productType}: ${code.referenceCode}`,
      url: `https://empawa.app/reference/${code.referenceCode}`
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.log('Sharing cancelled');
      }
    } else {
      // Fallback to copying
      copyToClipboard();
    }
  };

  const isExpired = new Date(code.expiresAt) < new Date();
  const timeLeft = isExpired ? null : formatDistanceToNow(new Date(code.expiresAt), { addSuffix: true });

  if (compact) {
    return (
      <div className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg" data-testid={`reference-code-compact-${code.referenceCode}`}>
        <div className="flex items-center gap-1">
          {getStatusIcon(code.status)}
          <span className="font-mono text-sm font-semibold text-blue-600 dark:text-blue-400">
            {code.referenceCode}
          </span>
        </div>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {code.productType}
        </span>
        {showActions && (
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={copyToClipboard}
            data-testid={`button-copy-${code.referenceCode}`}
          >
            <Copy className="w-3 h-3" />
          </Button>
        )}
      </div>
    );
  }

  return (
    <Card className="w-full" data-testid={`reference-code-card-${code.referenceCode}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            {getStatusIcon(code.status)}
            <div>
              <div className="font-mono text-lg font-bold text-blue-600 dark:text-blue-400">
                {code.referenceCode}
              </div>
              <Badge className={getStatusColor(code.status)}>
                {code.status.charAt(0).toUpperCase() + code.status.slice(1)}
              </Badge>
            </div>
          </div>
          
          {showActions && (
            <div className="flex gap-1">
              <Button 
                size="sm" 
                variant="outline" 
                onClick={generateQRCode}
                data-testid={`button-qr-${code.referenceCode}`}
              >
                <QrCode className="w-4 h-4" />
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                onClick={copyToClipboard}
                data-testid={`button-copy-${code.referenceCode}`}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>

        {showDetails && (
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Product:</span>
              <span className="font-semibold">{code.productType}</span>
            </div>
            
            {code.quantity && (
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Quantity:</span>
                <span>{code.quantity}</span>
              </div>
            )}
            
            {code.estimatedPrice && (
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Est. Price:</span>
                <span className="font-semibold text-green-600">GH₵{code.estimatedPrice}</span>
              </div>
            )}
            
            {code.actualPrice && (
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Final Price:</span>
                <span className="font-semibold text-blue-600">GH₵{code.actualPrice}</span>
              </div>
            )}
            
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Created:</span>
              <span>{formatDistanceToNow(new Date(code.referralMadeAt), { addSuffix: true })}</span>
            </div>
            
            {!isExpired && timeLeft && (
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Expires:</span>
                <span className="text-orange-600 font-medium">{timeLeft}</span>
              </div>
            )}
            
            {isExpired && (
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Status:</span>
                <span className="text-red-600 font-medium">Expired</span>
              </div>
            )}
          </div>
        )}

        {code.fatimaRecommendation && showDetails && (
          <div className="mt-3 p-2 bg-blue-50 dark:bg-blue-900/20 rounded border-l-2 border-blue-200 dark:border-blue-700">
            <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Fatima's Note:</div>
            <div className="text-sm text-gray-700 dark:text-gray-300">
              {code.fatimaRecommendation}
            </div>
          </div>
        )}

        {/* Enhanced Analytics Section */}
        {showAnalytics && referenceAnalytics && showDetails && (
          <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 rounded">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-green-700 dark:text-green-300">Reference Analytics</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-gray-600 dark:text-gray-400">Views:</span>
                <span className="ml-1 font-medium">{referenceAnalytics.views || 0}</span>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400">Scans:</span>
                <span className="ml-1 font-medium">{referenceAnalytics.qrScans || 0}</span>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400">Interest:</span>
                <span className="ml-1 font-medium text-blue-600">{referenceAnalytics.buyerInterest || 0}%</span>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400">Conversion:</span>
                <span className="ml-1 font-medium text-green-600">{referenceAnalytics.conversionRate || 0}%</span>
              </div>
            </div>
          </div>
        )}

        {/* Seller Matching Section */}
        {showMatching && sellerMatches?.matches?.length > 0 && showDetails && (
          <div className="mt-3 p-3 bg-purple-50 dark:bg-purple-900/20 rounded">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-700 dark:text-purple-300">Recommended Sellers</span>
            </div>
            <div className="space-y-2">
              {sellerMatches.matches.slice(0, 2).map((match: any, idx: number) => (
                <div key={idx} className="text-xs bg-white dark:bg-gray-800 p-2 rounded border">
                  <div className="font-medium">{match.seller.name}</div>
                  <div className="text-gray-600 dark:text-gray-400">
                    📍 {match.seller.location} • ⭐ {(match.matchScore * 100).toFixed(0)}% match
                  </div>
                  {match.reasons[0] && (
                    <div className="text-green-600 dark:text-green-400 mt-1">
                      {match.reasons[0]}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {showActions && (
          <div className="mt-3 flex gap-2">
            <Button 
              size="sm" 
              onClick={shareReference} 
              className="flex-1"
              data-testid={`button-share-${code.referenceCode}`}
            >
              Share Reference
            </Button>
            
            {showMatching && (
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => {
                  toast({
                    title: "🔍 Finding Sellers",
                    description: "Searching for the best matches...",
                    duration: 3000
                  });
                }}
                data-testid={`button-find-sellers-${code.referenceCode}`}
              >
                <Users className="w-3 h-3 mr-1" />
                Find Sellers
              </Button>
            )}
            
            {code.status === 'contacted' && (
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => {
                  toast({
                    title: "💳 Payment Setup",
                    description: "Setting up secure payment...",
                    duration: 3000
                  });
                }}
                data-testid={`button-setup-payment-${code.referenceCode}`}
              >
                <CreditCard className="w-3 h-3 mr-1" />
                Setup Payment
              </Button>
            )}
            
            {code.status === 'pending' && !isExpired && (
              <Button 
                size="sm" 
                variant="outline" 
                onClick={() => {
                  toast({
                    title: "Status Updated",
                    description: "Marked as contacted",
                    duration: 2000
                  });
                }}
                data-testid={`button-contacted-${code.referenceCode}`}
              >
                Mark Contacted
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Component for displaying multiple reference codes
interface ReferenceCodeListProps {
  codes: ReferenceCode[];
  title?: string;
  emptyMessage?: string;
  compact?: boolean;
  showActions?: boolean;
}

export function ReferenceCodeList({ 
  codes, 
  title = "Your Reference Codes", 
  emptyMessage = "No reference codes yet",
  compact = false,
  showActions = true 
}: ReferenceCodeListProps) {
  if (codes.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400" data-testid="empty-reference-codes">
        <QrCode className="w-12 h-12 mx-auto mb-2 opacity-50" />
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3" data-testid="reference-code-list">
      {title && (
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
      )}
      {codes.map((code) => (
        <ReferenceCodeDisplay
          key={code.id}
          code={code}
          compact={compact}
          showActions={showActions}
        />
      ))}
    </div>
  );
}