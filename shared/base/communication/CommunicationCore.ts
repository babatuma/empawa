// Communication Core - Multi-channel messaging system for Empawa
export interface CommunicationConfig {
  // Channel Configuration
  enabledChannels: ('sms' | 'whatsapp' | 'voice' | 'ussd' | 'push' | 'email')[];
  primaryChannel: 'sms' | 'whatsapp' | 'voice' | 'email';
  fallbackChannels: ('sms' | 'whatsapp' | 'voice' | 'push' | 'email')[];
  
  // SMS Configuration
  smsProviders: ('mtn' | 'vodafone' | 'airteltigo' | 'telecel')[];
  smsRateLimits: {
    perMinute: number;
    perHour: number;
    perDay: number;
  };
  enableSmsDeliveryReports: boolean;
  
  // WhatsApp Configuration
  whatsappBusiness: boolean;
  whatsappTemplates: boolean;
  whatsappMediaSupport: boolean;
  whatsappGroupMessaging: boolean;
  
  // Voice Configuration
  enableVoiceCalls: boolean;
  enableVoiceRecording: boolean;
  enableVoiceTranscription: boolean;
  supportedVoiceLanguages: ('en' | 'tw' | 'ha' | 'ga')[];
  
  // USSD Configuration
  enableUssd: boolean;
  ussdShortCodes: string[];
  ussdMenuDepth: number;
  
  // Content Features
  enableRichMessaging: boolean;
  enableMediaSharing: boolean;
  enableLocationSharing: boolean;
  enableTranslation: boolean;
  
  // Ghana-specific Features
  enableLocalLanguages: boolean;
  enableCulturalAdaptation: boolean;
  enableDataBundleOptimization: boolean;
  
  // Business Features
  enableBroadcast: boolean;
  enableScheduledMessages: boolean;
  enableAutoResponders: boolean;
  enableChatbots: boolean;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  recipientId: string;
  content: {
    text?: string;
    media?: {
      type: 'image' | 'video' | 'audio' | 'document';
      url: string;
      caption?: string;
    }[];
    location?: {
      latitude: number;
      longitude: number;
      address?: string;
    };
    contact?: {
      name: string;
      phone: string;
    };
    product?: {
      id: string;
      name: string;
      price: number;
      image?: string;
    };
    order?: {
      id: string;
      status: string;
      trackingNumber?: string;
    };
  };
  channel: 'sms' | 'whatsapp' | 'voice' | 'ussd' | 'push' | 'inapp';
  messageType: 'text' | 'media' | 'product' | 'order' | 'location' | 'contact' | 'system';
  status: 'queued' | 'sent' | 'delivered' | 'read' | 'failed';
  language: string;
  timestamp: Date;
  readAt?: Date;
  deliveredAt?: Date;
  metadata: {
    cost?: number;
    provider?: string;
    deliveryReport?: any;
    originalLanguage?: string;
    translated?: boolean;
  };
}

