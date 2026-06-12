import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Users,
  MessageCircle,
  Bell,
  ArrowLeft,
  Store,
  Play,
  Radio,
  Timer
} from "lucide-react";

interface Channel {
  id: number;
  name: string;
  handle: string;
  description?: string;
  followersCount: number;
  postsCount?: number;
  avgRating?: string;
  isFollowing?: boolean;
}

export default function ChannelDetail() {
  const params = useParams();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const channelHandle = params.id!;
  
  const { data: channel, isLoading: channelLoading } = useQuery<Channel>({
    queryKey: [`/api/channels/${channelHandle}`],
  });

  // Follow/Unfollow mutation
  const followMutation = useMutation({
    mutationFn: async () => {
      if (!channel) throw new Error('Channel not found');
      try {
        const response = await apiRequest(`/api/channels/${channel.id}/follow`, 'POST');
        return response.json();
      } catch (error) {
        console.error('❌ Follow API error:', error);
        // Handle auth errors silently
        if (error instanceof Error && error.message.includes('401')) {
          console.log('User needs to login to follow channels');
          return null;
        }
        throw error;
      }
    },
    onSuccess: (data: any) => {
      if (!data) return; // Silent failure for auth issues
      
      queryClient.invalidateQueries({ queryKey: [`/api/channels/${channelHandle}`] });
      queryClient.invalidateQueries({ queryKey: ['/api/channels'] });
      
      const isFollowing = data.isFollowing;
      toast({
        description: isFollowing 
          ? `✅ Following ${channel?.name}! You'll get updates first`
          : `Unfollowed ${channel?.name}`,
        duration: 2000
      });

      // Give buyer reward for first follow
      if (data.isNewFollow) {
        toast({
          description: "🎉 +5 Empawa Coins for following a new channel!",
          duration: 3000
        });
      }
    },
    onError: (error) => {
      console.error('❌ Follow mutation error:', error);
      // Don't show error to user for auth issues
      if (error instanceof Error && error.message.includes('401')) {
        return;
      }
    }
  });

  if (channelLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="text-4xl mb-4">📺</div>
          <div className="text-lg">Loading channel...</div>
        </div>
      </div>
    );
  }

  if (!channel) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="text-4xl mb-4">❌</div>
          <div className="text-lg">Channel not found</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-900">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/channels')}
            className="text-white hover:bg-gray-800 p-2"
            data-testid="back-button"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
            <Store className="w-4 h-4 text-gray-900" />
          </div>
          <div>
            <h1 className="text-base font-semibold">{channel.name}</h1>
            <p className="text-xs text-gray-400">
              {channel.followersCount} followers • {channel.postsCount || 26} posts
            </p>
          </div>
        </div>
        <Button
          onClick={() => followMutation.mutate()}
          disabled={followMutation.isPending}
          className="bg-green-600 hover:bg-green-700 px-4 py-2 text-sm rounded-lg"
          data-testid="follow-button"
        >
          {channel.isFollowing ? "Following" : "Follow"}
        </Button>
      </div>

      {/* Profile Section */}
      <div className="bg-gray-800 mx-4 mt-4 rounded-lg p-6">
        <div className="flex items-start gap-4">
          <div className="w-20 h-20 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 p-1">
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-xs text-gray-500">
              100 x 100
            </div>
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold">{channel.name}</h2>
            <p className="text-blue-400 text-sm">@{channel.handle}</p>
            <p className="text-gray-300 mt-2">{channel.description || 'Latest styles and traditional wear'}</p>
            
            {/* Stats */}
            <div className="flex justify-between items-center mt-6">
              <div className="text-center">
                <div className="text-green-400 text-2xl font-bold">{channel.followersCount || 1}</div>
                <div className="text-gray-400 text-sm">Followers</div>
              </div>
              <div className="text-center">
                <div className="text-blue-400 text-2xl font-bold">{channel.postsCount || 26}</div>
                <div className="text-gray-400 text-sm">Products</div>
              </div>
              <div className="text-center">
                <div className="text-purple-400 text-2xl font-bold">499</div>
                <div className="text-gray-400 text-sm">Sales</div>
              </div>
              <div className="text-center">
                <div className="text-orange-400 text-2xl font-bold">{channel.avgRating || '0.0'}★</div>
                <div className="text-gray-400 text-sm">Rating</div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-6">
          <Button className="flex-1 bg-blue-600 hover:bg-blue-700 rounded-full" data-testid="message-button">
            <MessageCircle className="w-4 h-4 mr-2" />
            Message
          </Button>
          <Button variant="outline" size="icon" className="rounded-full border-gray-600 text-white" data-testid="notify-button">
            <Bell className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Live Events & Promotions */}
      <div className="mx-4 mt-6">
        <Card className="bg-gray-800 border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Radio className="w-5 h-5 text-purple-400" />
                <h3 className="text-lg font-semibold text-white">Live Events & Promotions</h3>
              </div>
              <Badge className="bg-purple-600 text-white">1 Live Now</Badge>
            </div>

            {/* Live Flash Sale */}
            <div className="bg-gray-700 rounded-lg p-4 mb-4 border-l-4 border-l-red-500">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-red-400 text-sm font-medium">🔥 Flash Sale: Traditional Kente Collection</span>
                    <Badge className="bg-red-600 text-white text-xs">LIVE</Badge>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-400 text-sm">234</span>
                </div>
              </div>
              <p className="text-gray-300 text-sm mb-3">50% off authentic Kente cloth from Bonwire weavers. Limited time only!</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-400">
                  <span className="flex items-center gap-1">
                    <span className="text-red-400">❤️</span> 892
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageCircle className="w-3 h-3" /> 78
                  </span>
                  <span className="flex items-center gap-1">
                    <span>👁️</span> 156
                  </span>
                </div>
                <Button size="sm" className="bg-purple-600 hover:bg-purple-700 rounded-full" data-testid="join-live-button">
                  <Play className="w-3 h-3 mr-1" />
                  Join Live
                </Button>
              </div>
            </div>

            {/* Upcoming Event */}
            <div className="bg-gray-700 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-medium">🚀 📱 New iPhone 15 Pro Stock Arrival</span>
                    <Badge className="bg-orange-600 text-white text-xs">Upcoming</Badge>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-400 text-sm">567</span>
                </div>
              </div>
              <p className="text-gray-300 text-sm mb-3">Fresh stock of iPhone 15 Pro in all colors. Pre-orders start now!</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-400">
                  <span className="flex items-center gap-1">
                    <span className="text-red-400">❤️</span> 1247
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageCircle className="w-3 h-3" /> 56
                  </span>
                  <span className="flex items-center gap-1">
                    <span>👁️</span> 289
                  </span>
                </div>
                <div className="flex items-center gap-2 text-orange-400 text-sm">
                  <Timer className="w-4 h-4" />
                  2h left
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}