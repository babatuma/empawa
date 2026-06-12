import React, { useState, useEffect, useRef } from 'react';
import { useLocation, Link } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ArrowLeft, Send, Phone, Mic, Play, Pause, User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { VoiceRecorder } from '@/components/VoiceRecorder';

interface Message {
  id: number;
  content: string;
  senderId: string;
  senderName: string;
  timestamp: string;
  type: 'text' | 'system' | 'voice';
  voiceUrl?: string;
  voiceDuration?: number;
}

export default function AmbassadorChat() {
  const [location, navigate] = useLocation();
  const [message, setMessage] = useState('');
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState<number | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Record<string, string>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const queryClient = useQueryClient();

  // Extract buyer request details from URL params
  const urlParams = new URLSearchParams(window.location.search);
  const requestId = urlParams.get('request');
  const buyerMessage = urlParams.get('message');
  const productName = urlParams.get('product');
  const productPrice = urlParams.get('price');

  const ambassadorName = 'Jennifer';
  const currentUserId = 'seller-123'; // This would come from auth in real app
  const conversationId = requestId || 'default';
  
  // WebSocket connection for real-time messaging
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;
    
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;
    
    ws.onopen = () => {
      console.log('💬 WebSocket connected for ambassador chat');
      // Subscribe to conversation
      ws.send(JSON.stringify({
        type: 'subscribe_chat',
        conversationId
      }));
    };
    
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        if (data.type === 'chat_message') {
          // Invalidate queries to fetch new messages
          queryClient.invalidateQueries({ queryKey: [`/api/ambassador-chat/messages`, conversationId] });
          
          // Show toast for new messages from others
          if (data.message.senderId !== currentUserId) {
            console.log('🔔 New message received:', data.message);
          }
        } else if (data.type === 'typing_indicator') {
          if (data.isTyping) {
            setTypingUsers(prev => ({ ...prev, [data.userId]: data.userName }));
          } else {
            setTypingUsers(prev => {
              const newTyping = { ...prev };
              delete newTyping[data.userId];
              return newTyping;
            });
          }
        }
      } catch (error) {
        console.error('WebSocket message parsing error:', error);
      }
    };
    
    ws.onclose = () => {
      console.log('💬 WebSocket disconnected');
    };
    
    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
    
    return () => {
      ws.close();
    };
  }, [conversationId, queryClient, currentUserId]);

  // Demo ambassador chat messages with dynamic buyer request context
  const getBuyerRequestMessage = () => {
    console.log('🔧 Ambassador chat context:', { buyerMessage, productName, productPrice, requestId });
    if (buyerMessage && productName && productPrice) {
      return `I received your request: "${buyerMessage}" for ${productName} (GH₵${productPrice}). I'm coordinating with the seller now and will update you shortly! 📞`;
    }
    return 'I received your request and I\'m coordinating with the seller now. I\'ll get back to you shortly! 📞';
  };

  const demoMessages: Message[] = [
    {
      id: 1,
      content: 'Hi! I\'m Jennifer, your Empawa coordinator. 👋',
      senderId: 'jennifer',
      senderName: 'Jennifer',
      timestamp: new Date(Date.now() - 120000).toISOString(), // 2 minutes ago
      type: 'text'
    },
    {
      id: 2,
      content: getBuyerRequestMessage(),
      senderId: 'jennifer',
      senderName: 'Jennifer',
      timestamp: new Date(Date.now() - 60000).toISOString(), // 1 minute ago
      type: 'text'
    },
    {
      id: 3,
      content: 'While I coordinate with the seller, feel free to ask me anything about your order or Empawa! 💬',
      senderId: 'jennifer',
      senderName: 'Jennifer',
      timestamp: new Date(Date.now() - 30000).toISOString(), // 30 seconds ago
      type: 'text'
    }
  ];

  // Fetch messages with proper error handling and real-time updates
  const { data: messages = [], isLoading: messagesLoading, error: messagesError, refetch: refetchMessages } = useQuery({
    queryKey: [`/api/ambassador-chat/messages`, requestId || 'default'],
    queryFn: async () => {
      const conversationId = requestId || 'default';
      const response = await fetch(`/api/ambassador-chat/messages?conversationId=${conversationId}&limit=50&offset=0`);
      if (!response.ok) {
        throw new Error('Failed to fetch messages');
      }
      const data = await response.json();
      return data.messages || [];
    },
    refetchInterval: 3000, // Refresh every 3 seconds for real-time feel
    retry: 2,
    staleTime: 1000 // Consider data stale after 1 second
  });

  // Handle typing indicators
  const handleTyping = (isTyping: boolean) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'typing_indicator',
        conversationId,
        userId: currentUserId,
        userName: ambassadorName,
        isTyping
      }));
    }
  };
  
  // Handle message input changes with typing indicators
  const handleMessageChange = (value: string) => {
    setMessage(value);
    
    // Send typing start indicator
    if (!isTyping && value.length > 0) {
      setIsTyping(true);
      handleTyping(true);
    }
    
    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Set timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      handleTyping(false);
    }, 2000);
  };
  
  const sendMessageMutation = useMutation({
    mutationFn: async (messageData: { content: string; type?: string; conversationId: string }) => {
      // Stop typing indicator
      setIsTyping(false);
      handleTyping(false);
      
      // Try to send the message
      const response = await apiRequest('/api/ambassador-chat/messages', 'POST', {
        content: messageData.content,
        conversationId: messageData.conversationId,
        type: messageData.type || 'text',
        recipientId: 'buyer-' + (requestId || 'default')
      });
      
      // Broadcast message via WebSocket for real-time updates
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({
          type: 'chat_message_broadcast',
          conversationId: messageData.conversationId,
          message: response.message
        }));
      }
      
      return response;
    },
    onSuccess: (data, variables) => {
      setMessage('');
      queryClient.invalidateQueries({ queryKey: [`/api/ambassador-chat/messages`, variables.conversationId] });
      
      // Simulate Jennifer's response after a short delay
      setTimeout(() => {
        const responses = [
          "Thanks for your message! I'll help you with that right away. 😊",
          "Got it! Let me guide you through this step by step.",
          "Great question! Here's what I recommend...",
          "I understand. Let me help you solve this issue.",
          "Perfect! I'm glad you reached out. Here's how we can handle this..."
        ];
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        
        // This would normally come from the backend
        console.log('Jennifer would respond:', randomResponse);
      }, 2000);
    },
  });

  const handleSend = () => {
    if (message.trim()) {
      const conversationId = requestId || 'default';
      sendMessageMutation.mutate({
        content: message.trim(),
        conversationId,
        type: 'text'
      });
    }
  };

  const handleSendVoiceNote = async (audioBlob: Blob, duration: number) => {
    try {
      // In real app, this would upload to server
      const voiceUrl = URL.createObjectURL(audioBlob);
      const mockVoiceMessage = {
        id: Date.now(),
        content: `🎙️ Voice message (${Math.floor(duration / 60)}:${(duration % 60).toString().padStart(2, '0')})`,
        senderId: currentUserId,
        senderName: 'You',
        timestamp: new Date().toISOString(),
        type: 'voice' as const,
        voiceUrl,
        voiceDuration: duration
      };
      
      console.log('Voice message sent to Jennifer:', mockVoiceMessage);
      setShowVoiceRecorder(false);
      
      // Jennifer's voice response simulation
      setTimeout(() => {
        console.log('Jennifer would respond with a voice note back');
      }, 3000);
      
    } catch (error) {
      console.error('Error sending voice note:', error);
      setShowVoiceRecorder(false);
    }
  };

  const playVoiceNote = (messageId: number, voiceUrl: string) => {
    if (playingVoiceId === messageId) {
      setPlayingVoiceId(null);
    } else {
      setPlayingVoiceId(messageId);
      const audio = new Audio(voiceUrl);
      audio.onended = () => setPlayingVoiceId(null);
      audio.play();
    }
  };

  const handleCall = () => {
    window.location.href = `tel:+233244999888`;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="min-h-screen bg-black flex flex-col pb-24">
      {/* Header - Jennifer's Profile */}
      <div className="bg-gray-900 border-b border-gray-700 p-4 flex items-center space-x-3">
        <Button 
          variant="ghost" 
          size="sm" 
          className="p-2 text-white hover:bg-gray-800"
          onClick={() => window.history.back()}
          data-testid="back-to-seller"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        
        <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center">
          <User className="w-6 h-6 text-white" />
        </div>
        
        <div className="flex-1">
          <h2 className="font-semibold text-white">{ambassadorName}</h2>
          <p className="text-sm text-purple-400">Your Business Partner</p>
          <p className="text-xs text-gray-400">Available Mon-Sat, 8AM-6PM</p>
        </div>
        
        <Button 
          variant="ghost" 
          size="sm" 
          className="p-2 text-white hover:bg-gray-800"
          onClick={handleCall}
          data-testid="call-jennifer-from-chat"
        >
          <Phone className="w-5 h-5 text-green-400" />
        </Button>
      </div>

      {/* Quick Help Buttons */}
      <div className="bg-gray-900 border-b border-gray-700 p-4">
        <div className="flex space-x-2 overflow-x-auto">
          <Button
            size="sm"
            variant="outline"
            className="text-xs whitespace-nowrap border-gray-600 text-white hover:bg-gray-800"
            onClick={() => setMessage('I need help recording a sale')}
          >
            📝 Record Sale Help
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-xs whitespace-nowrap border-gray-600 text-white hover:bg-gray-800"
            onClick={() => setMessage('Payment issue with a customer')}
          >
            💳 Payment Issue
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-xs whitespace-nowrap border-gray-600 text-white hover:bg-gray-800"
            onClick={() => setMessage('How do I grow my business?')}
          >
            📈 Grow Business
          </Button>
        </div>
      </div>

      {/* Messages - WhatsApp Style */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Loading State */}
        {messagesLoading && (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            <span className="ml-2 text-gray-400">Loading messages...</span>
          </div>
        )}
        
        {/* Error State */}
        {messagesError && (
          <div className="bg-red-900/20 border border-red-700 rounded-lg p-4 text-center">
            <p className="text-red-400 mb-2">Failed to load messages</p>
            <button 
              onClick={() => refetchMessages()}
              className="text-sm text-red-300 underline hover:text-red-200"
              data-testid="retry-load-messages"
            >
              Try again
            </button>
          </div>
        )}
        
        {/* Empty State */}
        {!messagesLoading && !messagesError && messages.length === 0 && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Start the conversation</h3>
            <p className="text-gray-400">Send a message to begin helping this customer</p>
          </div>
        )}
        {/* Messages List */}
        {!messagesLoading && !messagesError && messages.map((msg) => {
          const isMe = msg.senderId === currentUserId;
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                isMe 
                  ? 'bg-green-600 text-white' 
                  : 'bg-gray-800 text-white border border-gray-700'
              }`}>
                {msg.type === 'voice' ? (
                  // Voice message bubble
                  <div className="flex items-center space-x-3">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => playVoiceNote(msg.id, msg.voiceUrl!)}
                      className={`p-2 rounded-full ${
                        isMe ? 'hover:bg-green-700' : 'hover:bg-gray-700'
                      }`}
                    >
                      {playingVoiceId === msg.id ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                    </Button>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          {/* Sound wave visualization */}
                          {[...Array(8)].map((_, i) => (
                            <div
                              key={i}
                              className={`w-1 bg-current rounded-full ${
                                playingVoiceId === msg.id ? 'animate-pulse' : ''
                              }`}
                              style={{
                                height: `${Math.random() * 16 + 8}px`,
                                opacity: playingVoiceId === msg.id ? 1 : 0.6
                              }}
                            />
                          ))}
                        </div>
                        <span className="text-xs">
                          {Math.floor((msg.voiceDuration || 0) / 60)}:
                          {((msg.voiceDuration || 0) % 60).toString().padStart(2, '0')}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Text message
                  <p className="text-sm whitespace-pre-line">{msg.content}</p>
                )}
                <p className={`text-xs mt-1 ${
                  isMe ? 'text-green-100' : 'text-gray-400'
                }`}>
                  {formatDistanceToNow(new Date(msg.timestamp))} ago
                </p>
              </div>
            </div>
          );
        })}
        
        {/* Typing Indicators */}
        {Object.keys(typingUsers).length > 0 && (
          <div className="flex items-center space-x-2 px-4 py-2" data-testid="typing-indicator">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
            <span className="text-sm text-gray-400">
              {Object.values(typingUsers).join(', ')} {Object.keys(typingUsers).length === 1 ? 'is' : 'are'} typing...
            </span>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input - WhatsApp Style */}
      <div className="bg-gray-900 border-t border-gray-700 p-4">
        {showVoiceRecorder ? (
          <VoiceRecorder
            onSendVoiceNote={handleSendVoiceNote}
            onCancel={() => setShowVoiceRecorder(false)}
            className="mb-4"
          />
        ) : (
          <div className="flex items-center space-x-3">
            <Input
              value={message}
              onChange={(e) => handleMessageChange(e.target.value)}
              placeholder="Message Jennifer..."
              className="flex-1 rounded-full bg-gray-800 border-gray-600 text-white placeholder-gray-400"
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              data-testid="message-input-jennifer"
            />
            
            {/* Voice Note Button */}
            <Button
              onClick={() => setShowVoiceRecorder(true)}
              size="sm"
              className="rounded-full bg-purple-600 hover:bg-purple-700 p-3"
              data-testid="voice-note-jennifer"
            >
              <Mic className="w-5 h-5 text-white" />
            </Button>
            
            <Button 
              onClick={handleSend}
              disabled={!message.trim() || sendMessageMutation.isPending}
              size="sm"
              className="rounded-full bg-green-600 hover:bg-green-700 p-3 disabled:opacity-50"
              data-testid="send-message-jennifer"
            >
              {sendMessageMutation.isPending ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}