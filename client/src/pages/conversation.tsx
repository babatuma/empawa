import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useLocation } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Send, Phone, MoreVertical, Package, Star } from 'lucide-react';
import { formatDistanceToNow, isToday, isYesterday, format } from 'date-fns';
import confetti from 'canvas-confetti';
import { useToast } from '@/hooks/use-toast';

interface Message {
  id: number;
  content: string;
  senderId: number;
  senderName: string;
  timestamp: string;
  type: 'text' | 'system' | 'order_status';
  metadata?: any;
}

interface ConversationDetails {
  id: number;
  participantId: number;
  participantName: string;
  participantAvatar?: string;
  participantRole: 'buyer' | 'seller';
  orderId?: number;
  productName?: string;
  isFirstConversation?: boolean;
}

const quickReplies = [
  "Is this available?",
  "What's the price?",
  "Can I see more photos?",
  "When can I pick up?",
  "Do you deliver?",
  "Is this negotiable?"
];

export default function Conversation() {
  const { conversationId } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [location, setLocation] = useLocation();
  const [message, setMessage] = useState('');
  const [showQuickReplies, setShowQuickReplies] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  // Track analytics for conversation viewed
  useEffect(() => {
    if (conversationId && user) {
      apiRequest('/api/analytics', {
        method: 'POST',
        body: {
          event: 'message_viewed',
          data: { 
            conversationId: parseInt(conversationId),
            userRole: user.role 
          }
        }
      }).catch(console.error);
    }
  }, [conversationId, user]);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, []);

  // Fetch conversation details
  const { data: conversation, isLoading: conversationLoading } = useQuery({
    queryKey: [`/api/conversations/${conversationId}`],
    enabled: !!conversationId && !!user
  });

  // Fetch messages
  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: [`/api/conversations/${conversationId}/messages`],
    enabled: !!conversationId && !!user,
    refetchInterval: 3000 // Poll for new messages
  });

  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom();
    }
  }, [messages]);

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: (messageContent: string) => 
      apiRequest(`/api/conversations/${conversationId}/messages`, {
        method: 'POST',
        body: { content: messageContent }
      }),
    onSuccess: (data) => {
      setMessage('');
      setShowQuickReplies(false);
      queryClient.invalidateQueries({ queryKey: [`/api/conversations/${conversationId}/messages`] });
      queryClient.invalidateQueries({ queryKey: ['/api/conversations'] });
      
      // Track analytics
      apiRequest('/api/analytics', {
        method: 'POST',
        body: {
          event: 'message_sent',
          data: { 
            conversationId: parseInt(conversationId!),
            userRole: user?.role,
            isFirstMessage: data.isFirstMessage 
          }
        }
      }).catch(console.error);

      // First message celebration
      if (data.isFirstMessage) {
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.8 }
        });
        
        toast({
          title: "🎉 First Message!",
          description: "Great job starting the conversation! +10 Empawa Coins earned.",
          duration: 4000
        });

        // Track achievement
        apiRequest('/api/analytics', {
          method: 'POST',
          body: {
            event: 'achievement_unlocked',
            data: { 
              achievement: 'first_message',
              userRole: user?.role,
              coinsEarned: 10
            }
          }
        }).catch(console.error);

        apiRequest('/api/analytics', {
          method: 'POST', 
          body: {
            event: 'coins_earned',
            data: { 
              source: 'first_message',
              amount: 10,
              userRole: user?.role
            }
          }
        }).catch(console.error);
      }

      scrollToBottom();
    },
    onError: (error) => {
      toast({
        title: "Failed to send message",
        description: "Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleSendMessage = () => {
    if (message.trim()) {
      sendMessageMutation.mutate(message.trim());
    }
  };

  const handleQuickReply = (reply: string) => {
    sendMessageMutation.mutate(reply);
  };

  const formatMessageTime = (timestamp: string) => {
    const date = new Date(timestamp);
    if (isToday(date)) {
      return format(date, 'HH:mm');
    } else if (isYesterday(date)) {
      return `Yesterday ${format(date, 'HH:mm')}`;
    }
    return format(date, 'MMM d, HH:mm');
  };

  if (conversationLoading || messagesLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-md mx-auto bg-white dark:bg-gray-800">
          {/* Header skeleton */}
          <div className="sticky top-0 z-50 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                <div className="w-32 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              </div>
              <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            </div>
          </div>

          {/* Messages skeleton */}
          <div className="p-4 space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className={`flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
                <div className={`max-w-xs p-3 rounded-2xl ${i % 2 === 0 ? 'bg-gray-200 dark:bg-gray-700' : 'bg-blue-200 dark:bg-blue-700'} animate-pulse`}>
                  <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded mb-2"></div>
                  <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">💬</div>
          <div className="text-lg text-gray-600 dark:text-gray-400">Conversation not found</div>
          <Button asChild className="mt-4">
            <Link href="/messages">Back to Messages</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-md mx-auto bg-white dark:bg-gray-800 flex flex-col h-screen">
        {/* Header */}
        <div className="sticky top-0 z-50 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation('/messages')}
                data-testid="button-back-to-messages"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              
              <Avatar className="w-10 h-10">
                <AvatarImage src={conversation.participantAvatar} />
                <AvatarFallback className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                  {conversation.participantName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 dark:text-white truncate">
                  {conversation.participantName}
                </p>
                <div className="flex items-center space-x-2">
                  <Badge 
                    variant="secondary" 
                    className="text-xs bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                  >
                    {conversation.participantRole === 'seller' ? '🏪 Seller' : '🛒 Buyer'}
                  </Badge>
                  {conversation.productName && (
                    <Badge variant="outline" className="text-xs">
                      <Package className="w-3 h-3 mr-1" />
                      {conversation.productName}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            
            <Button variant="ghost" size="sm" data-testid="button-conversation-menu">
              <MoreVertical className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-24">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">👋</div>
              <p className="text-gray-600 dark:text-gray-400">
                {user?.role === 'buyer' 
                  ? 'Start the conversation! Ask about availability, price, or details.'
                  : 'This buyer is interested in your products. Be helpful and friendly!'
                }
              </p>
            </div>
          ) : (
            messages.map((msg: Message) => {
              const isOwnMessage = msg.senderId === user?.id;
              const isSystemMessage = msg.type === 'system' || msg.type === 'order_status';

              if (isSystemMessage) {
                return (
                  <div key={msg.id} className="flex justify-center">
                    <Card className="max-w-xs">
                      <CardContent className="p-3 text-center">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {msg.content}
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                );
              }

              return (
                <div key={msg.id} className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs p-3 rounded-2xl ${
                    isOwnMessage 
                      ? 'bg-green-500 text-white rounded-br-md' 
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-md'
                  }`}>
                    <p className="text-sm">{msg.content}</p>
                    <p className={`text-xs mt-1 ${
                      isOwnMessage ? 'text-green-100' : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      {formatMessageTime(msg.timestamp)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Replies */}
        {showQuickReplies && messages.length === 0 && user?.role === 'buyer' && (
          <div className="px-4 pb-2">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Quick replies:</p>
            <div className="flex flex-wrap gap-2">
              {quickReplies.slice(0, 3).map((reply) => (
                <Button
                  key={reply}
                  variant="outline"
                  size="sm"
                  className="text-xs h-8"
                  onClick={() => handleQuickReply(reply)}
                  disabled={sendMessageMutation.isPending}
                  data-testid={`button-quick-reply-${reply.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {reply}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Message Input */}
        <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center space-x-2">
            <Input
              placeholder="Type a message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              disabled={sendMessageMutation.isPending}
              className="flex-1"
              data-testid="input-message"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!message.trim() || sendMessageMutation.isPending}
              size="sm"
              className="bg-green-600 hover:bg-green-700"
              data-testid="button-send-message"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}