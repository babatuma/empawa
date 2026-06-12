import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Star, Users, Trophy, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface ShareStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ShareStoryModal({ isOpen, onClose }: ShareStoryModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    role: '',
    achievement: '',
    story: '',
    savedAmount: '',
    businessGrowth: ''
  });

  const shareStoryMutation = useMutation({
    mutationFn: (data: typeof formData) => 
      apiRequest('/api/community/share-story', 'POST', data),
    onSuccess: () => {
      toast({
        title: "🎉 Ayekoo! Story Shared!",
        description: "Your success story inspires the whole community! Thank you for sharing.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/celebrations/community'] });
      onClose();
      setFormData({
        name: '',
        location: '',
        role: '',
        achievement: '',
        story: '',
        savedAmount: '',
        businessGrowth: ''
      });
    },
    onError: () => {
      toast({
        title: "Story sharing failed",
        description: "Could not share your story right now. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.story || !formData.role) {
      toast({
        title: "Fill required fields",
        description: "Please fill in your name, role, and story.",
        variant: "destructive"
      });
      return;
    }
    shareStoryMutation.mutate(formData);
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'buyer':
        return <DollarSign className="w-4 h-4 text-green-500" />;
      case 'seller':
        return <Trophy className="w-4 h-4 text-blue-500" />;
      case 'ambassador':
        return <Users className="w-4 h-4 text-purple-500" />;
      default:
        return <Star className="w-4 h-4 text-yellow-500" />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              🇬🇭 Share Your Success Story
            </CardTitle>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Inspire others with your Empawa journey
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <X className="w-4 h-4" />
          </Button>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Your Name *</Label>
                <Input
                  id="name"
                  placeholder="e.g., Akosua"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  data-testid="story-name-input"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  placeholder="e.g., Kumasi, Accra"
                  value={formData.location}
                  onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                  data-testid="story-location-input"
                />
              </div>
            </div>

            {/* Role Selection */}
            <div className="space-y-2">
              <Label htmlFor="role">Your Role *</Label>
              <Select value={formData.role} onValueChange={(value) => setFormData(prev => ({ ...prev, role: value }))}>
                <SelectTrigger data-testid="story-role-select">
                  <SelectValue placeholder="Select your role in Empawa" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="buyer">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-green-500" />
                      Smart Buyer
                    </div>
                  </SelectItem>
                  <SelectItem value="seller">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-blue-500" />
                      Verified Seller
                    </div>
                  </SelectItem>
                  <SelectItem value="ambassador">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-purple-500" />
                      Community Ambassador
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Achievement Highlight */}
            <div className="space-y-2">
              <Label htmlFor="achievement">Key Achievement</Label>
              <Input
                id="achievement"
                placeholder="e.g., Saved ₵200 this month, Helped 50+ customers"
                value={formData.achievement}
                onChange={(e) => setFormData(prev => ({ ...prev, achievement: e.target.value }))}
                data-testid="story-achievement-input"
              />
            </div>

            {/* Success Metrics */}
            {formData.role === 'buyer' && (
              <div className="space-y-2">
                <Label htmlFor="savedAmount">Amount Saved (₵)</Label>
                <Input
                  id="savedAmount"
                  type="number"
                  placeholder="e.g., 200"
                  value={formData.savedAmount}
                  onChange={(e) => setFormData(prev => ({ ...prev, savedAmount: e.target.value }))}
                  data-testid="story-saved-amount"
                />
              </div>
            )}

            {formData.role === 'seller' && (
              <div className="space-y-2">
                <Label htmlFor="businessGrowth">Business Growth</Label>
                <Input
                  id="businessGrowth"
                  placeholder="e.g., 50+ new customers, doubled sales"
                  value={formData.businessGrowth}
                  onChange={(e) => setFormData(prev => ({ ...prev, businessGrowth: e.target.value }))}
                  data-testid="story-business-growth"
                />
              </div>
            )}

            {/* Story Text */}
            <div className="space-y-2">
              <Label htmlFor="story">Your Story *</Label>
              <Textarea
                id="story"
                placeholder="Chale! Tell us how Empawa helped you... Write in your own words, Twi expressions welcome!"
                value={formData.story}
                onChange={(e) => setFormData(prev => ({ ...prev, story: e.target.value }))}
                rows={4}
                className="resize-none"
                data-testid="story-text-input"
              />
              <p className="text-xs text-gray-500">
                💡 Tip: Use expressions like "Chale!", "You see!", "paa!" - we love authentic Ghana language!
              </p>
            </div>

            {/* Preview */}
            {formData.name && formData.story && (
              <div className="mt-6">
                <Label className="text-sm font-medium">Preview:</Label>
                <div className="mt-2 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
                      {formData.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {formData.name}{formData.location && ` from ${formData.location}`}
                        </p>
                        {formData.role && (
                          <Badge variant="secondary" className="text-xs flex items-center gap-1">
                            {getRoleIcon(formData.role)}
                            {formData.role === 'buyer' ? 'Smart Buyer' : 
                             formData.role === 'seller' ? 'Verified Seller' : 'Ambassador'}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        "{formData.story}"
                      </p>
                      {(formData.achievement || formData.savedAmount || formData.businessGrowth) && (
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          {formData.achievement && <span>🏆 {formData.achievement}</span>}
                          {formData.savedAmount && <span>💰 ₵{formData.savedAmount} saved</span>}
                          {formData.businessGrowth && <span>📈 {formData.businessGrowth}</span>}
                          <span>📅 Just now</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
                data-testid="story-cancel-button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={shareStoryMutation.isPending}
                className="flex-1 bg-green-600 hover:bg-green-700"
                data-testid="story-submit-button"
              >
                {shareStoryMutation.isPending ? 'Sharing...' : '🎉 Share Story'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}