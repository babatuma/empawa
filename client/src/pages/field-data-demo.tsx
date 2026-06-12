import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { MapPin, Camera, CheckCircle, Clock, AlertCircle, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function FieldDataDemo() {
  const { toast } = useToast();
  const [selectedCity, setSelectedCity] = useState('Accra');

  // Mock GPS coordinates for demo
  const [gpsCoords, setGpsCoords] = useState({ lat: 5.6037, lng: -0.1870, accuracy: 10 });

  // Get collector profile
  const { data: collector, isLoading: loadingCollector } = useQuery<{
    id: string;
    collectorId: string;
    territoryAssignment: string;
    status: string;
    totalSubmissions: number;
    verifiedSubmissions: number;
  }>({
    queryKey: ['/api/field-data/collectors/me'],
    retry: false
  });

  // Get collector submissions
  const { data: submissions = [] } = useQuery<Array<{
    id: string;
    productName: string;
    marketName: string;
    priceMinor: number;
    status: string;
  }>>({
    queryKey: ['/api/field-data/submissions'],
    retry: false,
    enabled: !!collector
  });

  // Get enhanced price check to show integration
  const { data: enhancedPriceCheck } = useQuery<{
    product: string;
    city: string;
    dataSource: string;
    fieldDataAvailable: boolean;
  }>({
    queryKey: ['/api/prices/tomato-fresh/Accra/enhanced'],
    retry: false
  });

  // Register as collector
  const registerCollector = useMutation({
    mutationFn: async (data: { collectorId: string; territoryAssignment: string }) => 
      apiRequest('/api/field-data/collectors', 'POST', data),
    onSuccess: () => {
      toast({
        title: "Registration Successful",
        description: "You are now registered as a field data collector!",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/field-data/collectors/me'] });
    },
    onError: (error) => {
      toast({
        title: "Registration Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Submit field data
  const submitFieldData = useMutation({
    mutationFn: async (data: any) => 
      apiRequest('/api/field-data/submissions', 'POST', data),
    onSuccess: () => {
      toast({
        title: "Data Submitted Successfully",
        description: "Your field data has been submitted for validation!",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/field-data/submissions'] });
      setFormData({
        productSlug: '',
        productName: '',
        marketName: '',
        priceMinor: '',
        quantity: '1',
        quality: 'good'
      });
    },
    onError: (error) => {
      toast({
        title: "Submission Failed", 
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const [formData, setFormData] = useState({
    productSlug: '',
    productName: '',
    marketName: '',
    priceMinor: '',
    quantity: '1',
    quality: 'good'
  });

  const handleSubmitData = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.productName || !formData.priceMinor || !formData.marketName) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const submissionData = {
      productSlug: formData.productSlug || formData.productName.toLowerCase().replace(/ /g, '-'),
      productName: formData.productName,
      category: 'vegetables', // Default category
      marketName: formData.marketName,
      stallLocation: `Section A, Row 3`, // Mock stall location
      city: selectedCity,
      region: selectedCity === 'Accra' ? 'Greater Accra' : 'Ashanti',
      priceMinor: parseInt(formData.priceMinor) * 100, // Convert cedis to pesewas
      quantity: formData.quantity,
      quality: formData.quality,
      gpsLat: gpsCoords.lat.toString(),
      gpsLng: gpsCoords.lng.toString(),
      gpsAccuracy: gpsCoords.accuracy.toString(),
      photoUrls: [`https://example.com/photo-${Date.now()}.jpg`], // Mock photo URL
      additionalNotes: `Field data collected from ${formData.marketName} market in ${selectedCity}`
    };

    submitFieldData.mutate(submissionData);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return 'bg-green-500';
      case 'pending': return 'bg-yellow-500';
      case 'rejected': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified': return <CheckCircle className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'rejected': return <AlertCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4 pb-32 mb-safe">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Market Data Collection System
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-4">
            Internal Operations Dashboard
          </p>
          <Badge className="bg-blue-600 text-white px-4 py-2">
            <Users className="w-4 h-4 mr-2" />
            Operations Tool
          </Badge>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid grid-cols-2 md:grid-cols-4 w-full h-auto">
            <TabsTrigger value="overview" className="text-xs md:text-sm px-2 py-3">
              Status
            </TabsTrigger>
            <TabsTrigger value="register" className="text-xs md:text-sm px-2 py-3">
              Collectors
            </TabsTrigger>
            <TabsTrigger value="submit" className="text-xs md:text-sm px-2 py-3">
              Submit
            </TabsTrigger>
            <TabsTrigger value="integration" className="text-xs md:text-sm px-2 py-3">
              Integration
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Users className="w-5 h-5 mr-2 text-blue-600" />
                    Data Collection Network
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Trained field agents collect real-time market data from 
                    major trading centers across Ghana for accurate pricing information.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <MapPin className="w-5 h-5 mr-2 text-green-600" />
                    Location Verification
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    All data submissions include GPS coordinates and location details 
                    to ensure accurate market representation and data integrity.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <CheckCircle className="w-5 h-5 mr-2 text-purple-600" />
                    Data Validation
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Automated validation checks and manual review processes 
                    ensure high-quality market data for price accuracy.
                  </p>
                </CardContent>
              </Card>
            </div>

            {enhancedPriceCheck && (
              <Card>
                <CardHeader>
                  <CardTitle>Data Integration Status</CardTitle>
                  <CardDescription>
                    Real-time data integration with pricing system
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Product:</span>
                      <span className="font-medium">{enhancedPriceCheck.product}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>City:</span>
                      <span className="font-medium">{enhancedPriceCheck.city}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Data Source:</span>
                      <Badge variant={enhancedPriceCheck.dataSource === 'field_verified' ? 'default' : 'secondary'}>
                        {enhancedPriceCheck.dataSource}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Field Data Available:</span>
                      <Badge variant={enhancedPriceCheck.fieldDataAvailable ? 'default' : 'secondary'}>
                        {enhancedPriceCheck.fieldDataAvailable ? 'Yes' : 'No'}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="register">
            <Card>
              <CardHeader>
                <CardTitle>Data Collector Registration</CardTitle>
                <CardDescription>
                  Register field agents for data collection operations
                </CardDescription>
              </CardHeader>
              <CardContent>
                {collector ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <h3 className="font-medium text-green-900 dark:text-green-100 mb-2">
                        Active Collector
                      </h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Collector ID:</span>
                          <span className="font-mono">{collector.collectorId}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Territory:</span>
                          <span>{collector.territoryAssignment}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Status:</span>
                          <Badge className={collector.status === 'active' ? 'bg-green-600' : 'bg-yellow-600'}>
                            {collector.status}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Total Submissions:</span>
                          <span>{collector.totalSubmissions}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Verified:</span>
                          <span>{collector.verifiedSubmissions}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      registerCollector.mutate({
                        collectorId: formData.get('collectorId') as string,
                        territoryAssignment: formData.get('territory') as string,
                      });
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <Label htmlFor="collectorId">Collector ID</Label>
                      <Input
                        id="collectorId"
                        name="collectorId"
                        placeholder="e.g., UG-2024-001"
                        required
                        data-testid="input-collector-id"
                      />
                    </div>
                    <div>
                      <Label htmlFor="territory">Territory Assignment</Label>
                      <Select name="territory" required>
                        <SelectTrigger data-testid="select-territory">
                          <SelectValue placeholder="Select territory" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Accra-Central">Accra Central Markets</SelectItem>
                          <SelectItem value="Accra-East">Accra East Markets</SelectItem>
                          <SelectItem value="Kumasi-Central">Kumasi Central Markets</SelectItem>
                          <SelectItem value="Tamale-Central">Tamale Central Markets</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button 
                      type="submit" 
                      disabled={registerCollector.isPending}
                      data-testid="button-register-collector"
                    >
                      {registerCollector.isPending ? 'Registering...' : 'Register as Collector'}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="submit">
            <Card>
              <CardHeader>
                <CardTitle>Submit Field Data</CardTitle>
                <CardDescription>
                  Collect and submit market price data
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!collector ? (
                  <div className="text-center py-8">
                    <p className="text-gray-600 dark:text-gray-300 mb-4">
                      You must register as a collector first
                    </p>
                    <Button variant="outline">
                      Register as Collector
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitData} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="productName">Product Name *</Label>
                        <Input
                          id="productName"
                          value={formData.productName}
                          onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                          placeholder="e.g., Fresh Tomatoes"
                          required
                          data-testid="input-product-name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="marketName">Market Name *</Label>
                        <Input
                          id="marketName"
                          value={formData.marketName}
                          onChange={(e) => setFormData({ ...formData, marketName: e.target.value })}
                          placeholder="e.g., Makola Market"
                          required
                          data-testid="input-market-name"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="price">Price (₵) *</Label>
                        <Input
                          id="price"
                          type="number"
                          step="0.01"
                          value={formData.priceMinor}
                          onChange={(e) => setFormData({ ...formData, priceMinor: e.target.value })}
                          placeholder="8.50"
                          required
                          data-testid="input-price"
                        />
                      </div>
                      <div>
                        <Label htmlFor="quantity">Quantity</Label>
                        <Input
                          id="quantity"
                          value={formData.quantity}
                          onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                          placeholder="1 kg"
                          data-testid="input-quantity"
                        />
                      </div>
                      <div>
                        <Label htmlFor="quality">Quality</Label>
                        <Select 
                          value={formData.quality} 
                          onValueChange={(value) => setFormData({ ...formData, quality: value })}
                        >
                          <SelectTrigger data-testid="select-quality">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="excellent">Excellent</SelectItem>
                            <SelectItem value="good">Good</SelectItem>
                            <SelectItem value="fair">Fair</SelectItem>
                            <SelectItem value="poor">Poor</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label>City</Label>
                      <Select value={selectedCity} onValueChange={setSelectedCity}>
                        <SelectTrigger data-testid="select-city">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Accra">Accra</SelectItem>
                          <SelectItem value="Kumasi">Kumasi</SelectItem>
                          <SelectItem value="Tamale">Tamale</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center space-x-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <MapPin className="w-4 h-4 text-blue-600" />
                      <span className="text-sm text-blue-900 dark:text-blue-100">
                        GPS: {gpsCoords.lat.toFixed(4)}, {gpsCoords.lng.toFixed(4)} 
                        (±{gpsCoords.accuracy}m)
                      </span>
                    </div>

                    <div className="flex items-center space-x-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <Camera className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-green-900 dark:text-green-100">
                        Photo verification enabled
                      </span>
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full" 
                      disabled={submitFieldData.isPending}
                      data-testid="button-submit-data"
                    >
                      {submitFieldData.isPending ? 'Submitting...' : 'Submit Field Data'}
                    </Button>
                  </form>
                )}

                {submissions && submissions.length > 0 && (
                  <div className="mt-8">
                    <h3 className="font-medium mb-4">Recent Submissions</h3>
                    <div className="space-y-2">
                      {submissions.slice(0, 5).map((submission) => (
                        <div 
                          key={submission.id} 
                          className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                        >
                          <div>
                            <span className="font-medium">{submission.productName}</span>
                            <span className="text-sm text-gray-600 dark:text-gray-300 ml-2">
                              @ {submission.marketName}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium">
                              ₵{(submission.priceMinor / 100).toFixed(2)}
                            </span>
                            <Badge className={getStatusColor(submission.status)}>
                              {getStatusIcon(submission.status)}
                              <span className="ml-1">{submission.status}</span>
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="integration">
            <Card>
              <CardHeader>
                <CardTitle>Data Integration Overview</CardTitle>
                <CardDescription>
                  How field data integrates with pricing system
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">Standard Pricing</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Data Source:</span>
                          <Badge variant="secondary">Historical</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Accuracy:</span>
                          <span>±15-20%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Update Frequency:</span>
                          <span>Weekly</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 border-2 border-green-500 rounded-lg bg-green-50 dark:bg-green-900/20">
                      <h4 className="font-medium mb-2 text-green-900 dark:text-green-100">
                        Field Data Enhanced
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Data Source:</span>
                          <Badge className="bg-green-600">Real-time</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Accuracy:</span>
                          <span>±5-8%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Update Frequency:</span>
                          <span>Daily</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <h4 className="font-medium mb-2 text-blue-900 dark:text-blue-100">
                      System Benefits
                    </h4>
                    <ul className="space-y-1 text-sm text-blue-800 dark:text-blue-200">
                      <li>• High-quality data collection from field agents</li>
                      <li>• GPS-verified locations for accuracy</li>
                      <li>• Automated validation and quality control</li>
                      <li>• Real-time price updates for better customer service</li>
                      <li>• Comprehensive market coverage across Ghana</li>
                    </ul>
                  </div>

                  {enhancedPriceCheck && (
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">Live API Response Example</h4>
                      <pre className="text-xs bg-gray-100 dark:bg-gray-800 p-3 rounded overflow-x-auto">
                        {JSON.stringify(enhancedPriceCheck, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}