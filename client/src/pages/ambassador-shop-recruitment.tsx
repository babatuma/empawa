import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  MapPin, 
  Phone,
  Camera, 
  Store,
  Users,
  DollarSign,
  Plus,
  CheckCircle,
  Star,
  Clock,
  Target,
  TrendingUp,
  ShoppingBag,
  Handshake
} from 'lucide-react';

interface ShopPartner {
  id: string;
  shopName: string;
  ownerName: string;
  phone: string;
  location: string;
  categories: string[];
  status: 'pending' | 'approved' | 'active';
  monthlyRevenue?: number;
  productsCount?: number;
}

export default function AmbassadorShopRecruitment() {
  const [activeTab, setActiveTab] = useState<'recruit' | 'manage'>('recruit');
  const [isRecruiting, setIsRecruiting] = useState(false);
  
  // Mock recruited shops data
  const [recruitedShops] = useState<ShopPartner[]>([
    {
      id: '1',
      shopName: 'Mama Esi Provisions',
      ownerName: 'Esi Asante',
      phone: '+233244567890',
      location: 'Kaneshie Market, Block A',
      categories: ['groceries', 'household'],
      status: 'active',
      monthlyRevenue: 1250,
      productsCount: 45
    },
    {
      id: '2',
      shopName: 'Kofi Electronics',
      ownerName: 'Kofi Mensah',
      phone: '+233501234567',
      location: 'Circle, Shop 24',
      categories: ['electronics', 'phones'],
      status: 'pending',
      monthlyRevenue: 850,
      productsCount: 23
    }
  ]);

  const [formData, setFormData] = useState({
    shopName: '',
    ownerName: '',
    ownerPhone: '',
    shopAddress: '',
    primaryCategories: [] as string[],
    estimatedFootTraffic: '',
    averageInventoryValue: '',
    notes: '',
  });

  const categories = [
    'Groceries & Food', 'Household Items', 'Electronics', 'Clothing & Fashion',
    'Beauty & Personal Care', 'Phone Accessories', 'Stationery', 'Hardware'
  ];

  const handleInputChange = (field: string, value: string | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    setIsRecruiting(true);
    // Simulate API call
    setTimeout(() => {
      setIsRecruiting(false);
      setFormData({
        shopName: '',
        ownerName: '',
        ownerPhone: '',
        shopAddress: '',
        primaryCategories: [],
        estimatedFootTraffic: '',
        averageInventoryValue: '',
        notes: '',
      });
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white py-8">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-3xl font-bold mb-2">🏪 Shop Partner Recruitment</h1>
          <p className="text-green-100">
            Grow your ambassador network by connecting local shops to Empawa
          </p>
          
          <div className="flex items-center space-x-6 mt-4 text-sm">
            <div className="flex items-center">
              <Target className="w-4 h-4 mr-2" />
              Target: 50 shops
            </div>
            <div className="flex items-center">
              <CheckCircle className="w-4 h-4 mr-2" />
              Recruited: {recruitedShops.length} shops
            </div>
            <div className="flex items-center">
              <DollarSign className="w-4 h-4 mr-2" />
              Earnings: GH₵{(recruitedShops.reduce((sum, shop) => sum + (shop.monthlyRevenue || 0), 0) * 0.05).toFixed(0)}/month
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg mb-6">
          <Button
            variant={activeTab === 'recruit' ? 'default' : 'ghost'}
            className="flex-1"
            onClick={() => setActiveTab('recruit')}
            data-testid="tab-recruit"
          >
            <Plus className="w-4 h-4 mr-2" />
            Recruit New Shop
          </Button>
          <Button
            variant={activeTab === 'manage' ? 'default' : 'ghost'}
            className="flex-1"
            onClick={() => setActiveTab('manage')}
            data-testid="tab-manage"
          >
            <Store className="w-4 h-4 mr-2" />
            Manage Partners ({recruitedShops.length})
          </Button>
        </div>

        {/* Recruit New Shop Tab */}
        {activeTab === 'recruit' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Handshake className="w-5 h-5 mr-2" />
                Add New Shop Partner
              </CardTitle>
              <CardDescription>
                Help local shop owners join the digital economy. Earn 5% commission on all their sales!
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Shop Basic Information */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Shop Information</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="shopName">Shop Name *</Label>
                    <Input
                      id="shopName"
                      value={formData.shopName}
                      onChange={(e) => handleInputChange('shopName', e.target.value)}
                      placeholder="e.g., Mama Ama Provisions"
                      data-testid="input-shop-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ownerName">Owner Name *</Label>
                    <Input
                      id="ownerName"
                      value={formData.ownerName}
                      onChange={(e) => handleInputChange('ownerName', e.target.value)}
                      placeholder="e.g., Ama Asante"
                      data-testid="input-owner-name"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="ownerPhone">Owner Phone *</Label>
                    <Input
                      id="ownerPhone"
                      value={formData.ownerPhone}
                      onChange={(e) => handleInputChange('ownerPhone', e.target.value)}
                      placeholder="+233 XX XXX XXXX"
                      data-testid="input-owner-phone"
                    />
                  </div>
                  <div>
                    <Label htmlFor="estimatedFootTraffic">Daily Customers *</Label>
                    <Select onValueChange={(value) => handleInputChange('estimatedFootTraffic', value)}>
                      <SelectTrigger data-testid="select-foot-traffic">
                        <SelectValue placeholder="How busy is this shop?" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="10-30">10-30 customers/day</SelectItem>
                        <SelectItem value="30-80">30-80 customers/day</SelectItem>
                        <SelectItem value="80-150">80-150 customers/day</SelectItem>
                        <SelectItem value="150+">150+ customers/day</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="shopAddress">Shop Address *</Label>
                  <Textarea
                    id="shopAddress"
                    value={formData.shopAddress}
                    onChange={(e) => handleInputChange('shopAddress', e.target.value)}
                    placeholder="Full address with landmarks (e.g., Kaneshie Market, Block B, Stall 45)"
                    data-testid="textarea-shop-address"
                  />
                </div>
              </div>

              <Separator />

              {/* Business Details */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Business Details</h3>
                
                <div>
                  <Label>Primary Categories *</Label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                    {categories.map((category) => (
                      <Button
                        key={category}
                        variant={formData.primaryCategories.includes(category) ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => {
                          const current = formData.primaryCategories;
                          if (current.includes(category)) {
                            handleInputChange('primaryCategories', current.filter(c => c !== category));
                          } else {
                            handleInputChange('primaryCategories', [...current, category]);
                          }
                        }}
                        className="justify-start h-auto py-2 px-3"
                        data-testid={`category-${category.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        {category}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="averageInventoryValue">Estimated Inventory Value</Label>
                  <Select onValueChange={(value) => handleInputChange('averageInventoryValue', value)}>
                    <SelectTrigger data-testid="select-inventory-value">
                      <SelectValue placeholder="Approximate total stock value" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="500-2000">GH₵500 - GH₵2,000</SelectItem>
                      <SelectItem value="2000-5000">GH₵2,000 - GH₵5,000</SelectItem>
                      <SelectItem value="5000-15000">GH₵5,000 - GH₵15,000</SelectItem>
                      <SelectItem value="15000+">GH₵15,000+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="notes">Additional Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    placeholder="Any special notes about this shop, owner's concerns, or partnership details..."
                    data-testid="textarea-notes"
                  />
                </div>
              </div>

              {/* Recruitment Benefits Display */}
              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">💰 Your Earnings from this Partnership:</h4>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="text-center">
                    <div className="font-bold text-green-600">5%</div>
                    <div className="text-gray-600 dark:text-gray-400">Commission per sale</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-blue-600">GH₵50</div>
                    <div className="text-gray-600 dark:text-gray-400">Recruitment bonus</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-purple-600">GH₵200+</div>
                    <div className="text-gray-600 dark:text-gray-400">Monthly potential</div>
                  </div>
                </div>
              </div>

              <Button
                onClick={handleSubmit}
                className="w-full bg-green-600 hover:bg-green-700"
                disabled={isRecruiting || !formData.shopName || !formData.ownerName}
                data-testid="button-submit-shop"
              >
                {isRecruiting ? (
                  <>
                    <Clock className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Shop Partner
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Manage Partners Tab */}
        {activeTab === 'manage' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Your Shop Network</h2>
              <Badge variant="secondary">{recruitedShops.length} Active Partners</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recruitedShops.map((shop) => (
                <Card key={shop.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{shop.shopName}</CardTitle>
                      <Badge
                        variant={shop.status === 'active' ? 'default' : 'secondary'}
                        className={shop.status === 'active' ? 'bg-green-500' : ''}
                      >
                        {shop.status}
                      </Badge>
                    </div>
                    <CardDescription className="flex items-center">
                      <MapPin className="w-3 h-3 mr-1" />
                      {shop.location}
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Owner:</span>
                        <span className="font-medium">{shop.ownerName}</span>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Phone:</span>
                        <span className="font-medium">{shop.phone}</span>
                      </div>

                      {shop.status === 'active' && (
                        <>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600 dark:text-gray-400">Monthly Revenue:</span>
                            <span className="font-medium text-green-600">GH₵{shop.monthlyRevenue}</span>
                          </div>
                          
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600 dark:text-gray-400">Your Commission:</span>
                            <span className="font-bold text-blue-600">GH₵{((shop.monthlyRevenue || 0) * 0.05).toFixed(0)}</span>
                          </div>
                        </>
                      )}

                      <div className="flex flex-wrap gap-1">
                        {shop.categories.map((category) => (
                          <Badge key={category} variant="outline" className="text-xs">
                            {category}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {recruitedShops.length === 0 && (
              <div className="text-center py-12">
                <Store className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-400 mb-2">
                  No shop partners yet
                </h3>
                <p className="text-gray-500 mb-4">
                  Start recruiting local shops to build your earning network
                </p>
                <Button
                  onClick={() => setActiveTab('recruit')}
                  data-testid="button-start-recruiting"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Recruit Your First Shop
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}