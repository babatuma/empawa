import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Search, MessageCircle, Plus, ChevronRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Conversation {
  id: number;
  participantName: string;
  participantAvatar?: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isSellerConversation: boolean;
  orderId?: number;
  productName?: string;
}

export default function MessagesList() {
  const { user } = useAuth();
  const [location, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const queryClient = useQueryClient();

  // Track analytics for messages list viewed
  React.useEffect(() => {
    apiRequest('/api/analytics', 'POST', {
      event: 'messages_list_viewed',
      data: { userRole: user?.role }
    }).catch(console.error);
  }, [user?.role]);

  // Fetch conversations
  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ['/api/conversations'],
    enabled: !!user
  });

  // Mark conversation as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: (conversationId: number) => 
      apiRequest(`/api/conversations/${conversationId}/mark-read`, 'POST'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/conversations'] });
    }
  });

  // Filter conversations based on search
  const filteredConversations = (conversations as Conversation[]).filter((conv: Conversation) => 
    conv.participantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.lastMessage.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (conv.productName && conv.productName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Calculate total unread count
  const totalUnreadCount = (conversations as Conversation[]).reduce((sum: number, conv: Conversation) => sum + conv.unreadCount, 0);

  const handleConversationClick = (conversation: Conversation) => {
    if (conversation.unreadCount > 0) {
      markAsReadMutation.mutate(conversation.id);
    }
    setLocation(`/messages/${conversation.id}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-md mx-auto bg-white dark:bg-gray-800">
          {/* Header */}
          <div className="sticky top-0 z-50 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <div className="px-4 py-4">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Messages</h1>
                <Badge variant="secondary" className="bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                  Loading...
                </Badge>
              </div>
            </div>
          </div>

          {/* Loading skeleton */}
          <div className="p-4 space-y-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex items-center space-x-3 p-3 animate-pulse">
                <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-md mx-auto bg-white dark:bg-gray-800">
        {/* Header */}
        <div className="sticky top-0 z-50 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="px-4 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Messages</h1>
              <Badge 
                variant="secondary" 
                className={`${totalUnreadCount > 0 ? 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300' : 'bg-gray-50 text-gray-700 dark:bg-gray-700 dark:text-gray-300'}`}
              >
                {totalUnreadCount > 0 ? `${totalUnreadCount} unread` : 'All caught up'}
              </Badge>
            </div>
            
            {/* Search */}
            <div className="mt-4 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-conversations"
              />
            </div>
          </div>
        </div>

        {/* Conversations List */}
        <div className="pb-20">
          {filteredConversations.length === 0 ? (
            <div className="text-center py-12 px-4">
              <MessageCircle className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {searchQuery ? 'No conversations found' : 'No messages yet'}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-sm mx-auto">
                {searchQuery 
                  ? 'Try searching with different keywords.'
                  : user?.role === 'buyer' 
                    ? 'Start browsing products and message sellers to begin conversations.'
                    : 'When buyers message you about your products, conversations will appear here.'
                }
              </p>
              {!searchQuery && (
                <Button asChild className="bg-green-600 hover:bg-green-700">
                  <Link href={user?.role === 'buyer' ? '/stands' : '/seller'}>
                    {user?.role === 'buyer' ? 'Browse Products' : 'Manage Stand'}
                  </Link>
                </Button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {filteredConversations.map((conversation: Conversation) => (
                <div
                  key={conversation.id}
                  onClick={() => handleConversationClick(conversation)}
                  className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                  data-testid={`conversation-${conversation.id}`}
                >
                  <div className="flex items-start space-x-3">
                    <div className="relative">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={conversation.participantAvatar} />
                        <AvatarFallback className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                          {conversation.participantName.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      {conversation.unreadCount > 0 && (
                        <Badge 
                          className="absolute -top-1 -right-1 bg-red-500 text-white text-xs min-w-[20px] h-5 flex items-center justify-center rounded-full px-1"
                        >
                          {conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}
                        </Badge>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-gray-900 dark:text-white truncate">
                          {conversation.participantName}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0 ml-2">
                          {formatDistanceToNow(new Date(conversation.lastMessageTime), { addSuffix: true })}
                        </p>
                      </div>
                      
                      {conversation.productName && (
                        <p className="text-xs text-green-600 dark:text-green-400 mb-1">
                          📦 {conversation.productName}
                        </p>
                      )}
                      
                      <p className={`text-sm truncate ${
                        conversation.unreadCount > 0 
                          ? 'text-gray-900 dark:text-white font-medium' 
                          : 'text-gray-600 dark:text-gray-400'
                      }`}>
                        {conversation.lastMessage}
                      </p>
                    </div>

                    <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* New Message FAB (for sellers) */}
        {user?.role === 'seller' && (
          <Button
            size="lg"
            className="fixed bottom-24 right-4 w-14 h-14 rounded-full bg-green-600 hover:bg-green-700 shadow-lg z-40"
            onClick={() => setLocation('/messages/new')}
            data-testid="button-new-message"
          >
            <Plus className="w-6 h-6" />
          </Button>
        )}
      </div>
    </div>
  );
}