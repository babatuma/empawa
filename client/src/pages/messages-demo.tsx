import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle, Send, ArrowLeft, Phone, Video, MoreVertical } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

interface DemoThread {
  id: number;
  buyerId: number;
  sellerId: number;
  buyer: { id: number; name: string; role: string; };
  seller: { id: number; name: string; role: string; };
  lastMessageAt: string | null;
  messages: {
    id: number;
    text: string;
    createdAt: string;
    sender: { id: number; name: string; };
  }[];
}

export default function MessagesDemo() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedThread, setSelectedThread] = useState<DemoThread | null>(null);
  const [newMessage, setNewMessage] = useState("");

  // Demo threads for immediate testing
  const demoThreads: DemoThread[] = [
    {
      id: 1,
      buyerId: user?.id || 3,
      sellerId: 2,
      buyer: { id: user?.id || 3, name: user?.name || "Demo User", role: "buyer" },
      seller: { id: 2, name: "Ama's Fashion", role: "seller" },
      lastMessageAt: new Date().toISOString(),
      messages: [
        {
          id: 1,
          text: "Hello! I saw your kente cloth on the feed. Is it still available?",
          createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
          sender: { id: user?.id || 3, name: user?.name || "Demo User" }
        },
        {
          id: 2,
          text: "Yes, it's still available! Very beautiful piece. Would you like to see more photos?",
          createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
          sender: { id: 2, name: "Ama's Fashion" }
        }
      ]
    },
    {
      id: 2,
      buyerId: user?.id || 3,
      sellerId: 3,
      buyer: { id: user?.id || 3, name: user?.name || "Demo User", role: "buyer" },
      seller: { id: 3, name: "Kwame Electronics", role: "seller" },
      lastMessageAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      messages: [
        {
          id: 3,
          text: "When can you deliver the phone?",
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          sender: { id: user?.id || 3, name: user?.name || "Demo User" }
        },
        {
          id: 4,
          text: "I can deliver tomorrow morning. What's your location?",
          createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          sender: { id: 3, name: "Kwame Electronics" }
        }
      ]
    }
  ];

  const handleSendMessage = () => {
    if (!selectedThread || !newMessage.trim()) return;

    const newMsg = {
      id: Date.now(),
      text: newMessage.trim(),
      createdAt: new Date().toISOString(),
      sender: { id: user?.id || 3, name: user?.name || "Demo User" }
    };

    selectedThread.messages.push(newMsg);
    selectedThread.lastMessageAt = new Date().toISOString();
    setNewMessage("");
    
    toast({
      description: "✅ Message sent!",
      duration: 1000
    });
  };

  // Transactional features for chat (Priority 1: Credit integration)
  const handleSendQuickOrder = () => {
    if (!selectedThread) return;

    const orderMsg = {
      id: Date.now(),
      text: "🛒 I'm interested in placing an order. Can you please send me an invoice?",
      createdAt: new Date().toISOString(),
      sender: { id: user?.id || 3, name: user?.name || "Demo User" }
    };

    selectedThread.messages.push(orderMsg);
    selectedThread.lastMessageAt = new Date().toISOString();
    
    toast({
      description: "📦 Order request sent!",
      duration: 2000
    });
  };
  
  // Credit negotiation helper (Priority 1: Credit integration)
  const handleRequestCredit = () => {
    if (!selectedThread) return;

    const creditMsg = {
      id: Date.now(),
      text: "💳 I'd like to discuss credit terms for this purchase. What payment options do you offer?",
      createdAt: new Date().toISOString(),
      sender: { id: user?.id || 3, name: user?.name || "Demo User" }
    };

    selectedThread.messages.push(creditMsg);
    selectedThread.lastMessageAt = new Date().toISOString();
    
    toast({
      description: "💰 Credit request sent!",
      duration: 2000
    });
  };
  
  // Price negotiation helper
  const handleNegotiatePrice = () => {
    if (!selectedThread) return;

    const priceMsg = {
      id: Date.now(),
      text: "💰 Can we discuss the price? I'm very interested in this product.",
      createdAt: new Date().toISOString(),
      sender: { id: user?.id || 3, name: user?.name || "Demo User" }
    };

    selectedThread.messages.push(priceMsg);
    selectedThread.lastMessageAt = new Date().toISOString();
    
    toast({
      description: "💬 Price negotiation started!",
      duration: 2000
    });
  };

  // Authentication required for messaging
  // Demo mode - no authentication required for MVP launch

  if (selectedThread) {
    const otherUser = selectedThread.buyerId === (user?.id || 3) ? selectedThread.seller : selectedThread.buyer;
    
    return (
      <div className="h-screen bg-white dark:bg-gray-900 flex flex-col" data-testid="chat-view">
        {/* Chat Header */}
        <div className="p-4 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedThread(null)}
              className="rounded-full"
              data-testid="back-to-threads"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="relative">
              <Avatar className="w-10 h-10">
                <AvatarFallback className="bg-ghana-green text-white">
                  {otherUser.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-1">
                <h3 className="font-medium text-gray-900 dark:text-white" data-testid={`chat-with-${otherUser.id}`}>
                  {otherUser.name}
                </h3>
                <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs">✓</span>
                </div>
              </div>
              <p className="text-sm text-gray-500">online</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="icon" className="rounded-full">
              <Phone className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Video className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full">
              <MoreVertical className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {selectedThread.messages.length === 0 ? (
              <div className="text-center py-8">
                <MessageCircle className="h-8 w-8 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                  No messages yet. Start the conversation!
                </p>
                {/* Conversation starters */}
                <div className="space-y-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleSendQuickOrder}
                    className="w-full justify-start"
                    data-testid="quick-order"
                  >
                    🛒 Quick Order
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleRequestCredit}
                    className="w-full justify-start"
                    data-testid="request-credit"
                  >
                    💳 Request Credit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleNegotiatePrice}
                    className="w-full justify-start"
                    data-testid="negotiate-price"
                  >
                    💰 Negotiate Price
                  </Button>
                </div>
              </div>
            ) : (
              selectedThread.messages.map((message) => {
                const isMe = message.sender.id === (user?.id || 3);
                return (
                  <div key={message.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      isMe 
                        ? 'bg-ghana-green text-white' 
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                    }`}>
                      <p className="text-sm">{message.text}</p>
                      <p className={`text-xs mt-1 ${isMe ? 'text-ghana-green-100' : 'text-gray-500'}`}>
                        {new Date(message.createdAt).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>

        {/* Quick Actions Bar (Priority 1: Transactional Features) */}
        {selectedThread.messages.length > 0 && (
          <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700">
            <div className="flex items-center space-x-2 overflow-x-auto">
              <Button
                size="sm"
                variant="outline"
                onClick={handleSendQuickOrder}
                className="flex-shrink-0"
                data-testid="quick-order-action"
              >
                🛒 Order
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleRequestCredit}
                className="flex-shrink-0"
                data-testid="credit-action"
              >
                💳 Credit
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleNegotiatePrice}
                className="flex-shrink-0"
                data-testid="price-action"
              >
                💰 Price
              </Button>
            </div>
          </div>
        )}

        {/* Message Input */}
        <div className="p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1"
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              data-testid="message-input"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!newMessage.trim()}
              className="bg-ghana-green hover:bg-ghana-green/90"
              data-testid="send-message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900" data-testid="messages-page">
      <div className="max-w-4xl mx-auto p-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg h-[80vh] flex">
          {/* Thread List */}
          <div className="w-full border-r border-gray-200 dark:border-gray-700 flex flex-col">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Messages</h2>
              </div>
            </div>

            <ScrollArea className="flex-1">
              <div className="p-2">
                <div className="space-y-1">
                  {demoThreads.map((thread) => {
                    const otherUser = thread.buyerId === (user?.id || 3) ? thread.seller : thread.buyer;
                    const lastMessage = thread.messages[thread.messages.length - 1];
                    
                    return (
                      <Card
                        key={thread.id}
                        className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                        onClick={() => setSelectedThread(thread)}
                        data-testid={`thread-${thread.id}`}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center space-x-3">
                            <div className="relative">
                              <Avatar className="w-12 h-12">
                                <AvatarFallback className="bg-ghana-green text-white">
                                  {otherUser.name.charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <h4 className="font-medium text-gray-900 dark:text-white truncate">
                                  {otherUser.name}
                                </h4>
                                <span className="text-xs text-gray-500">
                                  {thread.lastMessageAt && new Date(thread.lastMessageAt).toLocaleTimeString('en-US', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </span>
                              </div>
                              <p className="text-sm text-gray-500 truncate">
                                {lastMessage?.text || 'Start a conversation'}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>
    </div>
  );
}