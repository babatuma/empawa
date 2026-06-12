import { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Send, Mic, Play, Pause, User, Phone, MessageCircle, QrCode, Receipt } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useGhanaOffline } from "@/hooks/useGhanaOffline";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { Link } from "wouter";

interface Message {
  id: number;
  content: string;
  senderId: string;
  senderName: string;
  timestamp: string;
  type?: 'text' | 'coordination';
  voiceNote?: string;
  voiceDuration?: number;
}

interface VoiceNote {
  id: string;
  audioUrl: string;
  duration: number;
  transcript?: string;
}

export default function FatimaChat() {
  const [message, setMessage] = useState('');
  const [streamingMessageId, setStreamingMessageId] = useState<number | null>(null);
  const [streamingText, setStreamingText] = useState('');
  const [urlParams, setUrlParams] = useState<URLSearchParams>(new URLSearchParams());
  const [conversationContext, setConversationContext] = useState<{
    lastTopic?: string;
    lastAction?: string;
    userIntent?: string;
    pendingConnections?: string[];
    discussedProducts?: string[];
    userPreferences?: any;
  }>({});
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [playingVoiceId, setPlayingVoiceId] = useState<number | null>(null);
  const [showChannelSelection, setShowChannelSelection] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<'app' | 'whatsapp' | null>(null);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [showReviewsPreview, setShowReviewsPreview] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const networkStatus = useNetworkStatus();
  const { recordOfflineAction, isOfflineMode } = useGhanaOffline();
  const { toast } = useToast();

  const currentUserId = 'buyer-1';

  // Check for active reference codes
  const { data: referenceCodes = [] } = useQuery<any[]>({
    queryKey: ['/api/reference-transactions/buyer'],
    enabled: !!currentUserId
  });

  const activeCodesCount = (referenceCodes || []).filter((code: any) => 
    ['pending', 'contacted', 'negotiating'].includes(code.status) && 
    new Date(code.expiresAt) > new Date()
  ).length;

  // Demo message
  const demoMessages: Message[] = [
    {
      id: 1,
      content: "Akwaaba! 🇬🇭 I'm Fatima, your smart shopping assistant for Ghana's markets. I help you find the best prices, connect with trusted sellers, and build your credit profile. What would you like to know about today?",
      senderId: 'fatima',
      senderName: 'Fatima',
      timestamp: new Date().toISOString(),
      type: 'text'
    }
  ];

  // Initialize messages with demo data and handle URL parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setUrlParams(params);
    
    if (chatMessages.length === 0) {
      const contextualMessages = [...demoMessages];
      
      // Handle shopping list sharing context
      if (params.get('context') === 'list' && params.get('items')) {
        const items = decodeURIComponent(params.get('items') || '');
        const action = params.get('action') || 'find-deals';
        
        contextualMessages.push({
          id: 2,
          content: `Perfect! I can help you save money and time on your shopping list: ${items}. \n\nI'll find you the best prices across Ghana's markets and coordinate all your purchases so you can get everything in one efficient trip. Plus, I'll give you reference codes to protect each transaction - no more payment disputes! 💰⏰\n\nReady to start saving?`,
          senderId: 'fatima',
          senderName: 'Fatima',
          timestamp: new Date().toISOString(),
          type: 'text'
        });
      }
      
      setChatMessages(contextualMessages);
    }
  }, []);

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const messages = chatMessages;

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (messageContent: string) => {
      const userMessage: Message = {
        id: Date.now(),
        content: messageContent,
        senderId: currentUserId,
        senderName: 'User',
        timestamp: new Date().toISOString(),
        type: 'text'
      };
      setChatMessages(prev => [...prev, userMessage]);

      // Add typing indicator immediately for AI thinking effect
      const typingIndicator: Message = {
        id: Date.now() + 999,
        content: 'typing',
        senderId: 'fatima',
        senderName: 'Fatima',
        timestamp: new Date().toISOString(),
        type: 'text'
      };
      setChatMessages(prev => [...prev, typingIndicator]);

      // Smart AI thinking time - varies based on message complexity
      const complexity = messageContent.length + (messageContent.split(' ').length * 50);
      const thinkingTime = Math.min(Math.max(800 + complexity, 1200), 3000);

      setTimeout(() => {
        const responseText = generateFatimaResponse(messageContent);
        const responseId = Date.now() + 1;
        
        // Remove typing indicator and add streaming placeholder
        setChatMessages(prev => 
          prev.filter(msg => msg.content !== 'typing').concat({
            id: responseId,
            content: '',
            senderId: 'fatima',
            senderName: 'Fatima',
            timestamp: new Date().toISOString(),
            type: 'text'
          })
        );
        
        // Start streaming effect
        setStreamingMessageId(responseId);
        streamText(responseText, responseId);
      }, thinkingTime);

      return Promise.resolve({ success: true, message: messageContent });
    },
    onSuccess: () => {
      setMessage('');
    },
    onError: (error) => {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Enhanced reference transaction creation using new engine
  const createAutoReference = async (params: {
    productName: string;
    estimatedPrice?: number;
    sellerId?: number;
    quantity?: string;
    context?: string;
    metadata?: any;
  }) => {
    try {
      const response = await apiRequest("POST", "/api/auto-reference", {
        buyerId: 1, // Current user
        sellerId: params.sellerId || 2, // Default seller (Kofi from Circle Market)
        productName: params.productName,
        estimatedPrice: params.estimatedPrice,
        quantity: params.quantity || '1 unit',
        context: params.context || 'fatima_chat',
        conversationId: `fatima-chat-${Date.now()}`,
        metadata: {
          fatimaRecommended: true,
          chatContext: 'purchase_intent_detected',
          ...params.metadata
        }
      });
      
      const result = await response.json();
      const referenceCode = result.referenceCode;
      console.log('🎯 Auto-generated reference code:', referenceCode);
      return referenceCode;
    } catch (error) {
      console.error('Failed to create auto reference:', error);
      // Fallback to old method
      try {
        const fallbackResponse = await apiRequest("POST", "/api/reference-transactions", {
          sellerId: params.sellerId || 2,
          productName: params.productName,
          estimatedPrice: params.estimatedPrice,
          productDescription: `${params.productName} as discussed with Fatima`,
          sellerContact: "Contact through Empawa platform"
        });
        
        const fallbackResult = await fallbackResponse.json();
        return fallbackResult.referenceCode;
      } catch (fallbackError) {
        console.error('Fallback reference creation also failed:', fallbackError);
        return null;
      }
    }
  };

  const generateFatimaResponse = (userMessage: string) => {
    const lowerMessage = userMessage.toLowerCase();
    
    // Look at recent conversation history for context (more reliable than state)
    const recentMessages = messages.slice(-3); // Get last 3 messages
    const lastFatimaMessage = recentMessages.find(msg => msg.senderId === 'fatima')?.content || '';
    
    // Contextual intelligence - remember what we were discussing
    const isAffirmativeResponse = lowerMessage.includes('yes') || lowerMessage.includes('yeah') || lowerMessage.includes('sure') || lowerMessage.includes('okay') || lowerMessage.includes('ok');
    const isNegativeResponse = lowerMessage.includes('no') || lowerMessage.includes('nah') || lowerMessage.includes('not really');
    
    // Smart context detection from conversation history
    const wasOfferingKofiConnection = lastFatimaMessage.includes('Should I help you connect with him') || lastFatimaMessage.includes('Kofi at Circle Market');
    const wasDiscussingRice = lastFatimaMessage.includes('rice') || lastFatimaMessage.includes('Rice');
    const wasOfferingBulkDiscount = lastFatimaMessage.includes('bulk discounts available');
    const wasAskingLocationPreference = lastFatimaMessage.includes('Which area is most convenient') || lastFatimaMessage.includes('area works best') || lastFatimaMessage.includes('location or preferred area');
    const wasAskingAboutProducts = lastFatimaMessage.includes('What specific product') || lastFatimaMessage.includes('shopping for something specific');
    const wasAskingMultipleQuestions = lastFatimaMessage.includes('🤔') && (lastFatimaMessage.includes('•') || lastFatimaMessage.includes('‣'));
    
    // Handle contextual follow-ups based on previous conversation
    if (isAffirmativeResponse && wasOfferingKofiConnection && wasDiscussingRice) {
      // Generate reference code immediately for this transaction
      setTimeout(async () => {
        try {
          const referenceCode = await createAutoReference({
            productName: "Rice",
            estimatedPrice: 5.90,
            sellerId: 2,
            quantity: "per kg",
            context: "fatima_confirmation",
            metadata: { seller: "Kofi at Circle Market", priceUnit: "per kg" }
          });
          if (referenceCode) {
            // Add follow-up message with reference code
            const followUpMessage: Message = {
              id: Date.now() + 1000,
              content: `🏷️ **TRANSACTION REFERENCE: ${referenceCode}**\n\nGreat news! I've created a secure reference for your rice purchase. Share this code with Kofi when you contact him - it guarantees you get the exact price we discussed and helps track your transaction for credit building.\n\n📋 **What this reference includes:**\n✅ Product: Rice at GH₵5.90/kg\n✅ Seller: Kofi at Circle Market\n✅ Valid for: 48 hours\n✅ Credit tracking: Enabled\n\nKofi will recognize this code and give you priority service!\n\n**📱 View all your codes anytime in "My Codes" section**`,
              senderId: 'fatima',
              senderName: 'Fatima',
              timestamp: new Date().toISOString(),
              type: 'text'
            };
            setChatMessages(prev => [...prev, followUpMessage]);
            
            // Refresh the reference codes query so it appears in tracking
            queryClient.invalidateQueries({ queryKey: ['/api/reference-transactions/buyer'] });
            
            // Show success toast
            toast({
              title: "🏷️ Reference Code Created!",
              description: `Code ${referenceCode} is ready to use`,
              duration: 4000
            });
          }
        } catch (error) {
          console.error('Failed to create reference transaction:', error);
        }
      }, 2000); // Add slight delay for natural flow

      return "Perfect! Let me connect you with Kofi right away. 🤝\n\n📱 **Kofi's Details:**\n• **Location**: Circle Market, Stall 23A\n• **Phone**: +233 24 123 4567\n• **Best Times**: 7AM-6PM daily\n• **Specialties**: Local & imported rice, bulk discounts\n\n💡 **Here's what I'll do for you:**\n✅ I'm sending Kofi a message that you're interested in rice\n✅ Letting him know you're a verified buyer from our platform\n✅ He'll give you priority pricing because you came through me\n✅ **Creating a secure transaction reference for tracking**\n\n🤔 **Quick questions for Kofi:**\n• How many kg of rice do you need?\n• When do you plan to visit or would you prefer delivery?\n• Any budget range you're working with?\n\nI'll generate a reference code that guarantees this exact price and builds your credit profile!";
    }
    
    if (isAffirmativeResponse && wasOfferingBulkDiscount) {
      return "Excellent choice! Bulk buying is where you really save money. 💰\n\n📊 **Let me calculate your savings:**\n• 5-10kg: 5% discount\n• 10-25kg: 10% discount  \n• 25+ kg: 15% discount + free delivery\n\n🤔 **I need to know:**\n• How much rice do you typically use per month?\n• Are you buying for family or small business?\n• What's your ideal pickup/delivery day?\n\nBased on your answer, I can connect you with the seller who gives the best bulk rates in your area and arrange everything for you!";
    }
    
    if (isNegativeResponse && wasOfferingKofiConnection) {
      return "No worries at all! Let me show you other great options instead. 🔍\n\n🏪 **Alternative Rice Sellers:**\n• **Akosua at Makola** - GH₵6.10/kg, very reliable, great customer service\n• **Kwame at Kaneshie** - GH₵6.00/kg, offers payment plans\n• **Auntie Sarah at Circle** - GH₵6.30/kg, premium quality, small batches\n\n🤔 **What matters most to you?**\n• Lowest price possible?\n• Convenient location?\n• Payment flexibility?\n• Premium quality rice?\n\nTell me your priority and I'll recommend the perfect seller for your specific needs!";
    }
    
    if (lowerMessage.includes('rice') && (lowerMessage.includes('price') || lowerMessage.includes('today'))) {
      // Detect purchase intent
      const hasPurchaseIntent = lowerMessage.includes('buy') || lowerMessage.includes('purchase') || lowerMessage.includes('get') || lowerMessage.includes('need');
      
      if (hasPurchaseIntent) {
        // Immediately create reference transaction for serious buyers
        setTimeout(async () => {
          try {
            const referenceCode = await createAutoReference({
              productName: "Rice",
              estimatedPrice: 5.90,
              sellerId: 2,
              quantity: "per kg",
              context: "purchase_intent_detected",
              metadata: { urgency: "immediate", priceUnit: "per kg" }
            });
            if (referenceCode) {
              const followUpMessage: Message = {
                id: Date.now() + 1000,
                content: `🏷️ **SMART PURCHASE REFERENCE: ${referenceCode}**\n\nI can tell you're ready to buy! I've created this reference to:\n✅ Lock in today's best price: GH₵5.90/kg\n✅ Connect you with Kofi at Circle Market\n✅ Track this purchase for your credit profile\n✅ Ensure you get verified quality\n\nShow Kofi this code for instant recognition and guaranteed pricing!`,
                senderId: 'fatima',
                senderName: 'Fatima',
                timestamp: new Date().toISOString(),
                type: 'text'
              };
              setChatMessages(prev => [...prev, followUpMessage]);
            }
          } catch (error) {
            console.error('Failed to create reference transaction:', error);
          }
        }, 1500);
      }

      return "Perfect! I can see you're shopping for rice today. Let me help you get the best deal:\n\n💰 **Today's Rice Prices:**\n• Circle Market: GH₵5.90/kg - excellent value!\n• Kaneshie Market: GH₵6.20/kg - average pricing\n• Makola Market: GH₵6.50/kg - premium location\n\n🤔 **Quick questions to help you better:**\n• How much rice do you need? (bulk discounts available)\n• Which area is most convenient for you?\n• Do you prefer local rice or imported?\n\nI know Kofi at Circle Market personally - he's very reliable and often gives better deals for regular customers. Should I help you connect with him, or would you like me to check other options first?";
    }
    
    if (lowerMessage.includes('gari') || lowerMessage.includes('sellers')) {
      return "Excellent choice! Gari is such a staple - I want to make sure you get quality and good value.\n\n🏪 **Trusted Gari Sellers:**\n• **Akosua at Makola Market** - GH₵7.20/kg\n  ✅ 15 years experience, customers love her consistency\n• **Kofi at Circle Market** - GH₵5.90/kg\n  ✅ Best prices + bulk discounts available\n• **Kwame at Kaneshie** - GH₵6.45/kg\n  ✅ Newer but excellent customer reviews\n\n🤔 **To give you the perfect recommendation:**\n• What's your budget range per kg?\n• Do you buy weekly or monthly?\n• Any particular texture preference (fine/coarse)?\n\nAlso, which area is easiest for you to reach? I can suggest the most convenient seller and even check if they offer delivery!";
    }
    
    if (lowerMessage.includes('credit') || lowerMessage.includes('scoring')) {
      return "Ah, smart question! Your credit profile is actually your gateway to better deals and opportunities. Let me break this down:\n\n📊 **How You Build Credit Points:**\n• Price checking: +2 points (you're doing this now!)\n• Buying from verified sellers: +5 points\n• Honest reviews: +3 points  \n• On-time payments: +10 points\n• Regular platform activity: +1 point daily\n\n💡 **What Higher Scores Unlock:**\n✅ Payment plans from sellers\n✅ Bulk purchase discounts\n✅ Priority access to fresh stock\n✅ Exclusive member deals\n\n🤔 **I'm curious about your situation:**\n• Are you looking to make a big purchase soon?\n• Do you usually prefer to pay upfront or in installments?\n• What's your main shopping goal right now?\n\nBased on your answer, I can suggest the fastest way to boost your score and unlock the benefits you need!";
    }
    
    if (lowerMessage.includes('compare') || lowerMessage.includes('market')) {
      return "Great idea! Market comparison is my specialty - I track prices across Ghana in real-time.\n\n📍 **Markets I Monitor:**\n• Makola Market (Accra) - largest selection\n• Circle Market (Accra) - competitive prices  \n• Kaneshie Market (Accra) - convenient location\n• Kejetia Market (Kumasi) - northern connection\n• Tamale Central - best northern prices\n• Plus 15+ other locations\n\n🤔 **To give you the most relevant comparison:**\n• What specific product are you shopping for?\n• What's your location or preferred area?\n• Are you buying for personal use or business?\n• What's most important - price, quality, or convenience?\n\nOnce I know this, I can show you exactly where to get the best deal and even suggest the optimal time to shop based on market patterns!";
    }
    
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      return "Akwaaba! Welcome! 🇬🇭 I'm so happy you're here.\n\nI'm Fatima, your personal shopping assistant for Ghana's markets. Think of me as your market-savvy friend who knows all the best deals and trustworthy sellers.\n\n💫 **Here's what I can help you with today:**\n• Find the best prices across different markets\n• Connect you with reliable sellers I personally know\n• Help you build credit for better deals\n• Give you insider tips on market trends\n\n🤔 **Tell me, what brings you here today?**\n• Looking for specific products?\n• Wanting to save money on groceries?\n• Curious about building your buyer profile?\n• Just exploring what's available?\n\nI'm genuinely excited to help make your shopping experience amazing! What's on your mind?";
    }
    
    // Handle rice type preference (local vs imported)
    if (wasDiscussingRice && (lowerMessage.includes('local') || lowerMessage.includes('imported'))) {
      const prefersLocal = lowerMessage.includes('local');
      const prefersImported = lowerMessage.includes('imported');
      
      if (prefersLocal) {
        return "Excellent choice! Local rice is fantastic - it's fresher, supports Ghanaian farmers, and often has better flavor. 🌾\n\n🇬🇭 **Best Local Rice Suppliers:**\n• **Kofi at Circle Market** - GH₵5.90/kg\n  ✅ Sources directly from Northern Ghana farms\n  ✅ Always fresh, never stored long-term\n  ✅ Perfect for jollof, waakye, and daily meals\n\n• **Akosua at Makola** - GH₵6.10/kg  \n  ✅ Premium local varieties\n  ✅ Great for special occasions\n\n🤝 **I recommend Kofi because:**\n• He specializes in high-quality local rice\n• Direct farm relationships = better prices\n• Knows exactly which harvest batches are best\n\nShould I connect you with Kofi for your local rice? He'll give you the freshest batch available!";
      }
      
      if (prefersImported) {
        return "I understand! Imported rice has its advantages - consistent texture, longer grain varieties, great for certain dishes. 🍚\n\n🌍 **Best Imported Rice Options:**\n• **Thai Jasmine** - GH₵7.50/kg at Circle Market\n• **Indian Basmati** - GH₵8.20/kg at Makola Market\n• **American Long Grain** - GH₵6.80/kg at Kaneshie\n\n🎯 **Kofi at Circle Market is still your best bet:**\n• Widest imported rice selection\n• Guarantees authenticity (no mixing)\n• Best prices on premium imported varieties\n\nShould I connect you with Kofi for imported rice? He can show you all his premium international options!";
      }
    }

    // Handle location/area responses  
    if (wasAskingLocationPreference && !wasDiscussingRice && (lowerMessage.includes('circle') || lowerMessage.includes('makola') || lowerMessage.includes('kaneshie') || lowerMessage.includes('near') || lowerMessage.includes('close'))) {
      return "Got it! You prefer to shop locally - that's smart! Local sellers often give better prices and you build relationships.\n\n🏪 **Best Local Markets Near You:**\n• Circle Market - competitive prices, friendly vendors\n• Kaneshie Market - convenient, good variety\n• Makola Market - largest selection\n\nWhat product are you looking for? I can connect you with the best local seller for exactly what you need!";
    }

    // Handle responses that seem to be answering previous questions
    if (wasAskingMultipleQuestions && !isAffirmativeResponse && !isNegativeResponse && userMessage.length < 20) {
      const possibleAnswers = ['local', 'imported', 'bulk', 'weekly', 'monthly', 'delivery', 'pickup', 'budget', 'quality', 'price', 'convenience'];
      const isLikelyAnswer = possibleAnswers.some(answer => lowerMessage.includes(answer));
      
      if (isLikelyAnswer) {
        return "Great choice! I can see you've thought about what you need. Let me use that to give you the perfect recommendation:\n\n✅ **Your preference**: " + userMessage + "\n\n🎯 **Based on this, here's what I suggest:**\n\nIf you're focused on **" + userMessage.toLowerCase() + "**, I know exactly who can help you. Let me connect you with the seller who specializes in exactly what you're looking for.\n\nShould I go ahead and make that connection for you? I can have them prepare exactly what you need!";
      }
    }
    
    // Handle detailed follow-up after connection is made
    const wasConnectingWithKofi = lastFatimaMessage.includes("Kofi's Details") || lastFatimaMessage.includes("Quick questions for Kofi");
    if (wasConnectingWithKofi && (lowerMessage.includes('kg') || lowerMessage.includes('delivery') || lowerMessage.includes('budget') || lowerMessage.includes('need'))) {
      return "Perfect! I'm noting all these details for Kofi. Let me finalize this connection for you:\n\n📋 **Your Request Summary:**\n✅ Product: Rice\n✅ Seller: Kofi at Circle Market\n✅ Your details: " + userMessage + "\n\n📱 **Next Steps:**\n1. I'm sending your requirements to Kofi now\n2. He'll prepare your order and calculate the best price\n3. You'll get his direct contact in 5-10 minutes\n4. He'll hold the rice for you until tomorrow\n\n🎯 **What you can expect:**\n• Priority pricing (usually 5-10% less than walk-in customers)\n• Fresh stock reserved for you\n• Flexible pickup time\n• His personal guarantee on quality\n\nI'll send you a message once Kofi confirms everything. Anything else you need help with while we wait?";
    }
    
    return "I love that you're reaching out! Every question helps me understand how to serve you better.\n\n🤔 **I want to make sure I give you exactly what you need:**\n• Are you shopping for something specific today?\n• Looking to discover new products or sellers?\n• Want to understand how our platform works?\n• Curious about market prices in general?\n\n💡 **Popular things people ask me about:**\n✅ Current prices for rice, gari, plantain, tomatoes\n✅ Trusted sellers in different areas\n✅ How to build credit for better deals\n✅ Market comparison and trends\n\nWhat sounds most interesting to you right now? I'm here to help with whatever you need!";
  };

  const handleSendMessage = () => {
    if (!message.trim()) return;
    sendMessageMutation.mutate(message);
  };

  const sendQuickMessage = (messageText: string) => {
    sendMessageMutation.mutate(messageText);
  };

  // ChatGPT-style streaming text effect
  const streamText = (fullText: string, messageId: number) => {
    const words = fullText.split(' ');
    let currentIndex = 0;
    
    const streamInterval = setInterval(() => {
      if (currentIndex >= words.length) {
        clearInterval(streamInterval);
        setStreamingMessageId(null);
        setStreamingText('');
        
        // Update final message
        setChatMessages(prev => 
          prev.map(msg => 
            msg.id === messageId 
              ? { ...msg, content: fullText }
              : msg
          )
        );
        return;
      }
      
      const streamedText = words.slice(0, currentIndex + 1).join(' ');
      setStreamingText(streamedText);
      
      // Update message with streamed content
      setChatMessages(prev => 
        prev.map(msg => 
          msg.id === messageId 
            ? { ...msg, content: streamedText }
            : msg
        )
      );
      
      currentIndex++;
    }, 50 + Math.random() * 50); // Variable speed like real typing
  };

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-gray-800">
      {/* Polished Fatima Welcome */}
      {messages.length <= 1 && (
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Akwaaba! I'm Fatima 🇬🇭
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Your smart shopping assistant for Ghana's markets
            </p>
          </div>

          {/* Live Market Preview */}
          <div className="bg-gradient-to-r from-yellow-50 via-red-50 to-green-50 dark:from-yellow-900/20 dark:via-red-900/20 dark:to-green-900/20 rounded-xl border border-yellow-200 dark:border-yellow-700 p-4 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Live from Ghana's markets</span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="font-medium text-gray-700 dark:text-gray-200">Best rice deal</div>
                <div className="text-green-600 dark:text-green-400 font-bold">Circle Market - GH₵5.90/kg</div>
              </div>
              <div>
                <div className="font-medium text-gray-700 dark:text-gray-200">Top gari seller</div>
                <div className="text-blue-600 dark:text-blue-400 font-bold">Kofi's Store ⭐ 4.8</div>
              </div>
            </div>
          </div>

          <div className="text-center mb-6">
            <p className="text-gray-700 dark:text-gray-300">
              I help you find the best prices, connect with trusted sellers, and build your credit profile. What can I help you with?
            </p>
          </div>

          {/* Conversation Starters */}
          <div className="space-y-3">
            <button 
              onClick={() => sendQuickMessage('What are rice prices like today?')}
              className="w-full text-left bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 py-3 px-4 rounded-lg transition-colors border border-gray-200 dark:border-gray-600 shadow-sm"
            >
              What are rice prices like today?
            </button>
            
            <button 
              onClick={() => sendQuickMessage('Can you recommend trusted gari sellers?')}
              className="w-full text-left bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 py-3 px-4 rounded-lg transition-colors border border-gray-200 dark:border-gray-600 shadow-sm"
            >
              Can you recommend trusted gari sellers?
            </button>
            
            <button 
              onClick={() => sendQuickMessage('How does the credit scoring work?')}
              className="w-full text-left bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 py-3 px-4 rounded-lg transition-colors border border-gray-200 dark:border-gray-600 shadow-sm"
            >
              How does the credit scoring work?
            </button>
            
            <button 
              onClick={() => sendQuickMessage('Compare prices across markets')}
              className="w-full text-left bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 py-3 px-4 rounded-lg transition-colors border border-gray-200 dark:border-gray-600 shadow-sm"
            >
              Compare prices across markets
            </button>
          </div>

          <div className="text-center mt-6 text-xs text-gray-500 dark:text-gray-400">
            🇬🇭 Powered by field teams across Ghana's markets
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto p-4 pb-60">
          <div className="space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-4 ${
                  msg.senderId === currentUserId ? 'flex-row-reverse' : 'flex-row'
                } group`}
                data-testid={`message-${msg.id}`}
              >
                {msg.senderId !== currentUserId && (
                  <div className="relative">
                    <Avatar className="w-10 h-10 bg-gradient-to-br from-yellow-500 via-red-500 to-green-600 flex-shrink-0">
                      <AvatarFallback className="text-white text-sm font-bold">F</AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                      <span className="text-white text-xs">🇬🇭</span>
                    </div>
                  </div>
                )}
                
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                    msg.senderId === currentUserId
                      ? 'bg-blue-600 text-white'
                      : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600'
                  }`}
                >
                  {msg.content === 'typing' ? (
                    // Smart AI Thinking Indicator
                    <div className="flex items-center gap-3 py-1">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gradient-to-r from-yellow-500 to-red-500 rounded-full animate-pulse"></div>
                        <div className="w-2 h-2 bg-gradient-to-r from-red-500 to-green-500 rounded-full animate-pulse delay-75"></div>
                        <div className="w-2 h-2 bg-gradient-to-r from-green-500 to-yellow-500 rounded-full animate-pulse delay-150"></div>
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400 italic">
                        Fatima is thinking...
                      </span>
                    </div>
                  ) : (
                    <div className="relative">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                      {streamingMessageId === msg.id && msg.content && (
                        <span className="inline-block w-2 h-4 bg-gray-700 dark:bg-gray-300 ml-1 animate-pulse"></span>
                      )}
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDistanceToNow(new Date(msg.timestamp))} ago
                    </p>
                    
                    {/* Rufus-style feedback buttons */}
                    {msg.senderId !== currentUserId && (
                      <div className="flex gap-2">
                        <button className="p-1 text-gray-400 hover:text-green-600 transition-colors">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                          </svg>
                        </button>
                        <button className="p-1 text-gray-400 hover:text-red-600 transition-colors">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M18 9.5a1.5 1.5 0 11-3 0v-6a1.5 1.5 0 013 0v6zM14 9.667v-5.43a2 2 0 00-1.106-1.79l-.05-.025A4 4 0 0011.057 2H5.64a2 2 0 00-1.962 1.608l-1.2 6A2 2 0 004.44 12H8v4a2 2 0 002 2 1 1 0 001-1v-.667a4 4 0 01.8-2.4l1.4-1.866a4 4 0 00.8-2.4z" />
                          </svg>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                
                {msg.senderId === currentUserId && (
                  <Avatar className="w-8 h-8 bg-blue-600 flex-shrink-0">
                    <AvatarFallback className="text-white text-sm">
                      <User className="w-4 h-4" />
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
          </div>
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Ghana-Style Quick Actions */}
      <div className="fixed bottom-28 left-0 right-0 bg-gradient-to-r from-yellow-50 via-red-50 to-green-50 dark:from-yellow-900/30 dark:via-red-900/30 dark:to-green-900/30 border-t border-yellow-200 dark:border-yellow-700 p-2 z-40">
        <div className="max-w-2xl mx-auto flex gap-2 justify-center">
          <button 
            onClick={() => sendQuickMessage('Rice prices today')}
            className="flex-shrink-0 px-3 py-2 bg-yellow-100 dark:bg-yellow-800 text-yellow-800 dark:text-yellow-200 rounded-full text-sm font-medium hover:bg-yellow-200 dark:hover:bg-yellow-700 transition-colors"
          >
            🌾 Prices
          </button>
          <button 
            onClick={() => sendQuickMessage('Trusted sellers')}
            className="flex-shrink-0 px-3 py-2 bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 rounded-full text-sm font-medium hover:bg-blue-200 dark:hover:bg-blue-700 transition-colors"
          >
            🏪 Sellers
          </button>
          <button 
            onClick={() => sendQuickMessage('Credit building')}
            className="flex-shrink-0 px-3 py-2 bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-200 rounded-full text-sm font-medium hover:bg-green-200 dark:hover:bg-green-700 transition-colors"
          >
            💎 Credit
          </button>
        </div>
      </div>

      {/* Streamlined Input Interface */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-yellow-400 via-red-500 to-green-600 p-1 shadow-2xl z-50">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-3 m-1 shadow-lg">
          <div className="max-w-2xl mx-auto">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask Fatima anything..."
                  className="w-full px-4 py-3 pr-12 border-2 border-gray-200 dark:border-gray-600 rounded-full focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  data-testid="input-message"
                />
                <button
                  onClick={() => setShowVoiceRecorder(true)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded-full transition-colors"
                  data-testid="button-voice-input"
                >
                  <Mic className="w-4 h-4" />
                </button>
              </div>
              
              <button
                onClick={handleSendMessage}
                disabled={!message.trim() || sendMessageMutation.isPending}
                className="px-4 py-3 bg-gradient-to-r from-yellow-500 via-red-500 to-green-600 text-white rounded-full hover:from-yellow-600 hover:via-red-600 hover:to-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg transition-all"
                data-testid="button-send-message"
              >
                {sendMessageMutation.isPending ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}