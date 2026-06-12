import type { Express, Request, Response } from "express";
import { rbacMiddleware } from "../auth/rbacMiddleware";
import { storage } from "../storage";
// import { auditService } from "../services/auditService";
import { 
  insertSupportTicketSchema, 
  insertSupportMessageSchema, 
  insertHelpContentSchema,
  insertDisputeSchema,
  insertKnowledgeBaseArticleSchema
} from "@shared/schema";
import { z } from "zod";

// =============================================
// COMPREHENSIVE SUPPORT MANAGEMENT ADMIN API
// Full-stack support system for Ghana marketplace
// =============================================

// Async handler utility
function asyncHandler(fn: (req: Request, res: Response) => Promise<any>) {
  return (req: Request, res: Response, next: any) => {
    Promise.resolve(fn(req, res)).catch(next);
  };
}

export function registerSupportAdminRoutes(app: Express) {
  
  // =============================================
  // 1. SUPPORT METRICS & DASHBOARD
  // =============================================
  
  // Get real-time support metrics for admin dashboard
  app.get("/api/admin/support/metrics", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    try {
      const metrics = await storage.getRealTimeSupportMetrics();
      res.json(metrics);
    } catch (error) {
      console.error('Error fetching support metrics:', error);
      res.status(500).json({ error: 'Failed to fetch support metrics' });
    }
  }));

  // Get support performance overview
  app.get("/api/admin/support/overview", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const { period = '30d' } = req.query;
    try {
      const overview = await storage.getSupportOverview(period as string);
      res.json(overview);
    } catch (error) {
      console.error('Error fetching support overview:', error);
      res.status(500).json({ error: 'Failed to fetch support overview' });
    }
  }));

  // =============================================
  // 2. SUPPORT TICKETS MANAGEMENT (Full CRUD)
  // =============================================
  
  // Get all support tickets with advanced filtering
  app.get("/api/admin/support/tickets", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const { 
      status, priority, category, assignedTo, language, page = 1, limit = 50,
      search, dateFrom, dateTo, escalated, overdue, unassigned 
    } = req.query;
    
    const filters = {
      status, priority, category, assignedTo, language,
      search, dateFrom, dateTo, 
      escalated: escalated === 'true',
      overdue: overdue === 'true', 
      unassigned: unassigned === 'true'
    };
    
    try {
      const result = await storage.getSupportTicketsWithFilters(filters, parseInt(page as string), parseInt(limit as string));
      res.json(result);
    } catch (error) {
      console.error('Error fetching support tickets:', error);
      res.status(500).json({ error: 'Failed to fetch support tickets' });
    }
  }));

  // Get support ticket by ID with full details
  app.get("/api/admin/support/tickets/:id", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const ticketId = parseInt(req.params.id);
    try {
      const ticket = await storage.getSupportTicketById(ticketId);
      
      if (!ticket) {
        return res.status(404).json({ message: "Support ticket not found" });
      }
      
      res.json(ticket);
    } catch (error) {
      console.error('Error fetching support ticket:', error);
      res.status(500).json({ error: 'Failed to fetch support ticket' });
    }
  }));

  // Create new support ticket
  app.post("/api/admin/support/tickets", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    try {
      const validatedData = insertSupportTicketSchema.parse({
        ...req.body,
        createdBy: req.userId,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      const ticket = await storage.createSupportTicket(validatedData);
      
      // Log ticket creation for audit
      console.log('📝 Support Ticket Created:', { userId: req.userId, ticketId: ticket.id, category: validatedData.category });
      
      res.status(201).json(ticket);
    } catch (error) {
      console.error('Error creating support ticket:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Validation failed', details: error.errors });
      }
      res.status(500).json({ error: 'Failed to create support ticket' });
    }
  }));

  // Update support ticket
  app.patch("/api/admin/support/tickets/:id", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const ticketId = parseInt(req.params.id);
    try {
      const updateData = {
        ...req.body,
        updatedBy: req.userId,
        updatedAt: new Date()
      };
      
      const ticket = await storage.updateSupportTicket(ticketId, updateData);
      
      if (!ticket) {
        return res.status(404).json({ message: "Support ticket not found" });
      }

      // Track status change for audit
      if (req.body.status) {
        console.log('📝 Support Ticket Status Changed:', { userId: req.userId, ticketId, newStatus: req.body.status });
      }
      
      res.json(ticket);
    } catch (error) {
      console.error('Error updating support ticket:', error);
      res.status(500).json({ error: 'Failed to update support ticket' });
    }
  }));

  // Update ticket status specifically
  app.post("/api/admin/support/tickets/:id/status", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const ticketId = parseInt(req.params.id);
    const { status, resolutionNotes } = req.body;
    
    try {
      const updateData = {
        status,
        resolutionNotes,
        updatedBy: req.userId,
        updatedAt: new Date(),
        ...(status === 'resolved' && { resolvedAt: new Date() })
      };
      
      const ticket = await storage.updateSupportTicket(ticketId, updateData);
      
      if (!ticket) {
        return res.status(404).json({ message: "Support ticket not found" });
      }

      // Track status change for audit
      console.log('📝 Support Ticket Status Updated:', { userId: req.userId, ticketId, newStatus: status });
      
      res.json(ticket);
    } catch (error) {
      console.error('Error updating ticket status:', error);
      res.status(500).json({ error: 'Failed to update ticket status' });
    }
  }));

  // Assign support ticket to agent
  app.post("/api/admin/support/tickets/:id/assign", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const ticketId = parseInt(req.params.id);
    const { assignedAgentId, assignedTeamId, escalationReason } = req.body;
    
    try {
      const updateData = {
        assignedAgentId,
        assignedTeamId,
        status: 'in_progress',
        assignedAt: new Date(),
        escalationReason
      };
      
      const ticket = await storage.updateSupportTicket(ticketId, updateData);
      
      if (!ticket) {
        return res.status(404).json({ message: "Support ticket not found" });
      }

      // Log assignment for audit
      console.log('📝 Support Ticket Assigned:', { userId: req.userId, ticketId, assignedTo: assignedAgentId });
      
      res.json(ticket);
    } catch (error) {
      console.error('Error assigning support ticket:', error);
      res.status(500).json({ error: 'Failed to assign support ticket' });
    }
  }));

  // Escalate support ticket
  app.post("/api/admin/support/tickets/:id/escalate", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const ticketId = parseInt(req.params.id);
    const { escalationReason, escalatedToAgentId, escalatedToTeamId } = req.body;
    
    try {
      const escalationData = {
        status: 'escalated',
        escalationReason,
        escalatedAt: new Date(),
        escalatedBy: req.userId,
        assignedAgentId: escalatedToAgentId,
        assignedTeamId: escalatedToTeamId,
        priority: 'high' // Escalated tickets get high priority
      };
      
      const ticket = await storage.updateSupportTicket(ticketId, escalationData);
      
      if (!ticket) {
        return res.status(404).json({ message: "Support ticket not found" });
      }

      // Log escalation for audit
      console.log('📝 Support Ticket Escalated:', { userId: req.userId, ticketId, reason: escalationReason, escalatedTo: escalatedToAgentId });
      
      res.json(ticket);
    } catch (error) {
      console.error('Error escalating support ticket:', error);
      res.status(500).json({ error: 'Failed to escalate support ticket' });
    }
  }));

  // Delete support ticket
  app.delete("/api/admin/support/tickets/:id", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const ticketId = parseInt(req.params.id);
    try {
      const deleted = await storage.deleteSupportTicket(ticketId);
      
      if (!deleted) {
        return res.status(404).json({ message: "Support ticket not found" });
      }

      // Log deletion for audit
      console.log('📝 Support Ticket Deleted:', { userId: req.userId, ticketId });
      
      res.json({ message: "Support ticket deleted successfully" });
    } catch (error) {
      console.error('Error deleting support ticket:', error);
      res.status(500).json({ error: 'Failed to delete support ticket' });
    }
  }));

  // Get ticket messages/conversation
  app.get("/api/admin/support/tickets/:id/messages", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const ticketId = parseInt(req.params.id);
    try {
      const messages = await storage.getSupportTicketMessages(ticketId);
      res.json(messages);
    } catch (error) {
      console.error('Error fetching ticket messages:', error);
      res.status(500).json({ error: 'Failed to fetch ticket messages' });
    }
  }));

  // Add message to ticket
  app.post("/api/admin/support/tickets/:id/messages", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const ticketId = parseInt(req.params.id);
    try {
      const validatedData = insertSupportMessageSchema.parse({
        ticketId,
        agentId: req.userId,
        content: req.body.content,
        isInternal: req.body.isInternal || false,
        createdAt: new Date()
      });
      
      const message = await storage.createSupportTicketMessage(validatedData);
      
      // Update ticket's first response time if this is the first agent response
      if (!req.body.isInternal) {
        await storage.updateTicketFirstResponse(ticketId);
      }
      
      res.status(201).json(message);
    } catch (error) {
      console.error('Error creating ticket message:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Validation failed', details: error.errors });
      }
      res.status(500).json({ error: 'Failed to create ticket message' });
    }
  }));

  // =============================================
  // 3. SUPPORT AGENTS MANAGEMENT (Full CRUD)
  // =============================================
  
  // Get all support agents with performance metrics
  app.get("/api/admin/support/agents", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const { status, skillLevel, teamId, includeMetrics = true } = req.query;
    
    const filters = { status, skillLevel, teamId };
    try {
      const agents = await storage.getSupportAgentsWithFilters(filters);
      
      if (includeMetrics === 'true') {
        // Enhance with performance metrics
        for (const agent of agents) {
          agent.metrics = await storage.getAgentPerformanceMetrics(agent.id);
        }
      }
      
      res.json(agents);
    } catch (error) {
      console.error('Error fetching support agents:', error);
      res.status(500).json({ error: 'Failed to fetch support agents' });
    }
  }));

  // Get agent by ID
  app.get("/api/admin/support/agents/:id", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const agentId = parseInt(req.params.id);
    try {
      const agent = await storage.getSupportAgentById(agentId);
      
      if (!agent) {
        return res.status(404).json({ message: "Support agent not found" });
      }
      
      res.json(agent);
    } catch (error) {
      console.error('Error fetching support agent:', error);
      res.status(500).json({ error: 'Failed to fetch support agent' });
    }
  }));

  // Get agent performance analytics
  app.get("/api/admin/support/agents/:id/performance", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const agentId = parseInt(req.params.id);
    const { period = '30d' } = req.query;
    
    try {
      const performance = await storage.getAgentDetailedPerformance(agentId, period as string);
      
      if (!performance) {
        return res.status(404).json({ message: "Agent not found" });
      }
      
      res.json(performance);
    } catch (error) {
      console.error('Error fetching agent performance:', error);
      res.status(500).json({ error: 'Failed to fetch agent performance' });
    }
  }));

  // Create new support agent
  app.post("/api/admin/support/agents", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    try {
      const agentData = {
        ...req.body,
        createdBy: req.userId,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const agent = await storage.createSupportAgent(agentData);
      
      // Log agent creation for audit
      console.log('📝 Support Agent Created:', { userId: req.userId, agentId: agent.id, name: agentData.name });
      
      res.status(201).json(agent);
    } catch (error) {
      console.error('Error creating support agent:', error);
      res.status(500).json({ error: 'Failed to create support agent' });
    }
  }));

  // Update agent status and availability
  app.patch("/api/admin/support/agents/:id", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const agentId = parseInt(req.params.id);
    try {
      const updateData = {
        ...req.body,
        updatedAt: new Date()
      };
      
      const agent = await storage.updateSupportAgent(agentId, updateData);
      
      if (!agent) {
        return res.status(404).json({ message: "Support agent not found" });
      }
      
      res.json(agent);
    } catch (error) {
      console.error('Error updating support agent:', error);
      res.status(500).json({ error: 'Failed to update support agent' });
    }
  }));

  // Delete support agent
  app.delete("/api/admin/support/agents/:id", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const agentId = parseInt(req.params.id);
    try {
      const deleted = await storage.deleteSupportAgent(agentId);
      
      if (!deleted) {
        return res.status(404).json({ message: "Support agent not found" });
      }

      // Log deletion for audit
      console.log('📝 Support Agent Deleted:', { userId: req.userId, agentId });
      
      res.json({ message: "Support agent deleted successfully" });
    } catch (error) {
      console.error('Error deleting support agent:', error);
      res.status(500).json({ error: 'Failed to delete support agent' });
    }
  }));

  // =============================================
  // 4. SUPPORT ANALYTICS & REPORTING
  // =============================================
  
  // Get support overview analytics
  app.get("/api/admin/support/analytics/overview", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const { period = '30d', teamId, agentId } = req.query;
    
    try {
      const overview = await storage.getSupportAnalyticsOverview(period as string, teamId as string, agentId as string);
      res.json(overview);
    } catch (error) {
      console.error('Error fetching support analytics overview:', error);
      res.status(500).json({ error: 'Failed to fetch support analytics overview' });
    }
  }));

  // Get support performance trends
  app.get("/api/admin/support/analytics/trends", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const { metric, period = '30d', granularity = 'daily' } = req.query;
    
    try {
      const trends = await storage.getSupportPerformanceTrends(metric as string, period as string, granularity as string);
      res.json(trends);
    } catch (error) {
      console.error('Error fetching support performance trends:', error);
      res.status(500).json({ error: 'Failed to fetch support performance trends' });
    }
  }));

  // Get customer satisfaction analytics
  app.get("/api/admin/support/analytics/satisfaction", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const { period = '30d', breakdown = 'category' } = req.query;
    
    try {
      const satisfaction = await storage.getCustomerSatisfactionAnalytics(period as string, breakdown as string);
      res.json(satisfaction);
    } catch (error) {
      console.error('Error fetching customer satisfaction analytics:', error);
      res.status(500).json({ error: 'Failed to fetch customer satisfaction analytics' });
    }
  }));

  // Get resolution rate analytics
  app.get("/api/admin/support/analytics/resolution-rates", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const { period = '30d', breakdown = 'category' } = req.query;
    
    try {
      const resolutionRates = await storage.getSupportResolutionRates(period as string, breakdown as string);
      res.json(resolutionRates);
    } catch (error) {
      console.error('Error fetching resolution rates:', error);
      res.status(500).json({ error: 'Failed to fetch resolution rates' });
    }
  }));

  // Get agent performance analytics
  app.get("/api/admin/support/analytics/agent-performance", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const { period = '30d', metric = 'all' } = req.query;
    
    try {
      const agentPerformance = await storage.getAgentPerformanceAnalytics(period as string, metric as string);
      res.json(agentPerformance);
    } catch (error) {
      console.error('Error fetching agent performance analytics:', error);
      res.status(500).json({ error: 'Failed to fetch agent performance analytics' });
    }
  }));

  // =============================================
  // 5. DISPUTES MANAGEMENT (Full CRUD)
  // =============================================
  
  // Get all support disputes with filtering
  app.get("/api/admin/support/disputes", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const { status, category, assignedTo, financialImpact, page = 1, limit = 50 } = req.query;
    
    const filters = { status, category, assignedTo, financialImpact };
    try {
      const result = await storage.getSupportDisputesWithFilters(filters, parseInt(page as string), parseInt(limit as string));
      res.json(result);
    } catch (error) {
      console.error('Error fetching support disputes:', error);
      res.status(500).json({ error: 'Failed to fetch support disputes' });
    }
  }));

  // Get dispute by ID with full details
  app.get("/api/admin/support/disputes/:id", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const disputeId = parseInt(req.params.id);
    try {
      const dispute = await storage.getSupportDisputeById(disputeId);
      
      if (!dispute) {
        return res.status(404).json({ message: "Support dispute not found" });
      }
      
      res.json(dispute);
    } catch (error) {
      console.error('Error fetching support dispute:', error);
      res.status(500).json({ error: 'Failed to fetch support dispute' });
    }
  }));

  // Create new dispute
  app.post("/api/admin/support/disputes", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    try {
      const validatedData = insertDisputeSchema.parse({
        ...req.body,
        createdBy: req.userId,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      const dispute = await storage.createSupportDispute(validatedData);
      
      // Log dispute creation for audit
      console.log('📝 Support Dispute Created:', { userId: req.userId, disputeId: dispute.id, category: validatedData.category });
      
      res.status(201).json(dispute);
    } catch (error) {
      console.error('Error creating support dispute:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Validation failed', details: error.errors });
      }
      res.status(500).json({ error: 'Failed to create support dispute' });
    }
  }));

  // Update dispute status and resolution
  app.patch("/api/admin/support/disputes/:id", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const disputeId = parseInt(req.params.id);
    try {
      const updateData = {
        ...req.body,
        updatedBy: req.userId,
        updatedAt: new Date()
      };
      
      const dispute = await storage.updateSupportDispute(disputeId, updateData);
      
      if (!dispute) {
        return res.status(404).json({ message: "Support dispute not found" });
      }

      // Log dispute resolution for audit
      if (req.body.resolutionType) {
        console.log('📝 Support Dispute Resolved:', { userId: req.userId, disputeId, resolutionType: req.body.resolutionType });
      }
      
      res.json(dispute);
    } catch (error) {
      console.error('Error updating support dispute:', error);
      res.status(500).json({ error: 'Failed to update support dispute' });
    }
  }));

  // Delete dispute
  app.delete("/api/admin/support/disputes/:id", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const disputeId = parseInt(req.params.id);
    try {
      const deleted = await storage.deleteSupportDispute(disputeId);
      
      if (!deleted) {
        return res.status(404).json({ message: "Support dispute not found" });
      }

      // Log deletion for audit
      console.log('📝 Support Dispute Deleted:', { userId: req.userId, disputeId });
      
      res.json({ message: "Support dispute deleted successfully" });
    } catch (error) {
      console.error('Error deleting support dispute:', error);
      res.status(500).json({ error: 'Failed to delete support dispute' });
    }
  }));

  // =============================================
  // 6. KNOWLEDGE BASE MANAGEMENT (Full CRUD)
  // =============================================
  
  // Get all knowledge base articles with filtering
  app.get("/api/admin/support/knowledge-base", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const { status, category, language, contentType, search, page = 1, limit = 50 } = req.query;
    
    const filters = { status, category, language, contentType, search };
    try {
      const result = await storage.getKnowledgeBaseArticlesWithFilters(filters, parseInt(page as string), parseInt(limit as string));
      res.json(result);
    } catch (error) {
      console.error('Error fetching knowledge base articles:', error);
      res.status(500).json({ error: 'Failed to fetch knowledge base articles' });
    }
  }));

  // Get knowledge base article by ID
  app.get("/api/admin/support/knowledge-base/:id", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const articleId = parseInt(req.params.id);
    try {
      const article = await storage.getKnowledgeBaseArticleById(articleId);
      
      if (!article) {
        return res.status(404).json({ message: "Knowledge base article not found" });
      }
      
      res.json(article);
    } catch (error) {
      console.error('Error fetching knowledge base article:', error);
      res.status(500).json({ error: 'Failed to fetch knowledge base article' });
    }
  }));

  // Create new knowledge base article
  app.post("/api/admin/support/knowledge-base", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    try {
      const articleData = {
        ...req.body,
        authorId: req.userId,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const article = await storage.createKnowledgeBaseArticle(articleData);
      
      // Log article creation for audit
      console.log('📝 Knowledge Base Article Created:', { userId: req.userId, articleId: article.id, title: articleData.title, category: articleData.category });
      
      res.status(201).json(article);
    } catch (error) {
      console.error('Error creating knowledge base article:', error);
      res.status(500).json({ error: 'Failed to create knowledge base article' });
    }
  }));

  // Update knowledge base article
  app.patch("/api/admin/support/knowledge-base/:id", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const articleId = parseInt(req.params.id);
    try {
      const updateData = {
        ...req.body,
        updatedBy: req.userId,
        updatedAt: new Date()
      };
      
      const article = await storage.updateKnowledgeBaseArticle(articleId, updateData);
      
      if (!article) {
        return res.status(404).json({ message: "Knowledge base article not found" });
      }
      
      res.json(article);
    } catch (error) {
      console.error('Error updating knowledge base article:', error);
      res.status(500).json({ error: 'Failed to update knowledge base article' });
    }
  }));

  // Delete knowledge base article
  app.delete("/api/admin/support/knowledge-base/:id", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const articleId = parseInt(req.params.id);
    try {
      const deleted = await storage.deleteKnowledgeBaseArticle(articleId);
      
      if (!deleted) {
        return res.status(404).json({ message: "Knowledge base article not found" });
      }

      // Log deletion for audit
      console.log('📝 Knowledge Base Article Deleted:', { userId: req.userId, articleId });
      
      res.json({ message: "Knowledge base article deleted successfully" });
    } catch (error) {
      console.error('Error deleting knowledge base article:', error);
      res.status(500).json({ error: 'Failed to delete knowledge base article' });
    }
  }));

  // =============================================
  // 7. CHAT SESSIONS MANAGEMENT
  // =============================================
  
  // Get active chat sessions
  app.get("/api/admin/support/chat-sessions", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const { status, agentId, page = 1, limit = 50 } = req.query;
    
    const filters = { status, agentId };
    try {
      const result = await storage.getSupportChatSessionsWithFilters(filters, parseInt(page as string), parseInt(limit as string));
      res.json(result);
    } catch (error) {
      console.error('Error fetching support chat sessions:', error);
      res.status(500).json({ error: 'Failed to fetch support chat sessions' });
    }
  }));

  // Get chat session by ID
  app.get("/api/admin/support/chat-sessions/:id", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const sessionId = parseInt(req.params.id);
    try {
      const session = await storage.getSupportChatSessionById(sessionId);
      
      if (!session) {
        return res.status(404).json({ message: "Chat session not found" });
      }
      
      res.json(session);
    } catch (error) {
      console.error('Error fetching chat session:', error);
      res.status(500).json({ error: 'Failed to fetch chat session' });
    }
  }));

  // Transfer chat session to another agent
  app.post("/api/admin/support/chat-sessions/:id/transfer", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const sessionId = parseInt(req.params.id);
    const { transferToAgentId, transferReason } = req.body;
    
    try {
      const transferData = {
        transferredFromAgentId: req.userId,
        agentId: transferToAgentId,
        transferredAt: new Date(),
        transferReason,
        status: 'active'
      };
      
      const session = await storage.transferChatSession(sessionId, transferData);
      
      if (!session) {
        return res.status(404).json({ message: "Chat session not found" });
      }

      // Log transfer for audit
      console.log('📝 Chat Session Transferred:', { userId: req.userId, sessionId, transferToAgent: transferToAgentId, reason: transferReason });
      
      res.json(session);
    } catch (error) {
      console.error('Error transferring chat session:', error);
      res.status(500).json({ error: 'Failed to transfer chat session' });
    }
  }));

  // End chat session
  app.post("/api/admin/support/chat-sessions/:id/end", rbacMiddleware(['ops', 'admin']), asyncHandler(async (req: Request, res: Response) => {
    const sessionId = parseInt(req.params.id);
    const { endReason, summary } = req.body;
    
    try {
      const updateData = {
        status: 'ended',
        endedAt: new Date(),
        endedBy: req.userId,
        endReason,
        summary
      };
      
      const session = await storage.updateChatSession(sessionId, updateData);
      
      if (!session) {
        return res.status(404).json({ message: "Chat session not found" });
      }

      // Log session end for audit
      console.log('📝 Chat Session Ended:', { userId: req.userId, sessionId, reason: endReason });
      
      res.json(session);
    } catch (error) {
      console.error('Error ending chat session:', error);
      res.status(500).json({ error: 'Failed to end chat session' });
    }
  }));

  console.log('✅ Support Management Admin Routes registered successfully');
}