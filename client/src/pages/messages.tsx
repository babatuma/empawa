import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  MessageCircle, 
  Send, 
  ArrowLeft, 
  Phone, 
  Search,
  Plus,
  Star,
  CheckCircle,
  Shield,
  User,
  Store,
  Mic,
  Play,
  Pause
} from 'lucide-react';
import { VoiceRecorder } from '@/components/VoiceRecorder';
import { useAuth } from '@/hooks/use-auth';
import { apiRequest } from '@/lib/queryClient';
import { formatDistanceToNow } from 'date-fns';

interface ConversationUser {
  id: number;
  name: string;
  phone: string;
  role: 'buyer' | 'seller';
  avatarUrl?: string;
  trustScore?: number;
  isVerified?: boolean;
}

interface Conversation {
  id: number;
  buyerId: number;
  sellerId: number;
  buyer: ConversationUser;
  seller: ConversationUser;
  lastMessageAt: string | null;
  createdAt: string;
  unreadCount?: number;
  lastMessage?: {
    id: number;
    text: string;
    senderId: number;
    createdAt: string;
    sender: ConversationUser;
  };
}

interface Message {
  id: number;
  threadId: number;
  senderId: number;
  text: string | null;
  mediaUrls: string[];
  systemType: string | null;
  orderId: number | null;
  createdAt: string;
  sender: ConversationUser;
}

// Trust Score Badge System - consistent with global design
const getTrustScoreBadge = (score: number = 75) => {
  if (score >= 80) return { 
    color: 'bg-green-500', 
    text: 'text-white', 
    label: 'Excellent', 
    icon: '🟢' 
  };
  if (score >= 60) return { 
    color: 'bg-yellow-500', 
    text: 'text-white', 
    label: 'Good', 
    icon: '🟡' 
  };
  return { 
    color: 'bg-red-500', 
    text: 'text-white', 
    label: 'Caution', 
    icon: '🔴' 
  };
};

