import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { 
  User, 
  Phone, 
  MapPin, 
  Calendar, 
  Award, 
  LogOut,
  Edit,
  Star,
  TrendingUp,
  Shield
} from 'lucide-react';

export default function AmbassadorProfile() {
  const { user, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  
  // Mock ambassador profile data - in real app this would come from API
  const ambassadorProfile = {
    tier: 'Trusted Ambassador',
    tierLevel: 'yellow' as const,
    joinedDate: '2024-08-15',
    territory: 'Kaneshie Market Area',
    totalShopsRecruited: 12,
    totalEarnings: 1247.50,
    rating: 4.7,
    successRate: 68,
    achievements: [
      'First 10 Shops',
      'Monthly Target Achiever',
      'Top Regional Performer',
      'Customer Satisfaction Hero'
    ]
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'green': return 'bg-green-100 text-green-700 border-green-300';
      case 'yellow': return 'bg-yellow-100 text-yellow-700 border-yellow-300';  
      case 'red': return 'bg-red-100 text-red-700 border-red-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'green': return '🌟';
      case 'yellow': return '⭐';
      case 'red': return '🔰';
      default: return '👤';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      <div className="max-w-4xl mx-auto px-4 py-6">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center text-2xl">
                {getTierIcon(ambassadorProfile.tierLevel)}
              </div>
              <div>
                <h1 className="text-2xl font-bold" data-testid="ambassador-name">
                  {user?.name || 'Ambassador'}
                </h1>
                <Badge className={`${getTierColor(ambassadorProfile.tierLevel)} border`}>
                  {ambassadorProfile.tier}
                </Badge>
                <div className="flex items-center mt-2 text-blue-100">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span>{ambassadorProfile.territory}</span>
                </div>
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              className="border-white text-white hover:bg-white hover:text-blue-600"
              onClick={() => setIsEditing(!isEditing)}
              data-testid="edit-profile-button"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <TrendingUp className="w-8 h-8 mx-auto text-green-600 mb-2" />
              <p className="text-2xl font-bold text-green-600">
                ₵{ambassadorProfile.totalEarnings.toFixed(2)}
              </p>
              <p className="text-sm text-gray-600">Total Earnings</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <Award className="w-8 h-8 mx-auto text-blue-600 mb-2" />
              <p className="text-2xl font-bold text-blue-600">
                {ambassadorProfile.totalShopsRecruited}
              </p>
              <p className="text-sm text-gray-600">Shops Recruited</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <Star className="w-8 h-8 mx-auto text-yellow-600 mb-2" />
              <p className="text-2xl font-bold text-yellow-600">
                {ambassadorProfile.rating}
              </p>
              <p className="text-sm text-gray-600">Rating</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <Shield className="w-8 h-8 mx-auto text-purple-600 mb-2" />
              <p className="text-2xl font-bold text-purple-600">
                {ambassadorProfile.successRate}%
              </p>
              <p className="text-sm text-gray-600">Success Rate</p>
            </CardContent>
          </Card>
        </div>

        {/* Profile Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="w-5 h-5 mr-2" />
              Profile Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input 
                  id="name"
                  value={user?.name || ''}
                  disabled={!isEditing}
                  data-testid="input-name"
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input 
                  id="phone"
                  value={user?.phone || ''}
                  disabled={!isEditing}
                  data-testid="input-phone"
                />
              </div>
              <div>
                <Label htmlFor="territory">Territory</Label>
                <Input 
                  id="territory"
                  value={ambassadorProfile.territory}
                  disabled={!isEditing}
                  data-testid="input-territory"
                />
              </div>
              <div>
                <Label htmlFor="joined">Joined Date</Label>
                <Input 
                  id="joined"
                  value={new Date(ambassadorProfile.joinedDate).toLocaleDateString()}
                  disabled
                  data-testid="text-joined-date"
                />
              </div>
            </div>
            
            {isEditing && (
              <div className="flex space-x-4 pt-4">
                <Button className="flex-1" data-testid="button-save-profile">
                  Save Changes
                </Button>
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setIsEditing(false)}
                  data-testid="button-cancel-edit"
                >
                  Cancel
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Achievements */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Award className="w-5 h-5 mr-2" />
              Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {ambassadorProfile.achievements.map((achievement, index) => (
                <div 
                  key={index}
                  className="bg-gradient-to-r from-yellow-100 to-orange-100 border border-yellow-200 rounded-lg p-3 text-center"
                  data-testid={`achievement-${index}`}
                >
                  <div className="text-2xl mb-1">🏆</div>
                  <p className="text-sm font-medium text-gray-700">{achievement}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Separator className="my-6" />

        {/* Logout Section */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Account Actions</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Manage your ambassador account
                </p>
              </div>
              <Button 
                variant="destructive" 
                onClick={logout}
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}