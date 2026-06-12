import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { 
  Camera, 
  MapPin, 
  Send, 
  CheckCircle, 
  AlertCircle,
  Smartphone,
  Clock,
  TrendingUp,
  Star
} from 'lucide-react';

interface CollectorProfile {
  id: string;
  name: string;
  phone: string;
  accuracyScore: number;
  totalReports: number;
  assignedMarkets: string[];
  status: 'active' | 'inactive';
}

interface PriceSubmission {
  product: string;
  price: number;
  market: string;
  unit: string;
  notes?: string;
  photos?: File[];
}

interface RecentSubmission {
  id: string;
  product: string;
  price: number;
  market: string;
  timestamp: string;
  status: 'pending' | 'verified' | 'rejected';
  qualityScore: number;
}

function CollectorApp() {
  const [submission, setSubmission] = useState<PriceSubmission>({
    product: '',
    price: 0,
    market: '',
    unit: 'kg',
    notes: ''
  });
  const [location, setLocation] = useState<{lat: number; lng: number} | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Mock collector profile (in production, this would be authenticated)
  const collectorProfile: CollectorProfile = {
    id: 'COL_001',
    name: 'Akua Mensah',
    phone: '+233501234567',
    accuracyScore: 94.8,
    totalReports: 423,
    assignedMarkets: ['Makola Market', 'Kaneshie Market', 'Tema Community 1 Market'],
    status: 'active'
  };

  // Available products and markets
  const products = [
    'Tomato', 'Maize', 'Rice', 'Yam', 'Cassava', 'Onion', 
    'Pepper', 'Plantain', 'Cocoyam', 'Gari', 'Palm Oil'
  ];

  const units = ['kg', 'bag', 'bowl', 'tuber', 'bunch', 'bottle', 'piece'];

  // Get location on component mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.log('Location access denied or failed:', error);
        }
      );
    }

    // Monitor online status
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Get recent submissions
  const { data: recentSubmissions } = useQuery({
    queryKey: ['/api/collector/submissions', collectorProfile.id],
    queryFn: () => {
      // Mock data - in production this would fetch from API
      const mockSubmissions: RecentSubmission[] = [
        {
          id: '1',
          product: 'Tomato',
          price: 4.50,
          market: 'Makola Market',
          timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          status: 'verified',
          qualityScore: 95
        },
        {
          id: '2',
          product: 'Maize',
          price: 3.80,
          market: 'Kaneshie Market',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          status: 'pending',
          qualityScore: 88
        }
      ];
      return Promise.resolve(mockSubmissions);
    },
    refetchInterval: 30000
  });

  // Submit price report
  const submitPrice = useMutation({
    mutationFn: async (data: PriceSubmission) => {
      // In production, this would submit to the API
      const submissionData = {
        ...data,
        collectorId: collectorProfile.id,
        location: location,
        timestamp: new Date().toISOString(),
        submissionMethod: 'mobile_app'
      };

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      return submissionData;
    },
    onSuccess: () => {
      toast({
        title: "Price Submitted Successfully",
        description: "Your price report has been recorded and will be verified shortly.",
      });
      
      // Reset form
      setSubmission({
        product: '',
        price: 0,
        market: '',
        unit: 'kg',
        notes: ''
      });

      // Refresh submissions
      queryClient.invalidateQueries({ queryKey: ['/api/collector/submissions'] });
    },
    onError: () => {
      toast({
        title: "Submission Failed",
        description: "Please check your connection and try again. Data saved offline.",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!submission.product || !submission.price || !submission.market) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    submitPrice.mutate(submission);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'rejected': return <AlertCircle className="h-4 w-4 text-red-600" />;
      default: return <Clock className="h-4 w-4 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900" data-testid="collector-app">
      <div className="max-w-md mx-auto p-4 pb-20">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2" data-testid="app-title">
            Price Collector
          </h1>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Welcome, {collectorProfile.name}
            </p>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-xs text-gray-500">
                {isOnline ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>
        </div>

        {/* Collector Stats */}
        <Card className="mb-6" data-testid="collector-stats">
          <CardContent className="pt-6">
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{collectorProfile.accuracyScore}%</div>
                <p className="text-xs text-gray-500">Accuracy</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{collectorProfile.totalReports}</div>
                <p className="text-xs text-gray-500">Reports</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  <Star className="h-6 w-6 mx-auto" />
                </div>
                <p className="text-xs text-gray-500">Top Performer</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Connection Status Alert */}
        {!isOnline && (
          <Alert className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              You're offline. Submissions will be saved locally and sent when connection is restored.
            </AlertDescription>
          </Alert>
        )}

        {/* Price Submission Form */}
        <Card className="mb-6" data-testid="price-submission-form">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5" />
              Submit Price Report
            </CardTitle>
            <CardDescription>Record current market prices</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="product">Product *</Label>
                  <Select
                    value={submission.product}
                    onValueChange={(value) => setSubmission({...submission, product: value})}
                  >
                    <SelectTrigger data-testid="product-select">
                      <SelectValue placeholder="Select product" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map(product => (
                        <SelectItem key={product} value={product}>{product}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="unit">Unit</Label>
                  <Select
                    value={submission.unit}
                    onValueChange={(value) => setSubmission({...submission, unit: value})}
                  >
                    <SelectTrigger data-testid="unit-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {units.map(unit => (
                        <SelectItem key={unit} value={unit}>{unit}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="price">Price (GHS) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={submission.price || ''}
                  onChange={(e) => setSubmission({...submission, price: parseFloat(e.target.value) || 0})}
                  placeholder="0.00"
                  data-testid="price-input"
                />
              </div>

              <div>
                <Label htmlFor="market">Market *</Label>
                <Select
                  value={submission.market}
                  onValueChange={(value) => setSubmission({...submission, market: value})}
                >
                  <SelectTrigger data-testid="market-select">
                    <SelectValue placeholder="Select market" />
                  </SelectTrigger>
                  <SelectContent>
                    {collectorProfile.assignedMarkets.map(market => (
                      <SelectItem key={market} value={market}>{market}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="notes">Notes (optional)</Label>
                <Textarea
                  id="notes"
                  value={submission.notes}
                  onChange={(e) => setSubmission({...submission, notes: e.target.value})}
                  placeholder="Quality, vendor notes, etc."
                  rows={2}
                  data-testid="notes-textarea"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  data-testid="photo-button"
                >
                  <Camera className="h-4 w-4 mr-2" />
                  Add Photo
                </Button>
                
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  disabled={!location}
                  data-testid="location-button"
                >
                  <MapPin className={`h-4 w-4 mr-2 ${location ? 'text-green-600' : 'text-gray-400'}`} />
                  {location ? 'Located' : 'Get Location'}
                </Button>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={submitPrice.isPending}
                data-testid="submit-button"
              >
                {submitPrice.isPending ? (
                  'Submitting...'
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Submit Price Report
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Recent Submissions */}
        <Card data-testid="recent-submissions">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Recent Submissions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentSubmissions?.map((submission) => (
                <div key={submission.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{submission.product}</span>
                      <span className="text-green-600 font-bold">GHS {submission.price}</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      {submission.market} • {new Date(submission.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getStatusColor(submission.status)}>
                      {getStatusIcon(submission.status)}
                      <span className="ml-1 capitalize">{submission.status}</span>
                    </Badge>
                  </div>
                </div>
              ))}
              
              {(!recentSubmissions || recentSubmissions.length === 0) && (
                <p className="text-gray-500 text-center py-4">No recent submissions</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default CollectorApp;