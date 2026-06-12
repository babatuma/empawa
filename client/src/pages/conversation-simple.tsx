import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ArrowLeft, Send, Phone, Mic, Play, Pause } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { VoiceRecorder } from '@/components/VoiceRecorder';

interface Message {
  id: number;
  content: string;
  senderId: number;
  senderName: string;
  timestamp: string;
  type: 'text' | 'system' | 'voice';
  voiceUrl?: string;
  voiceDuration?: number;
}

interface ConversationDetails {
  id: number;
  participantId: number;
  participantName: string;
  participantRole: 'buyer' | 'seller';
  productName?: string;
}

export default function ConversationSimple() {
  const { conversationId } = useParams();
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();


  // Demo conversation data
  const demoConversation: ConversationDetails = {
    id: 1,
    participantId: 2,
    participantName: 'Kwame Seller',
    participantRole: 'seller',
    productName: 'Local Rice'
  };

  const demoMessages: Message[] = [
    {
      id: 1,
      content: 'Hello! Is the rice still available?',
      senderId: 3,
      senderName: 'You',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      type: 'text'
    },
    {
      id: 2,
      content: 'Yes, I have fresh local rice available. How many bags do you need?',
      senderId: 2,
      senderName: 'Kwame Seller',
      timestamp: new Date(Date.now() - 3000000).toISOString(),
      type: 'text'
    },
    {
      id: 3,
      content: 'I need 2 bags. Can you deliver to Accra?',
      senderId: 3,
      senderName: 'You',
      timestamp: new Date(Date.now() - 2400000).toISOString(),
      type: 'text'
    }
  ];

  const { data: conversation = demoConversation } = useQuery({
    queryKey: [`/api/conversations/${conversationId}`],
    queryFn: () => Promise.resolve(demoConversation),
  });

  const { data: messages = demoMessages } = useQuery({
    queryKey: [`/api/conversations/${conversationId}/messages`],
    queryFn: () => Promise.resolve(demoMessages),
  });

  const sendMessageMutation = useMutation({
    mutationFn: (messageContent: string) => 
      apiRequest(`/api/conversations/${conversationId}/messages`, 'POST', { content: messageContent }),
    onSuccess: () => {
      setMessage('');
      queryClient.invalidateQueries({ queryKey: [`/api/conversations/${conversationId}/messages`] });
    },
  });

  const handleSend = () => {
    if (message.trim()) {
      sendMessageMutation.mutate(message);
    }
  };

  const handleSendVoiceNote = async (audioBlob: Blob, duration: number) => {
    try {
      // Create a FormData object to upload the voice note
      const formData = new FormData();
      formData.append('voice', audioBlob, 'voice-note.webm');
      formData.append('conversationId', conversationId || '1');
      formData.append('duration', duration.toString());

      // Upload voice note and send message
      const response = await apiRequest('/api/messages/voice', 'POST', formData);

      // Add voice message to conversation
      queryClient.invalidateQueries({ queryKey: [`/api/conversations/${conversationId}/messages`] });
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

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      {/* Header - Like WhatsApp */}
      <div className="bg-white dark:bg-gray-800 border-b p-4 flex items-center space-x-3">
        <Link href="/messages">
          <Button variant="ghost" size="sm" className="p-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        
        <Avatar className="w-10 h-10">
          <AvatarFallback className="bg-green-100 text-green-700">
            {conversation.participantName.split(' ').map(n => n[0]).join('')}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1">
          <h2 className="font-semibold">{conversation.participantName}</h2>
          {conversation.productName && (
            <p className="text-sm text-muted-foreground">about {conversation.productName}</p>
          )}
        </div>
        
        <Button variant="ghost" size="sm" className="p-2">
          <Phone className="w-5 h-5" />
        </Button>
      </div>

      {/* Messages - Like WhatsApp bubbles */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isMe = msg.senderId === user?.id;
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                isMe 
                  ? 'bg-green-500 text-white' 
                  : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
              }`}>
                {msg.type === 'voice' ? (
                  // Voice message bubble
                  <div className="flex items-center space-x-3">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => playVoiceNote(msg.id, msg.voiceUrl!)}
                      className={`p-2 rounded-full ${
                        isMe ? 'hover:bg-green-600' : 'hover:bg-gray-600'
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
                  <p className="text-sm">{msg.content}</p>
                )}
                <p className={`text-xs mt-1 ${
                  isMe ? 'text-green-100' : 'text-muted-foreground'
                }`}>
                  {formatDistanceToNow(new Date(msg.timestamp))} ago
                </p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input - Like WhatsApp with Voice Notes */}
      <div className="bg-white dark:bg-gray-800 border-t p-4 pb-24">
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
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 rounded-full border-gray-300"
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            />
            
            {/* Voice Note Button - Like WhatsApp */}
            <Button
              onClick={() => setShowVoiceRecorder(true)}
              size="sm"
              className="rounded-full bg-blue-500 hover:bg-blue-600 p-3"
              data-testid="voice-note-button"
            >
              <Mic className="w-5 h-5 text-white" />
            </Button>
            
            <Button 
              onClick={handleSend}
              disabled={!message.trim() || sendMessageMutation.isPending}
              size="sm"
              className="rounded-full bg-green-500 hover:bg-green-600 p-3"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}