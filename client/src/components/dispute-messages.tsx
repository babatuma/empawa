import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { MessageSquare, Send, User, Shield } from "lucide-react";
import { format } from "date-fns";

interface DisputeMessage {
  id: number;
  disputeId: number;
  senderId: number;
  message: string;
  isSystemMessage: boolean;
  createdAt: string;
  sender: {
    id: number;
    name: string;
    role: string;
  };
}

interface DisputeMessagesProps {
  disputeId: number;
}

export function DisputeMessages({ disputeId }: DisputeMessagesProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newMessage, setNewMessage] = useState("");

  const { data: messages = [], isLoading } = useQuery<DisputeMessage[]>({
    queryKey: ['/api/disputes', disputeId, 'messages'],
    enabled: !!disputeId,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest(`/api/disputes/${disputeId}/messages`, 'POST', {
        message
      });
      return response.json();
    },
    onSuccess: () => {
      setNewMessage("");
      queryClient.invalidateQueries({ queryKey: ['/api/disputes', disputeId, 'messages'] });
      toast({
        title: "Message Sent",
        description: "Your message has been added to the dispute.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send message.",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    
    sendMessageMutation.mutate(newMessage);
  };

  const getUserInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'ops':
        return <Shield className="w-3 h-3" />;
      default:
        return <User className="w-3 h-3" />;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'ops':
        return 'bg-purple-100 text-purple-800';
      case 'seller':
        return 'bg-blue-100 text-blue-800';
      case 'buyer':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <Card data-testid="card-messages-loading">
        <CardContent className="py-8 text-center">
          <div className="animate-pulse">Loading messages...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-dispute-messages">
      <CardHeader>
        <CardTitle className="flex items-center">
          <MessageSquare className="w-5 h-5 mr-2" />
          Dispute Conversation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Messages */}
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="text-center text-gray-500 py-8" data-testid="text-no-messages">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p>No messages yet. Start the conversation below.</p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.isSystemMessage ? 'justify-center' : 
                  message.senderId === user?.id ? 'justify-end' : 'justify-start'
                }`}
                data-testid={`message-${message.id}`}
              >
                {message.isSystemMessage ? (
                  <div className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm text-center max-w-md">
                    <div className="flex items-center justify-center mb-1">
                      <Shield className="w-4 h-4 mr-1" />
                      System
                    </div>
                    <p data-testid={`text-message-${message.id}`}>{message.message}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {format(new Date(message.createdAt), 'MMM d, h:mm a')}
                    </p>
                  </div>
                ) : (
                  <>
                    {message.senderId !== user?.id && (
                      <div className="flex-shrink-0">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="text-xs">
                            {getUserInitials(message.sender.name)}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                    )}
                    <div className={`max-w-md ${message.senderId === user?.id ? 'order-1' : ''}`}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium" data-testid={`text-sender-${message.id}`}>
                          {message.senderId === user?.id ? 'You' : message.sender.name}
                        </span>
                        <Badge className={`text-xs ${getRoleBadgeColor(message.sender.role)}`}>
                          <span className="flex items-center gap-1">
                            {getRoleIcon(message.sender.role)}
                            {message.sender.role}
                          </span>
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {format(new Date(message.createdAt), 'MMM d, h:mm a')}
                        </span>
                      </div>
                      <div
                        className={`p-3 rounded-lg ${
                          message.senderId === user?.id
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-100 text-gray-900'
                        }`}
                      >
                        <p data-testid={`text-message-${message.id}`}>{message.message}</p>
                      </div>
                    </div>
                    {message.senderId === user?.id && (
                      <div className="flex-shrink-0">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="text-xs">
                            {getUserInitials(user.name)}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                    )}
                  </>
                )}
              </div>
            ))
          )}
        </div>

        {/* Message Input */}
        <form onSubmit={handleSendMessage} className="flex gap-2 pt-4 border-t">
          <Textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            rows={2}
            className="flex-1"
            disabled={sendMessageMutation.isPending}
            data-testid="textarea-new-message"
          />
          <Button
            type="submit"
            disabled={!newMessage.trim() || sendMessageMutation.isPending}
            className="self-end"
            data-testid="button-send-message"
          >
            {sendMessageMutation.isPending ? (
              <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}