export default function Messages() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Enhanced demo conversations with trust scores and verification
  const demoConversations: Conversation[] = [
    {
      id: 1,
      buyerId: 1,
      sellerId: 2,
      buyer: { 
        id: 1, 
        name: 'Afia Serwaa', 
        phone: '+233244123456', 
        role: 'buyer',
        trustScore: 85,
        isVerified: true
      },
      seller: { 
        id: 2, 
        name: 'Kwame Market', 
        phone: '+233501987654', 
        role: 'seller',
        trustScore: 92,
        isVerified: true
      },
      lastMessageAt: new Date(Date.now() - 300000).toISOString(), // 5 minutes ago
      createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
      unreadCount: 2,
      lastMessage: {
        id: 3,
        text: "Perfect! I'll be there at 2pm to collect the gari. Thank you!",
        senderId: user?.role === 'seller' ? 1 : 2,
        createdAt: new Date(Date.now() - 300000).toISOString(),
        sender: user?.role === 'seller' 
          ? { id: 1, name: 'Afia Serwaa', phone: '+233244123456', role: 'buyer' }
          : { id: 2, name: 'Kwame Market', phone: '+233501987654', role: 'seller' }
      }
    },
    {
      id: 2,
      buyerId: 3,
      sellerId: 2,
      buyer: { 
        id: 3, 
        name: 'Emmanuel Darko', 
        phone: '+233276543210', 
        role: 'buyer',
        trustScore: 68,
        isVerified: false
      },
      seller: { 
        id: 2, 
        name: 'Kwame Market', 
        phone: '+233501987654', 
        role: 'seller',
        trustScore: 92,
        isVerified: true
      },
      lastMessageAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
      createdAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
      unreadCount: 0,
      lastMessage: {
        id: 2,
        text: "The plantain price is GH₵15 per bunch. When would you like to collect?",
        senderId: user?.role === 'seller' ? 2 : 3,
        createdAt: new Date(Date.now() - 3600000).toISOString(),
        sender: user?.role === 'seller' 
          ? { id: 2, name: 'Kwame Market', phone: '+233501987654', role: 'seller' }
          : { id: 3, name: 'Emmanuel Darko', phone: '+233276543210', role: 'buyer' }
      }
    }
  ];

  // Filter conversations based on search
  const filteredConversations = demoConversations.filter(conv => {
    const otherUser = user?.role === 'seller' ? conv.buyer : conv.seller;
    return otherUser.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           (conv.lastMessage?.text || '').toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async ({ conversationId, text }: { conversationId: number; text: string }) => {
      return apiRequest(`/api/conversations/${conversationId}/messages`, 'POST', { text });
    },
    onSuccess: () => {
      setNewMessage('');
      queryClient.invalidateQueries({ queryKey: ['/api/conversations'] });
    },
  });

  const handleSendMessage = () => {
    if (!selectedConversation || !newMessage.trim()) return;
    sendMessageMutation.mutate({
      conversationId: selectedConversation.id,
      text: newMessage.trim()
    });
  };

  const handleSendVoiceNote = async (audioBlob: Blob, duration: number) => {
    try {
      // Create a FormData object to upload the voice note
      const formData = new FormData();
      formData.append('voice', audioBlob, 'voice-note.webm');
      formData.append('conversationId', selectedConversation?.id.toString() || '1');
      formData.append('duration', duration.toString());

      // Upload voice note and send message
      const response = await apiRequest('/api/messages/voice', 'POST', formData);

      // Add voice message to conversation
      queryClient.invalidateQueries({ queryKey: ['/api/conversations'] });
      setShowVoiceRecorder(false);
      
    } catch (error) {
      console.error('Error sending voice note:', error);
      
      // For demo purposes, create a mock voice message
      const voiceUrl = URL.createObjectURL(audioBlob);
      const mockVoiceMessage = {
        id: Date.now(),
        content: `🎙️ Voice message (${Math.floor(duration / 60)}:${(duration % 60).toString().padStart(2, '0')})`,
        senderId: user?.id || 1,
        senderName: 'You',
        timestamp: new Date().toISOString(),
        type: 'voice' as const,
        voiceUrl,
        voiceDuration: duration
      };
      
      // This would normally be handled by the API
      console.log('Voice message created:', mockVoiceMessage);
      setShowVoiceRecorder(false);
    }
  };

  const playVoiceNote = (messageId: number, voiceUrl: string) => {
    if (playingVoiceId === messageId) {
      setPlayingVoiceId(null);
      // Stop current audio
    } else {
      setPlayingVoiceId(messageId);
      const audio = new Audio(voiceUrl);
      audio.onended = () => setPlayingVoiceId(null);
      audio.play();
    }
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedConversation]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="p-8">
            <MessageCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Sign In Required</h3>
            <p className="text-muted-foreground mb-4">
              Please sign in to access your messages
            </p>
            <Link href="/login">
              <Button className="bg-green-500 hover:bg-green-600">
                Sign In
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Chat View - When a conversation is selected
  if (selectedConversation) {
    const otherUser = user.role === 'seller' ? selectedConversation.buyer : selectedConversation.seller;
    const trustBadge = getTrustScoreBadge(otherUser.trustScore);

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 pb-24">
        <div className="max-w-md mx-auto bg-white dark:bg-gray-900 min-h-screen">
          
          {/* Chat Header - Like WhatsApp */}
          <Card className="bg-gradient-to-r from-blue-500 to-purple-500 text-white border-0 rounded-none">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/20"
                  onClick={() => setSelectedConversation(null)}
                >
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                
                <Avatar className="w-12 h-12 border-2 border-white/30">
                  <AvatarFallback className="bg-white/20 text-white font-semibold">
                    {otherUser.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-semibold truncate">{otherUser.name}</h3>
                    {otherUser.isVerified && (
                      <Shield className="w-4 h-4 text-white" />
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={`${trustBadge.color} ${trustBadge.text} text-xs`}>
                      {trustBadge.icon} {otherUser.trustScore}
                    </Badge>
                    <span className="text-blue-200 text-xs">
                      {otherUser.role === 'seller' ? 'Seller' : 'Buyer'}
                    </span>
                  </div>
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/20"
                  onClick={() => window.location.href = `tel:${otherUser.phone}`}
                >
                  <Phone className="w-5 h-5" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Messages Area */}
          <div className="flex-1 p-4 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
            {/* Demo Messages */}
            <div className="space-y-3">
              <div className="flex justify-start">
                <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-bl-md p-3 max-w-xs">
                  <p className="text-sm">Hi! Is the gari still available for GH₵12?</p>
                  <p className="text-xs text-muted-foreground mt-1">2:30 PM</p>
                </div>
              </div>
              
              <div className="flex justify-end">
                <div className="bg-blue-500 text-white rounded-2xl rounded-br-md p-3 max-w-xs">
                  <p className="text-sm">Yes, I have 3 bowls available. When can you come?</p>
                  <p className="text-xs text-blue-200 mt-1">2:32 PM</p>
                </div>
              </div>
              
              <div className="flex justify-start">
                <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-bl-md p-3 max-w-xs">
                  <p className="text-sm">Perfect! I'll be there at 2pm to collect the gari. Thank you!</p>
                  <p className="text-xs text-muted-foreground mt-1">2:35 PM</p>
                </div>
              </div>
            </div>
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input - Like WhatsApp with Voice Notes */}
          <div className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 p-4">
            {showVoiceRecorder ? (
              <VoiceRecorder
                onSendVoiceNote={handleSendVoiceNote}
                onCancel={() => setShowVoiceRecorder(false)}
                className="mb-4"
              />
            ) : (
              <div className="flex items-center space-x-3">
                <div className="flex-1 relative">
                  <Input
                    type="text"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    className="pr-12 rounded-full border-2 focus:border-blue-400"
                    data-testid="message-input"
                  />
                </div>
                
                {/* Voice Note Button - Like WhatsApp */}
                <Button
                  onClick={() => setShowVoiceRecorder(true)}
                  className="bg-gray-500 hover:bg-gray-600 rounded-full w-12 h-12 p-0"
                  data-testid="voice-note-button"
                >
                  <Mic className="w-5 h-5" />
                </Button>
                
                <Button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || sendMessageMutation.isPending}
                  className="bg-blue-500 hover:bg-blue-600 rounded-full w-12 h-12 p-0"
                  data-testid="send-message-button"
                >
                  <Send className="w-5 h-5" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Conversations List - Like WhatsApp main screen
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Header - Like WhatsApp with enhanced design */}
        <Card className="bg-gradient-to-r from-blue-500 to-purple-500 text-white border-0 rounded-none md:rounded-b-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold">Messages</h1>
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                  <Search className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                  <Plus className="w-5 h-5" />
                </Button>
              </div>
            </div>
            
            <div className="text-center mb-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <MessageCircle className="w-8 h-8" />
              </div>
              <p className="text-blue-100 text-sm">
                {filteredConversations.length} active conversation{filteredConversations.length !== 1 ? 's' : ''}
              </p>
            </div>
            
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white/20 border-white/30 text-white placeholder:text-white/70 focus:bg-white/30"
                data-testid="search-conversations"
              />
            </div>
          </CardContent>
        </Card>

        <div className="p-4 space-y-3">
          
          {/* Conversations List */}
          {filteredConversations.map((conversation) => {
            const otherUser = user.role === 'seller' ? conversation.buyer : conversation.seller;
            const trustBadge = getTrustScoreBadge(otherUser.trustScore);
            const isUnread = (conversation.unreadCount || 0) > 0;
            
            return (
              <Card 
                key={conversation.id}
                className="border-2 border-gray-200 hover:border-blue-300 transition-all cursor-pointer hover:shadow-md"
                onClick={() => setSelectedConversation(conversation)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    
                    {/* User Avatar */}
                    <div className="relative flex-shrink-0">
                      <Avatar className="w-14 h-14 border-2 border-gray-200">
                        <AvatarFallback className="bg-blue-100 text-blue-600 text-lg font-semibold">
                          {otherUser.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      
                      {/* Online/Role Indicator */}
                      <div className={`absolute -bottom-1 -right-1 w-5 h-5 ${
                        otherUser.role === 'seller' ? 'bg-green-500' : 'bg-blue-500'
                      } rounded-full border-2 border-white flex items-center justify-center`}>
                        {otherUser.role === 'seller' ? (
                          <Store className="w-2.5 h-2.5 text-white" />
                        ) : (
                          <User className="w-2.5 h-2.5 text-white" />
                        )}
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      
                      {/* User Info Header */}
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center space-x-2">
                          <h3 className={`font-semibold truncate ${isUnread ? 'text-foreground' : 'text-foreground'}`}>
                            {otherUser.name}
                          </h3>
                          {otherUser.isVerified && (
                            <Shield className="w-4 h-4 text-blue-500" />
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {conversation.lastMessageAt && (
                            <span className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(conversation.lastMessageAt), { addSuffix: true })}
                            </span>
                          )}
                          {isUnread && (
                            <Badge 
                              variant="destructive" 
                              className="h-5 w-5 text-xs flex items-center justify-center p-0 min-w-[20px]"
                            >
                              {conversation.unreadCount}
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      {/* Trust Score & Role */}
                      <div className="flex items-center space-x-2 mb-2">
                        <Badge className={`${trustBadge.color} ${trustBadge.text} text-xs`}>
                          {trustBadge.icon} {otherUser.trustScore}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          {otherUser.role === 'seller' ? 'Seller' : 'Buyer'}
                        </Badge>
                      </div>
                      
                      {/* Last Message Preview */}
                      {conversation.lastMessage && (
                        <p className={`text-sm truncate ${isUnread ? 'font-medium text-foreground' : 'text-muted-foreground'}`}>
                          {conversation.lastMessage.text}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {filteredConversations.length === 0 && (
            <div className="text-center py-12">
              <MessageCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No Conversations</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery ? 'No conversations match your search.' : 'Start chatting with buyers and sellers.'}
              </p>
              {!searchQuery && (
                <Link href="/seller-discovery">
                  <Button className="bg-blue-500 hover:bg-blue-600">
                    <Plus className="w-4 h-4 mr-2" />
                    Start Conversation
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}