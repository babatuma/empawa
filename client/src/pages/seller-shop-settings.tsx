import { useState } from 'react';
import { Link } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Store, 
  Edit3, 
  Camera, 
  MapPin, 
  Phone, 
  Save, 
  Check,
  Star,
  Shield,
  Plus,
  Package,
  Grid,
  Settings,
  Users,
  DollarSign
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';

export default function SellerShopSettings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  
  // Mock seller shop data
  const [shopData, setShopData] = useState({
    shopName: "Mama Akosua's Store",
    description: "Fresh produce and household items in East Legon. Quality guaranteed!",
    location: "East Legon, Accra",
    phone: "+233244123456",
    coverImage: null,
    profileImage: null,
    verified: true,
    rating: 4.8,
    totalSales: 1247
  });

  const handleSave = () => {
    setIsEditing(false);
    toast({
      title: "Shop Updated! ✅",
      description: "Your shop profile has been saved successfully.",
      duration: 3000,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto space-y-6">
        
        {/* CUSTOMER TRUST HERO - Like Uber Driver Profile */}
        <Card className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white border-0 rounded-none md:rounded-b-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-xl font-bold">Customer Experience</h1>
                  <div className="flex items-center space-x-2">
                    <Shield className="w-4 h-4" />
                    <span className="text-blue-100">Building Trust</span>
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white/20"
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? <Save className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
              </Button>
            </div>

            {/* TRUST METRICS - Hero Focus */}
            <div className="space-y-4">
              <div className="text-center">
                <div className="text-4xl font-bold text-white mb-1 flex items-center justify-center gap-2">
                  <Star className="w-8 h-8 fill-yellow-300 text-yellow-300" />
                  {shopData.rating}
                </div>
                <div className="text-blue-200">Customer Rating</div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/10 rounded-lg p-3 text-center">
                  <div className="text-xl font-bold">{shopData.totalSales}</div>
                  <div className="text-blue-200 text-sm">Happy Customers</div>
                </div>
                <div className="bg-white/10 rounded-lg p-3 text-center">
                  <div className="text-xl font-bold">97%</div>
                  <div className="text-blue-200 text-sm">Response Rate</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CUSTOMER ACTION BUTTONS - Trust Building Focus */}
        <div className="px-4 space-y-4">
          
          {/* Update Storefront - Customer sees this */}
          <Card className="p-1 bg-gradient-to-r from-pink-500 to-rose-500 shadow-2xl rounded-3xl">
            <Button 
              size="lg" 
              className="w-full h-16 bg-white text-rose-600 hover:bg-rose-50 border-0 text-lg font-bold rounded-3xl transition-all duration-200 active:scale-95"
              data-testid="button-update-storefront"
              onClick={() => setIsEditing(!isEditing)}
            >
              <Edit3 className="w-6 h-6 mr-3" />
              {isEditing ? "SAVE CHANGES" : "UPDATE STOREFRONT"}
            </Button>
          </Card>

          {/* Manage Products - Customer Discovery */}
          <Card className="p-1 bg-gradient-to-r from-green-500 to-emerald-500 shadow-2xl rounded-3xl">
            <Link href="/seller/add-product">
              <Button 
                size="lg" 
                className="w-full h-16 bg-white text-emerald-600 hover:bg-emerald-50 border-0 text-lg font-bold rounded-3xl transition-all duration-200 active:scale-95"
                data-testid="button-manage-products"
              >
                <Package className="w-6 h-6 mr-3" />
                MANAGE PRODUCTS
              </Button>
            </Link>
          </Card>

          {/* View As Customer - See What They See */}
          <Card className="p-1 bg-gradient-to-r from-purple-500 to-violet-500 shadow-2xl rounded-3xl">
            <Button 
              size="lg" 
              className="w-full h-16 bg-white text-violet-600 hover:bg-violet-50 border-0 text-lg font-bold rounded-3xl transition-all duration-200 active:scale-95"
              data-testid="button-preview-shop"
            >
              <Grid className="w-6 h-6 mr-3" />
              PREVIEW MY SHOP
            </Button>
          </Card>
        </div>

        {/* Customer-Facing Profile */}
        <Card className="mx-4">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>What Customers See</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            
            {/* Profile Image */}
            <div className="flex items-center space-x-4">
              <Avatar className="w-16 h-16">
                <AvatarImage src={shopData.profileImage || undefined} />
                <AvatarFallback className="bg-green-100 text-green-600">
                  <Store className="w-8 h-8" />
                </AvatarFallback>
              </Avatar>
              {isEditing && (
                <Button variant="outline" size="sm">
                  <Camera className="w-4 h-4 mr-2" />
                  Change Photo
                </Button>
              )}
            </div>

            {/* Shop Name */}
            <div>
              <Label htmlFor="shopName">Shop Name</Label>
              {isEditing ? (
                <Input
                  id="shopName"
                  value={shopData.shopName}
                  onChange={(e) => setShopData({...shopData, shopName: e.target.value})}
                />
              ) : (
                <div className="text-lg font-medium">{shopData.shopName}</div>
              )}
            </div>

            {/* Description */}
            <div>
              <Label htmlFor="description">Description</Label>
              {isEditing ? (
                <Textarea
                  id="description"
                  value={shopData.description}
                  onChange={(e) => setShopData({...shopData, description: e.target.value})}
                  rows={3}
                />
              ) : (
                <div className="text-gray-600">{shopData.description}</div>
              )}
            </div>

            {/* Location */}
            <div>
              <Label htmlFor="location" className="flex items-center space-x-2">
                <MapPin className="w-4 h-4" />
                <span>Location</span>
              </Label>
              {isEditing ? (
                <Input
                  id="location"
                  value={shopData.location}
                  onChange={(e) => setShopData({...shopData, location: e.target.value})}
                />
              ) : (
                <div className="text-gray-600">{shopData.location}</div>
              )}
            </div>

            {/* Phone */}
            <div>
              <Label htmlFor="phone" className="flex items-center space-x-2">
                <Phone className="w-4 h-4" />
                <span>Phone Number</span>
              </Label>
              {isEditing ? (
                <Input
                  id="phone"
                  value={shopData.phone}
                  onChange={(e) => setShopData({...shopData, phone: e.target.value})}
                />
              ) : (
                <div className="text-gray-600">{shopData.phone}</div>
              )}
            </div>

            {isEditing && (
              <div className="flex space-x-2 pt-4">
                <Button onClick={handleSave} className="flex-1">
                  <Check className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Customer Trust Building */}
        <Card className="mx-4">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="w-5 h-5" />
              <span>Build Customer Trust</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            
            {/* Trust Score Display */}
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-green-700">Trust Score</span>
                <Badge className="bg-green-500 text-white">Excellent</Badge>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-2xl font-bold text-green-600">4.8/5.0</div>
                <div className="flex">
                  {[1,2,3,4,5].map((star) => (
                    <Star key={star} className={`w-4 h-4 ${star <= 4 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                  ))}
                </div>
              </div>
              <div className="text-xs text-green-600 mt-1">Customers trust you!</div>
            </div>

            {/* Quick Navigation - Operations vs Customer */}
            <div className="space-y-2">
              <Link href="/seller">
                <Button variant="outline" className="w-full justify-start" data-testid="button-sales-operations">
                  <DollarSign className="w-4 h-4 mr-2" />
                  Back to Sales Operations
                </Button>
              </Link>
              
              <Link href="/analytics">
                <Button variant="outline" className="w-full justify-start" data-testid="button-customer-insights">
                  <Star className="w-4 h-4 mr-2" />
                  View Customer Insights
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Verification Status */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-green-500" />
                <span className="font-medium">Verification Status</span>
              </div>
              <Badge variant="secondary" className="bg-green-100 text-green-700">
                Verified ✓
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}