export interface Conversation {
  id: string;
  participants: string[];
  type: 'direct' | 'group' | 'broadcast';
  title?: string;
  lastMessage?: Message;
  unreadCount: number;
  isActive: boolean;
  metadata: {
    businessContext?: 'order_inquiry' | 'support' | 'negotiation' | 'general';
    relatedOrderId?: string;
    relatedProductId?: string;
    priority?: 'low' | 'medium' | 'high' | 'urgent';
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface VoiceCall {
  id: string;
  callerId: string;
  recipientId: string;
  direction: 'inbound' | 'outbound';
  status: 'ringing' | 'answered' | 'busy' | 'failed' | 'completed';
  duration?: number; // seconds
  recordingUrl?: string;
  transcription?: {
    text: string;
    confidence: number;
    language: string;
  };
  purpose: 'price_report' | 'order_inquiry' | 'support' | 'general';
  startedAt: Date;
  endedAt?: Date;
  cost?: number;
}

export interface NotificationTemplate {
  id: string;
  name: string;
  type: 'order_status' | 'price_alert' | 'payment_reminder' | 'promotional' | 'system';
  channels: ('sms' | 'whatsapp' | 'push' | 'email')[];
  content: {
    sms?: string;
    whatsapp?: string;
    push?: {
      title: string;
      body: string;
    };
    email?: {
      subject: string;
      html: string;
    };
  };
  variables: string[]; // Template variables like {{customerName}}, {{orderTotal}}
  languages: string[];
  isActive: boolean;
}

export interface CommunicationState {
  conversations: Conversation[];
  messages: Map<string, Message[]>; // conversationId -> messages
  voiceCalls: VoiceCall[];
  templates: NotificationTemplate[];
  userPreferences: {
    preferredChannel: string;
    language: string;
    notificationSettings: Record<string, boolean>;
  };
  deliveryStats: {
    sent: number;
    delivered: number;
    failed: number;
    totalCost: number;
  };
}

export class CommunicationCore {
  private config: CommunicationConfig;
  private state: CommunicationState = {
    conversations: [],
    messages: new Map(),
    voiceCalls: [],
    templates: [],
    userPreferences: {
      preferredChannel: 'sms',
      language: 'en',
      notificationSettings: {}
    },
    deliveryStats: {
      sent: 0,
      delivered: 0,
      failed: 0,
      totalCost: 0
    }
  };

  constructor(config: CommunicationConfig) {
    this.config = config;
  }

  // Message Sending
  async sendMessage(messageData: {
    recipientId: string;
    content: Message['content'];
    channel?: string;
    conversationId?: string;
    priority?: 'low' | 'medium' | 'high' | 'urgent';
  }): Promise<{ success: boolean; messageId?: string; errors: string[] }> {
    const errors: string[] = [];
    
    // Validate channel
    const channel = messageData.channel || this.config.primaryChannel;
    if (!this.config.enabledChannels.includes(channel as any)) {
      errors.push(`Channel ${channel} not enabled`);
    }

    // Rate limiting check
    if (channel === 'sms' && !this.checkSmsRateLimit(messageData.recipientId)) {
      errors.push('SMS rate limit exceeded');
    }

    if (errors.length > 0) {
      return { success: false, errors };
    }

    // Create message
    const message: Message = {
      id: this.generateMessageId(),
      conversationId: messageData.conversationId || this.getOrCreateConversation(messageData.recipientId),
      senderId: 'current_user', // In real implementation, get from auth
      recipientId: messageData.recipientId,
      content: messageData.content,
      channel: channel as any,
      messageType: this.determineMessageType(messageData.content),
      status: 'queued',
      language: this.state.userPreferences.language,
      timestamp: new Date(),
      metadata: {}
    };

    // Add to conversation
    const conversationMessages = this.state.messages.get(message.conversationId) || [];
    conversationMessages.push(message);
    this.state.messages.set(message.conversationId, conversationMessages);

    // Update conversation
    this.updateConversationLastMessage(message.conversationId, message);

    // Send through appropriate channel
    try {
      await this.sendThroughChannel(message);
      message.status = 'sent';
      this.state.deliveryStats.sent++;
    } catch (error) {
      message.status = 'failed';
      this.state.deliveryStats.failed++;
      errors.push('Failed to send message');
    }

    return { 
      success: message.status === 'sent', 
      messageId: message.id, 
      errors 
    };
  }

  // Multi-channel Broadcasting
  async sendBroadcast(broadcastData: {
    recipients: string[];
    content: Message['content'];
    channels: string[];
    scheduleAt?: Date;
    templateId?: string;
  }): Promise<{ success: boolean; results: Array<{recipientId: string; success: boolean; errors: string[]}> }> {
    if (!this.config.enableBroadcast) {
      return { 
        success: false, 
        results: [{ recipientId: 'all', success: false, errors: ['Broadcasting not enabled'] }] 
      };
    }

    const results: Array<{recipientId: string; success: boolean; errors: string[]}> = [];

    for (const recipientId of broadcastData.recipients) {
      for (const channel of broadcastData.channels) {
        const result = await this.sendMessage({
          recipientId,
          content: broadcastData.content,
          channel,
          priority: 'medium'
        });
        
        results.push({
          recipientId,
          success: result.success,
          errors: result.errors
        });
      }
    }

    const successCount = results.filter(r => r.success).length;
    return {
      success: successCount > 0,
      results
    };
  }

  // Voice Calls
  async initiateVoiceCall(callData: {
    recipientId: string;
    purpose: VoiceCall['purpose'];
    enableRecording?: boolean;
    enableTranscription?: boolean;
  }): Promise<{ success: boolean; callId?: string; errors: string[] }> {
    const errors: string[] = [];

    if (!this.config.enableVoiceCalls) {
      errors.push('Voice calls not enabled');
      return { success: false, errors };
    }

    const call: VoiceCall = {
      id: this.generateCallId(),
      callerId: 'current_user',
      recipientId: callData.recipientId,
      direction: 'outbound',
      status: 'ringing',
      purpose: callData.purpose,
      startedAt: new Date()
    };

    this.state.voiceCalls.push(call);

    // Simulate call initiation
    try {
      await this.initiateCall(call);
      return { success: true, callId: call.id, errors: [] };
    } catch (error) {
      call.status = 'failed';
      errors.push('Failed to initiate call');
      return { success: false, errors };
    }
  }

  // WhatsApp Business Features
  async sendWhatsAppTemplate(templateData: {
    recipientId: string;
    templateName: string;
    parameters: Record<string, string>;
    language?: string;
  }): Promise<{ success: boolean; messageId?: string; errors: string[] }> {
    const errors: string[] = [];

    if (!this.config.whatsappBusiness || !this.config.whatsappTemplates) {
      errors.push('WhatsApp templates not enabled');
      return { success: false, errors };
    }

    const template = this.state.templates.find(t => t.name === templateData.templateName);
    if (!template) {
      errors.push('Template not found');
      return { success: false, errors };
    }

    // Process template with parameters
    const processedContent = this.processTemplate(template, templateData.parameters);
    
    return await this.sendMessage({
      recipientId: templateData.recipientId,
      content: { text: processedContent },
      channel: 'whatsapp'
    });
  }

  // USSD Menu System
  async processUssdRequest(ussdData: {
    sessionId: string;
    phoneNumber: string;
    input: string;
    serviceCode: string;
  }): Promise<{ response: string; continueSession: boolean }> {
    if (!this.config.enableUssd) {
      return {
        response: 'Service not available',
        continueSession: false
      };
    }

    // Process USSD menu logic
    return this.handleUssdMenu(ussdData);
  }

  // Smart Message Features
  async translateMessage(messageId: string, targetLanguage: string): Promise<{ success: boolean; translatedText?: string; errors: string[] }> {
    const errors: string[] = [];

    if (!this.config.enableTranslation) {
      errors.push('Translation not enabled');
      return { success: false, errors };
    }

    const message = this.findMessage(messageId);
    if (!message || !message.content.text) {
      errors.push('Message not found or has no text content');
      return { success: false, errors };
    }

    try {
      const translatedText = await this.performTranslation(message.content.text, targetLanguage);
      return { success: true, translatedText, errors: [] };
    } catch (error) {
      errors.push('Translation failed');
      return { success: false, errors };
    }
  }

  // Message Status Tracking
  updateMessageStatus(messageId: string, status: Message['status'], deliveryData?: any): boolean {
    const message = this.findMessage(messageId);
    if (!message) return false;

    message.status = status;
    
    if (status === 'delivered') {
      message.deliveredAt = new Date();
      this.state.deliveryStats.delivered++;
    } else if (status === 'read') {
      message.readAt = new Date();
    } else if (status === 'failed') {
      this.state.deliveryStats.failed++;
    }

    if (deliveryData) {
      message.metadata.deliveryReport = deliveryData;
    }

    return true;
  }

  // Conversation Management
  createConversation(participants: string[], type: Conversation['type'] = 'direct'): string {
    const conversation: Conversation = {
      id: this.generateConversationId(),
      participants,
      type,
      unreadCount: 0,
      isActive: true,
      metadata: {},
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.state.conversations.push(conversation);
    this.state.messages.set(conversation.id, []);
    
    return conversation.id;
  }

  getConversation(conversationId: string): Conversation | undefined {
    return this.state.conversations.find(c => c.id === conversationId);
  }

  getConversationMessages(conversationId: string, limit?: number, offset?: number): Message[] {
    const messages = this.state.messages.get(conversationId) || [];
    
    if (offset || limit) {
      const start = offset || 0;
      const end = limit ? start + limit : undefined;
      return messages.slice(start, end);
    }
    
    return messages;
  }

  // Template Management
  createTemplate(template: Omit<NotificationTemplate, 'id'>): string {
    const newTemplate: NotificationTemplate = {
      ...template,
      id: this.generateTemplateId()
    };

    this.state.templates.push(newTemplate);
    return newTemplate.id;
  }

  // Analytics & Reports
  getDeliveryStats(period?: { start: Date; end: Date }): typeof this.state.deliveryStats {
    // In real implementation, filter by period
    return { ...this.state.deliveryStats };
  }

  getChannelUsageStats(): Record<string, number> {
    const stats: Record<string, number> = {};
    
    for (const messages of Array.from(this.state.messages.values())) {
      for (const message of messages) {
        stats[message.channel] = (stats[message.channel] || 0) + 1;
      }
    }
    
    return stats;
  }

  // Private helper methods
  private checkSmsRateLimit(recipientId: string): boolean {
    // In real implementation, check against actual rate limits
    return true;
  }

  private determineMessageType(content: Message['content']): Message['messageType'] {
    if (content.product) return 'product';
    if (content.order) return 'order';
    if (content.location) return 'location';
    if (content.contact) return 'contact';
    if (content.media && content.media.length > 0) return 'media';
    return 'text';
  }

  private getOrCreateConversation(recipientId: string): string {
    const existing = this.state.conversations.find(c => 
      c.type === 'direct' && c.participants.includes(recipientId)
    );
    
    if (existing) return existing.id;
    
    return this.createConversation([recipientId, 'current_user']);
  }

  private updateConversationLastMessage(conversationId: string, message: Message): void {
    const conversation = this.state.conversations.find(c => c.id === conversationId);
    if (conversation) {
      conversation.lastMessage = message;
      conversation.updatedAt = new Date();
      conversation.unreadCount += 1;
    }
  }

  private async sendThroughChannel(message: Message): Promise<void> {
    switch (message.channel) {
      case 'sms':
        await this.sendSms(message);
        break;
      case 'whatsapp':
        await this.sendWhatsApp(message);
        break;
      case 'voice':
        await this.sendVoiceMessage(message);
        break;
      case 'push':
        await this.sendPushNotification(message);
        break;
      default:
        throw new Error(`Unsupported channel: ${message.channel}`);
    }
  }

  private async sendSms(message: Message): Promise<void> {
    // In real implementation, integrate with SMS providers
    message.metadata.provider = this.config.smsProviders[0];
    message.metadata.cost = 0.05; // 5 pesewas
  }

  private async sendWhatsApp(message: Message): Promise<void> {
    // In real implementation, integrate with WhatsApp Business API
    message.metadata.provider = 'whatsapp_business';
    message.metadata.cost = 0.02; // 2 pesewas
  }

  private async sendVoiceMessage(message: Message): Promise<void> {
    // In real implementation, integrate with voice service
    message.metadata.provider = 'voice_service';
    message.metadata.cost = 0.10; // 10 pesewas per minute
  }

  private async sendPushNotification(message: Message): Promise<void> {
    // In real implementation, integrate with push notification service
    message.metadata.provider = 'firebase';
    message.metadata.cost = 0; // Free
  }

  private async initiateCall(call: VoiceCall): Promise<void> {
    // In real implementation, integrate with voice calling service
  }

  private processTemplate(template: NotificationTemplate, parameters: Record<string, string>): string {
    let content = template.content.whatsapp || template.content.sms || '';
    
    for (const [key, value] of Object.entries(parameters)) {
      content = content.replace(new RegExp(`{{${key}}}`, 'g'), value);
    }
    
    return content;
  }

  private async handleUssdMenu(ussdData: {
    sessionId: string;
    phoneNumber: string;
    input: string;
    serviceCode: string;
  }): Promise<{ response: string; continueSession: boolean }> {
    // Simple USSD menu implementation
    const input = ussdData.input;
    
    if (input === '') {
      return {
        response: 'CON Welcome to Empawa\n1. Check Prices\n2. Find Sellers\n3. My Account',
        continueSession: true
      };
    } else if (input === '1') {
      return {
        response: 'CON Price Check\n1. Rice\n2. Tomatoes\n3. Yam\n0. Back',
        continueSession: true
      };
    } else if (input === '1*1') {
      return {
        response: 'END Current rice price: GH₵ 8.50 per kg\nLocation: Kejetia Market',
        continueSession: false
      };
    }
    
    return {
      response: 'END Invalid option',
      continueSession: false
    };
  }

  private findMessage(messageId: string): Message | undefined {
    for (const messages of Array.from(this.state.messages.values())) {
      const message = messages.find(m => m.id === messageId);
      if (message) return message;
    }
    return undefined;
  }

  private async performTranslation(text: string, targetLanguage: string): Promise<string> {
    // In real implementation, integrate with translation service
    return text; // Placeholder
  }

  // ID generators
  private generateMessageId(): string {
    return 'msg_' + Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  private generateConversationId(): string {
    return 'conv_' + Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  private generateCallId(): string {
    return 'call_' + Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  private generateTemplateId(): string {
    return 'tpl_' + Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  // Getters
  getConversations(): Conversation[] {
    return [...this.state.conversations];
  }

  getVoiceCalls(): VoiceCall[] {
    return [...this.state.voiceCalls];
  }

  getTemplates(): NotificationTemplate[] {
    return [...this.state.templates];
  }

  getState(): CommunicationState {
    return {
      ...this.state,
      messages: new Map(this.state.messages)
    };
  }
}

// Preset configurations for different Empawa communication needs
export const CommunicationConfigs = {
  buyer: {
    enabledChannels: ['sms', 'whatsapp', 'push'],
    primaryChannel: 'whatsapp' as const,
    fallbackChannels: ['sms', 'push'],
    smsProviders: ['mtn', 'vodafone'],
    smsRateLimits: {
      perMinute: 5,
      perHour: 50,
      perDay: 200
    },
    enableSmsDeliveryReports: true,
    whatsappBusiness: true,
    whatsappTemplates: false,
    whatsappMediaSupport: true,
    whatsappGroupMessaging: false,
    enableVoiceCalls: true,
    enableVoiceRecording: false,
    enableVoiceTranscription: false,
    supportedVoiceLanguages: ['en', 'tw'],
    enableUssd: true,
    ussdShortCodes: ['*123#'],
    ussdMenuDepth: 3,
    enableRichMessaging: true,
    enableMediaSharing: true,
    enableLocationSharing: true,
    enableTranslation: true,
    enableLocalLanguages: true,
    enableCulturalAdaptation: true,
    enableDataBundleOptimization: true,
    enableBroadcast: false,
    enableScheduledMessages: false,
    enableAutoResponders: false,
    enableChatbots: false
  },

  seller: {
    enabledChannels: ['sms', 'whatsapp', 'voice', 'push'],
    primaryChannel: 'sms' as const,
    fallbackChannels: ['whatsapp', 'voice'],
    smsProviders: ['mtn', 'vodafone', 'airteltigo'],
    smsRateLimits: {
      perMinute: 10,
      perHour: 100,
      perDay: 500
    },
    enableSmsDeliveryReports: true,
    whatsappBusiness: true,
    whatsappTemplates: true,
    whatsappMediaSupport: true,
    whatsappGroupMessaging: true,
    enableVoiceCalls: true,
    enableVoiceRecording: true,
    enableVoiceTranscription: true,
    supportedVoiceLanguages: ['en', 'tw', 'ha'],
    enableUssd: true,
    ussdShortCodes: ['*123#'],
    ussdMenuDepth: 5,
    enableRichMessaging: true,
    enableMediaSharing: true,
    enableLocationSharing: true,
    enableTranslation: true,
    enableLocalLanguages: true,
    enableCulturalAdaptation: true,
    enableDataBundleOptimization: true,
    enableBroadcast: true,
    enableScheduledMessages: true,
    enableAutoResponders: true,
    enableChatbots: true
  },

  ambassador: {
    enabledChannels: ['sms', 'whatsapp', 'voice', 'push'],
    primaryChannel: 'whatsapp' as const,
    fallbackChannels: ['sms', 'voice'],
    smsProviders: ['mtn', 'vodafone', 'airteltigo', 'telecel'],
    smsRateLimits: {
      perMinute: 20,
      perHour: 200,
      perDay: 1000
    },
    enableSmsDeliveryReports: true,
    whatsappBusiness: true,
    whatsappTemplates: true,
    whatsappMediaSupport: true,
    whatsappGroupMessaging: true,
    enableVoiceCalls: true,
    enableVoiceRecording: true,
    enableVoiceTranscription: true,
    supportedVoiceLanguages: ['en', 'tw', 'ha', 'ga'],
    enableUssd: true,
    ussdShortCodes: ['*123#'],
    ussdMenuDepth: 5,
    enableRichMessaging: true,
    enableMediaSharing: true,
    enableLocationSharing: true,
    enableTranslation: true,
    enableLocalLanguages: true,
    enableCulturalAdaptation: true,
    enableDataBundleOptimization: true,
    enableBroadcast: true,
    enableScheduledMessages: true,
    enableAutoResponders: true,
    enableChatbots: true
  },

  enterprise: {
    enabledChannels: ['email', 'push'],
    primaryChannel: 'email' as const,
    fallbackChannels: ['push'],
    smsProviders: [],
    smsRateLimits: {
      perMinute: 0,
      perHour: 0,
      perDay: 0
    },
    enableSmsDeliveryReports: false,
    whatsappBusiness: false,
    whatsappTemplates: false,
    whatsappMediaSupport: false,
    whatsappGroupMessaging: false,
    enableVoiceCalls: false,
    enableVoiceRecording: false,
    enableVoiceTranscription: false,
    supportedVoiceLanguages: ['en'],
    enableUssd: false,
    ussdShortCodes: [],
    ussdMenuDepth: 0,
    enableRichMessaging: true,
    enableMediaSharing: false,
    enableLocationSharing: false,
    enableTranslation: false,
    enableLocalLanguages: false,
    enableCulturalAdaptation: false,
    enableDataBundleOptimization: false,
    enableBroadcast: true,
    enableScheduledMessages: true,
    enableAutoResponders: false,
    enableChatbots: false
  }
} satisfies Record<string, CommunicationConfig>;