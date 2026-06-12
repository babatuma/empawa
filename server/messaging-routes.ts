import type { Express } from "express";
import { analytics } from "./analyticsService";

export function registerMessagingRoutes(app: Express, requireAuth: any, storage: any) {
  // =============================================
  // MESSAGING ROUTES - CONVERSATION SYSTEM
  // =============================================

  // Get all conversations for a user
  app.get("/api/conversations", requireAuth, async (req: any, res: any) => {
    try {
      // Demo conversations data
      const demoConversations = req.userRole === 'seller' ? [
        {
          id: 1,
          participantId: 3,
          participantName: "Akosua Mensah",
          participantAvatar: null,
          participantRole: "buyer",
          lastMessage: "Hi! Is the rice still available?",
          lastMessageTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          unreadCount: 2,
          isSellerConversation: true,
          productName: "Rice (Local, 5kg)"
        },
        {
          id: 2,
          participantId: 4,
          participantName: "Kwame Asante", 
          participantAvatar: null,
          participantRole: "buyer",
          lastMessage: "Thank you for the quick delivery!",
          lastMessageTime: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          unreadCount: 0,
          isSellerConversation: true,
          orderId: 101,
          productName: "Gari (Premium, 2kg)"
        }
      ] : [
        {
          id: 1,
          participantId: 1,
          participantName: "Ama's Fashion Hub",
          participantAvatar: null,
          participantRole: "seller",
          lastMessage: "Yes, we have it in stock. You can pick up anytime.",
          lastMessageTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          unreadCount: 1,
          isSellerConversation: false,
          productName: "Kente Scarf"
        },
        {
          id: 3,
          participantId: 2,
          participantName: "FreshMart Foods",
          participantAvatar: null,
          participantRole: "seller", 
          lastMessage: "We deliver within Accra for free orders above GH₵50",
          lastMessageTime: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
          unreadCount: 0,
          isSellerConversation: false,
          productName: "Tomatoes (Fresh, 3kg)"
        }
      ];

      res.json(demoConversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations", error });
    }
  });

  // Get specific conversation details
  app.get("/api/conversations/:id", requireAuth, async (req: any, res: any) => {
    try {
      const conversationId = parseInt(req.params.id);
      
      // Demo conversation details
      const conversation = {
        id: conversationId,
        participantId: req.userRole === 'seller' ? 3 : 1,
        participantName: req.userRole === 'seller' ? "Akosua Mensah" : "Ama's Fashion Hub",
        participantAvatar: null,
        participantRole: req.userRole === 'seller' ? "buyer" : "seller",
        orderId: conversationId === 2 ? 101 : null,
        productName: req.userRole === 'seller' ? "Rice (Local, 5kg)" : "Kente Scarf",
        isFirstConversation: false
      };

      res.json(conversation);
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ message: "Failed to fetch conversation", error });
    }
  });

  // Get messages for a conversation
  app.get("/api/conversations/:id/messages", requireAuth, async (req: any, res: any) => {
    try {
      const conversationId = parseInt(req.params.id);
      
      // Demo messages
      const messages = conversationId === 1 ? [
        {
          id: 1,
          content: "Hi! Is the rice still available?",
          senderId: req.userRole === 'seller' ? 3 : req.userId,
          senderName: req.userRole === 'seller' ? "Akosua Mensah" : "You",
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          type: "text"
        },
        {
          id: 2,
          content: "Yes, we have fresh stock! Price is GH₵25 per kg.",
          senderId: req.userRole === 'seller' ? req.userId : 1,
          senderName: req.userRole === 'seller' ? "You" : "Ama's Fashion Hub", 
          timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
          type: "text"
        },
        {
          id: 3,
          content: "Perfect! Can I get 5kg? When can I pick it up?",
          senderId: req.userRole === 'seller' ? 3 : req.userId,
          senderName: req.userRole === 'seller' ? "Akosua Mensah" : "You",
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          type: "text"
        }
      ] : [];

      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages", error });
    }
  });

  // Send a message
  app.post("/api/conversations/:id/messages", requireAuth, async (req: any, res: any) => {
    try {
      const conversationId = parseInt(req.params.id);
      const { content } = req.body;
      
      console.log(`💬 Message sent in conversation ${conversationId}:`, content);
      
      // Check if this is user's first message (for achievement)
      const isFirstMessage = Math.random() < 0.3; // Demo: 30% chance for first message celebration
      
      const message = {
        id: Date.now(),
        content,
        senderId: req.userId,
        senderName: "You",
        timestamp: new Date().toISOString(),
        type: "text"
      };

      res.json({ 
        message,
        isFirstMessage,
        success: true 
      });
    } catch (error) {
      console.error("Error sending message:", error);
      res.status(500).json({ message: "Failed to send message", error });
    }
  });

  // Mark conversation as read
  app.post("/api/conversations/:id/mark-read", requireAuth, async (req: any, res: any) => {
    try {
      const conversationId = parseInt(req.params.id);
      console.log(`👁️ Conversation ${conversationId} marked as read by user ${req.userId}`);
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking conversation as read:", error);
      res.status(500).json({ message: "Failed to mark as read", error });
    }
  });

  // Create new conversation (deep linking from stands/orders)
  app.post("/api/conversations", requireAuth, async (req: any, res: any) => {
    try {
      const { participantId, productId, orderId, initialMessage } = req.body;
      
      // Create conversation and return ID
      const conversationId = Date.now(); // Demo ID
      console.log(`💬 New conversation created: ${conversationId} between ${req.userId} and ${participantId}`);
      
      if (initialMessage) {
        console.log(`📝 Initial message: ${initialMessage}`);
      }
      
      res.json({ 
        conversationId,
        success: true 
      });
    } catch (error) {
      console.error("Error creating conversation:", error);
      res.status(500).json({ message: "Failed to create conversation", error });
    }
  });
}