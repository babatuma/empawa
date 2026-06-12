/**
 * Multi-Channel Template Management Service
 * 
 * Handles template management across SMS, WhatsApp, Voice, and USSD channels
 * with multi-language support, variable placeholders, and approval workflows.
 * 
 * Features:
 * - Cross-channel template creation and validation
 * - Multi-language template management
 * - Variable placeholder processing
 * - Template approval workflows  
 * - Channel-specific formatting rules
 * - Template versioning and A/B testing
 * - Ghana-specific cultural adaptations
 */

import { IStorage } from '../storage.js';
import {
  SelectMessageTemplate,
  InsertMessageTemplate,
  MessageTemplateType,
  MessageChannel,
  MessageTemplateStatus,
  MessageLanguage
} from '@shared/schema.js';

export interface TemplateVariable {
  name: string;
  type: 'string' | 'number' | 'date' | 'currency' | 'phone';
  required: boolean;
  description: string;
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    allowedValues?: string[];
  };
}

export interface ChannelLimits {
  maxLength: number;
  supportsFormatting: boolean;
  supportsMedia: boolean;
  supportsButtons: boolean;
  variables: TemplateVariable[];
}

export interface TemplateValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  estimatedCost?: number;
  characterCount: number;
}

export interface TemplateProcessingResult {
  processedContent: string;
  variables: Record<string, any>;
  channelOptimized: boolean;
  estimatedDeliveryTime: number;
}

export class MultiChannelTemplateService {
  private storage: IStorage;
  
  // Channel-specific formatting limits and capabilities
  private channelLimits: Record<MessageChannel, ChannelLimits> = {
    'sms': {
      maxLength: 160,
      supportsFormatting: false,
      supportsMedia: false,
      supportsButtons: false,
      variables: []
    },
    'whatsapp': {
      maxLength: 4096,
      supportsFormatting: true,
      supportsMedia: true,
      supportsButtons: true,
      variables: []
    },
    'voice': {
      maxLength: 300, // words for TTS
      supportsFormatting: false,
      supportsMedia: false,
      supportsButtons: false,
      variables: []
    },
    'ussd': {
      maxLength: 182,
      supportsFormatting: false,
      supportsMedia: false,
      supportsButtons: true,
      variables: []
    }
  };

  // Multi-language template patterns for Ghana
  private languagePatterns: Record<MessageLanguage, any> = {
    'en': {
      greeting: 'Hello',
      thankYou: 'Thank you',
      confirmationPrefix: 'Confirmed:',
      currency: 'GHS',
      dateFormat: 'DD/MM/YYYY'
    },
    'tw': { // Twi
      greeting: 'Akwaaba',
      thankYou: 'Meda wo ase',
      confirmationPrefix: 'Wɔagyina so:',
      currency: 'GHS',
      dateFormat: 'DD/MM/YYYY'
    },
    'ga': { // Ga
      greeting: 'Akwaaba',
      thankYou: 'Oyiwaladonko',
      confirmationPrefix: 'Ekome:',
      currency: 'GHS',
      dateFormat: 'DD/MM/YYYY'
    },
    'ha': { // Hausa
      greeting: 'Sannu',
      thankYou: 'Na gode',
      confirmationPrefix: 'An tabbatar:',
      currency: 'GHS',
      dateFormat: 'DD/MM/YYYY'
    }
  };

  constructor(storage: IStorage) {
    this.storage = storage;
    this.initializeChannelLimits();
  }

  /**
   * Initialize channel-specific limits and variable definitions
   */
  private initializeChannelLimits(): void {
    const commonVariables: TemplateVariable[] = [
      {
        name: 'userName',
        type: 'string',
        required: false,
        description: 'User display name',
        validation: { minLength: 1, maxLength: 50 }
      },
      {
        name: 'amount',
        type: 'currency',
        required: false,
        description: 'Transaction amount in GHS',
        validation: { pattern: '^\\d+(\\.\\d{2})?$' }
      },
      {
        name: 'phoneNumber',
        type: 'phone',
        required: false,
        description: 'Ghana phone number',
        validation: { pattern: '^\\+233[0-9]{9}$|^0[0-9]{9}$' }
      },
      {
        name: 'date',
        type: 'date',
        required: false,
        description: 'Date in DD/MM/YYYY format'
      },
      {
        name: 'referenceCode',
        type: 'string',
        required: false,
        description: 'Transaction reference code',
        validation: { minLength: 6, maxLength: 20 }
      },
      {
        name: 'productName',
        type: 'string',
        required: false,
        description: 'Product or service name',
        validation: { minLength: 1, maxLength: 100 }
      },
      {
        name: 'marketName',
        type: 'string',
        required: false,
        description: 'Market or location name',
        validation: { minLength: 1, maxLength: 100 }
      }
    ];

    // Apply common variables to all channels
    Object.keys(this.channelLimits).forEach(channel => {
      this.channelLimits[channel as MessageChannel].variables = [...commonVariables];
    });

    // Channel-specific additional variables
    this.channelLimits.whatsapp.variables.push({
      name: 'mediaUrl',
      type: 'string',
      required: false,
      description: 'WhatsApp media URL',
      validation: { pattern: '^https?://.+' }
    });

    this.channelLimits.ussd.variables.push({
      name: 'menuOptions',
      type: 'string',
      required: false,
      description: 'USSD menu options',
      validation: { maxLength: 50 }
    });
  }

  /**
   * Create a new multi-channel template with validation
   */
  async createTemplate(templateData: Omit<InsertMessageTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<SelectMessageTemplate> {
    console.log(`📨 Creating template: ${templateData.name} (${templateData.channel})`);

    // Validate template before creation
    const validation = await this.validateTemplate(templateData);
    if (!validation.isValid) {
      throw new Error(`Template validation failed: ${validation.errors.join(', ')}`);
    }

    // Process and optimize template content for the channel
    const optimizedContent = await this.optimizeTemplateForChannel(
      templateData.content,
      templateData.channel,
      templateData.language
    );

    const template = await this.storage.createMessageTemplate({
      ...templateData,
      content: optimizedContent,
      status: 'draft' as MessageTemplateStatus,
      variables: templateData.variables || {},
      metadata: {
        ...templateData.metadata,
        characterCount: this.getCharacterCount(optimizedContent, templateData.channel),
        estimatedCost: await this.estimateTemplateCost(optimizedContent, templateData.channel),
        validationResult: validation,
        optimized: true,
        createdBy: templateData.metadata?.createdBy || 'system'
      }
    });

    console.log(`✅ Template created: ${template.name} (ID: ${template.id})`);
    return template;
  }

  /**
   * Validate template content against channel requirements
   */
  async validateTemplate(template: Partial<InsertMessageTemplate>): Promise<TemplateValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!template.name) {
      errors.push('Template name is required');
    }

    if (!template.content) {
      errors.push('Template content is required');
    }

    if (!template.channel) {
      errors.push('Template channel is required');
    }

    if (!template.language) {
      errors.push('Template language is required');
    }

    if (template.channel && template.content) {
      const limits = this.channelLimits[template.channel];
      const characterCount = this.getCharacterCount(template.content, template.channel);

      // Check length limits
      if (characterCount > limits.maxLength) {
        errors.push(`Content exceeds ${template.channel} limit of ${limits.maxLength} characters (${characterCount})`);
      }

      // Validate variables in content
      const variableValidation = this.validateTemplateVariables(template.content, template.variables || {});
      errors.push(...variableValidation.errors);
      warnings.push(...variableValidation.warnings);

      // Channel-specific validations
      if (template.channel === 'sms' && characterCount > 70) {
        warnings.push('SMS will be split into multiple messages');
      }

      if (template.channel === 'voice' && this.countWords(template.content) > 50) {
        warnings.push('Voice message may be too long for optimal delivery');
      }

      if (template.channel === 'ussd' && !template.content.includes('{{menuOptions}}')) {
        warnings.push('USSD templates typically include menu options');
      }
    }

    // Language-specific validations
    if (template.language && template.content) {
      const languageValidation = this.validateLanguageContent(template.content, template.language);
      warnings.push(...languageValidation.warnings);
    }

    const characterCount = template.content ? this.getCharacterCount(template.content, template.channel || 'sms') : 0;
    const estimatedCost = template.content && template.channel ? 
      await this.estimateTemplateCost(template.content, template.channel) : 0;

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      estimatedCost,
      characterCount
    };
  }

  /**
   * Process template with variables and optimize for specific channel
   */
  async processTemplate(
    templateId: string,
    variables: Record<string, any>,
    targetChannel?: MessageChannel
  ): Promise<TemplateProcessingResult> {
    const template = await this.storage.getMessageTemplate(templateId);
    if (!template) {
      throw new Error(`Template not found: ${templateId}`);
    }

    const channel = targetChannel || template.channel;
    let processedContent = template.content;

    // Replace variables in content
    Object.entries(variables).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      const formattedValue = this.formatVariableForChannel(value, key, channel, template.language);
      processedContent = processedContent.replace(new RegExp(placeholder, 'g'), formattedValue);
    });

    // Apply language-specific formatting
    processedContent = this.applyLanguageFormatting(processedContent, template.language);

    // Optimize for target channel if different from template channel
    if (targetChannel && targetChannel !== template.channel) {
      processedContent = await this.optimizeTemplateForChannel(processedContent, targetChannel, template.language);
    }

    // Calculate delivery estimates
    const estimatedDeliveryTime = this.estimateDeliveryTime(processedContent, channel);

    console.log(`📨 Processed template ${template.name} for ${channel} channel`);

    return {
      processedContent,
      variables,
      channelOptimized: targetChannel !== template.channel,
      estimatedDeliveryTime
    };
  }

  /**
   * Create template variations for A/B testing
   */
  async createTemplateVariations(
    baseTemplateId: string,
    variations: Array<{
      name: string;
      content: string;
      testPercentage: number;
      metadata?: Record<string, any>;
    }>
  ): Promise<SelectMessageTemplate[]> {
    const baseTemplate = await this.storage.getMessageTemplate(baseTemplateId);
    if (!baseTemplate) {
      throw new Error(`Base template not found: ${baseTemplateId}`);
    }

    const results: SelectMessageTemplate[] = [];

    for (const variation of variations) {
      const variationTemplate = await this.createTemplate({
        name: `${baseTemplate.name} - ${variation.name}`,
        content: variation.content,
        type: baseTemplate.type,
        channel: baseTemplate.channel,
        language: baseTemplate.language,
        tenantId: baseTemplate.tenantId,
        variables: baseTemplate.variables,
        metadata: {
          ...baseTemplate.metadata,
          ...variation.metadata,
          isVariation: true,
          baseTemplateId: baseTemplateId,
          testPercentage: variation.testPercentage,
          variationName: variation.name
        }
      });

      results.push(variationTemplate);
    }

    console.log(`🧪 Created ${results.length} A/B test variations for template ${baseTemplate.name}`);
    return results;
  }

  /**
   * Get template recommendations based on performance data
   */
  async getTemplateRecommendations(
    channel: MessageChannel,
    type: MessageTemplateType,
    language: MessageLanguage,
    tenantId?: string
  ): Promise<{
    topPerforming: SelectMessageTemplate[];
    recommendations: string[];
    benchmarks: Record<string, number>;
  }> {
    // Get templates with similar criteria
    const templates = await this.storage.getMessageTemplatesByChannel(channel, type, language);
    
    // Filter by tenant if provided
    const filteredTemplates = tenantId ? 
      templates.filter(t => t.tenantId === tenantId) : 
      templates;

    // Sort by performance metrics (mock for now - would use real performance data)
    const topPerforming = filteredTemplates
      .filter(t => t.status === 'active')
      .sort((a, b) => {
        const aScore = (a.metadata?.deliveryRate || 0) * (a.metadata?.engagementRate || 0);
        const bScore = (b.metadata?.deliveryRate || 0) * (b.metadata?.engagementRate || 0);
        return bScore - aScore;
      })
      .slice(0, 5);

    // Generate recommendations based on best practices
    const recommendations = this.generateTemplateRecommendations(channel, type, language);

    // Calculate benchmarks
    const benchmarks = this.calculateTemplateBenchmarks(filteredTemplates);

    return {
      topPerforming,
      recommendations,
      benchmarks
    };
  }

  /**
   * Optimize template content for specific channel
   */
  private async optimizeTemplateForChannel(
    content: string,
    channel: MessageChannel,
    language: MessageLanguage
  ): Promise<string> {
    let optimized = content;

    switch (channel) {
      case 'sms':
        // Remove formatting, optimize for character count
        optimized = this.optimizeForSMS(optimized);
        break;
      
      case 'whatsapp':
        // Add WhatsApp-specific formatting
        optimized = this.optimizeForWhatsApp(optimized);
        break;
      
      case 'voice':
        // Optimize for speech synthesis
        optimized = this.optimizeForVoice(optimized, language);
        break;
      
      case 'ussd':
        // Structure for USSD menu format
        optimized = this.optimizeForUSSD(optimized);
        break;
    }

    return optimized;
  }

  /**
   * Optimize content for SMS delivery
   */
  private optimizeForSMS(content: string): string {
    return content
      .replace(/\*([^*]+)\*/g, '$1') // Remove bold formatting
      .replace(/_([^_]+)_/g, '$1')   // Remove italic formatting
      .replace(/\[([^\]]+)\]/g, '$1') // Remove link brackets
      .trim();
  }

  /**
   * Optimize content for WhatsApp delivery
   */
  private optimizeForWhatsApp(content: string): string {
    return content
      .replace(/\*\*([^*]+)\*\*/g, '*$1*') // Convert bold formatting
      .replace(/__([^_]+)__/g, '_$1_')     // Convert italic formatting
      .trim();
  }

  /**
   * Optimize content for voice delivery
   */
  private optimizeForVoice(content: string, language: MessageLanguage): string {
    let optimized = content
      .replace(/[^\w\s.,!?]/g, '') // Remove special characters
      .replace(/\d+/g, (match) => this.numberToWords(parseInt(match), language)) // Convert numbers to words
      .replace(/GHS\s*(\d+(?:\.\d{2})?)/g, (match, amount) => 
        `${this.numberToWords(parseFloat(amount), language)} Ghana cedis`
      );

    // Add language-specific pronunciation guides
    if (language === 'tw') {
      optimized = optimized.replace(/Ghana cedis/g, 'Ghana sidi');
    }

    return optimized.trim();
  }

  /**
   * Optimize content for USSD delivery
   */
  private optimizeForUSSD(content: string): string {
    return content
      .replace(/\*([^*]+)\*/g, '$1') // Remove formatting
      .replace(/\n/g, '\n')          // Ensure proper line breaks
      .trim();
  }

  /**
   * Validate template variables
   */
  private validateTemplateVariables(
    content: string,
    variables: Record<string, any>
  ): { errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Find all variables in content
    const variablesInContent = content.match(/\{\{(\w+)\}\}/g) || [];
    const variableNames = variablesInContent.map(v => v.replace(/[{}]/g, ''));

    // Check for undefined variables
    variableNames.forEach(name => {
      if (!(name in variables)) {
        warnings.push(`Variable '${name}' found in content but not defined in template variables`);
      }
    });

    // Check for unused defined variables
    Object.keys(variables).forEach(name => {
      if (!variableNames.includes(name)) {
        warnings.push(`Variable '${name}' defined but not used in content`);
      }
    });

    return { errors, warnings };
  }

  /**
   * Validate language-specific content
   */
  private validateLanguageContent(content: string, language: MessageLanguage): { warnings: string[] } {
    const warnings: string[] = [];

    // Check for appropriate language patterns
    const patterns = this.languagePatterns[language];
    if (patterns) {
      // Suggest using localized greetings
      if (content.toLowerCase().includes('hello') && language !== 'en') {
        warnings.push(`Consider using '${patterns.greeting}' instead of 'Hello' for ${language} language`);
      }

      // Check currency formatting
      if (content.includes('GHS') && language === 'tw') {
        warnings.push('Consider localizing currency references for Twi language');
      }
    }

    return { warnings };
  }

  /**
   * Format variable value for specific channel
   */
  private formatVariableForChannel(
    value: any,
    variableName: string,
    channel: MessageChannel,
    language: MessageLanguage
  ): string {
    switch (variableName) {
      case 'amount':
        return this.formatCurrency(value, language);
      
      case 'date':
        return this.formatDate(value, language);
      
      case 'phoneNumber':
        return this.formatPhoneNumber(value);
      
      default:
        return String(value);
    }
  }

  /**
   * Apply language-specific formatting
   */
  private applyLanguageFormatting(content: string, language: MessageLanguage): string {
    const patterns = this.languagePatterns[language];
    if (!patterns) return content;

    // Replace common phrases with localized versions
    return content
      .replace(/Thank you/gi, patterns.thankYou)
      .replace(/Hello/gi, patterns.greeting)
      .replace(/Confirmed:/gi, patterns.confirmationPrefix);
  }

  /**
   * Estimate delivery time for channel
   */
  private estimateDeliveryTime(content: string, channel: MessageChannel): number {
    // Estimated delivery times in seconds
    const baseTimes = {
      'sms': 5,
      'whatsapp': 3,
      'voice': 15,
      'ussd': 2
    };

    const baseTime = baseTimes[channel];
    const contentMultiplier = Math.ceil(content.length / 100);
    
    return baseTime * contentMultiplier;
  }

  /**
   * Get character count for specific channel
   */
  private getCharacterCount(content: string, channel: MessageChannel): number {
    switch (channel) {
      case 'voice':
        return this.countWords(content); // Words for TTS
      default:
        return content.length;
    }
  }

  /**
   * Count words in content
   */
  private countWords(content: string): number {
    return content.trim().split(/\s+/).length;
  }

  /**
   * Estimate template cost
   */
  private async estimateTemplateCost(content: string, channel: MessageChannel): Promise<number> {
    // Mock cost estimation - would integrate with actual provider pricing
    const costPerUnit = {
      'sms': 0.02,      // GHS per SMS
      'whatsapp': 0.05, // GHS per WhatsApp message
      'voice': 0.10,    // GHS per voice call
      'ussd': 0.01      // GHS per USSD session
    };

    const units = channel === 'sms' ? Math.ceil(content.length / 160) : 1;
    return costPerUnit[channel] * units;
  }

  /**
   * Convert number to words for voice
   */
  private numberToWords(num: number, language: MessageLanguage): string {
    // Simplified number-to-words conversion
    // In production, would use proper localized number conversion
    if (language === 'tw') {
      // Basic Twi number conversion
      const twiNumbers: Record<number, string> = {
        1: 'baako', 2: 'mmienu', 3: 'mmiensa', 4: 'anan', 5: 'enum',
        6: 'nsia', 7: 'nson', 8: 'nwotwe', 9: 'nkron', 10: 'du'
      };
      return twiNumbers[num] || num.toString();
    }

    // English number conversion (simplified)
    const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
    const teens = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

    if (num < 10) return ones[num];
    if (num < 20) return teens[num - 10];
    if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 !== 0 ? ' ' + ones[num % 10] : '');
    
    return num.toString(); // Fallback for larger numbers
  }

  /**
   * Format currency for language
   */
  private formatCurrency(amount: number, language: MessageLanguage): string {
    const formatted = `GHS ${amount.toFixed(2)}`;
    
    if (language === 'tw') {
      return `Sidi ${amount.toFixed(2)}`;
    }
    
    return formatted;
  }

  /**
   * Format date for language
   */
  private formatDate(date: Date | string, language: MessageLanguage): string {
    const d = new Date(date);
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();
    
    return `${day}/${month}/${year}`;
  }

  /**
   * Format phone number for Ghana
   */
  private formatPhoneNumber(phone: string): string {
    // Convert Ghana phone numbers to standard format
    if (phone.startsWith('0')) {
      return `+233${phone.substring(1)}`;
    }
    if (!phone.startsWith('+233')) {
      return `+233${phone}`;
    }
    return phone;
  }

  /**
   * Generate template recommendations
   */
  private generateTemplateRecommendations(
    channel: MessageChannel,
    type: MessageTemplateType,
    language: MessageLanguage
  ): string[] {
    const recommendations: string[] = [];

    // Channel-specific recommendations
    switch (channel) {
      case 'sms':
        recommendations.push('Keep messages under 160 characters for single SMS cost');
        recommendations.push('Use clear, concise language without formatting');
        break;
      
      case 'whatsapp':
        recommendations.push('Use *bold* and _italic_ formatting for emphasis');
        recommendations.push('Include call-to-action buttons when appropriate');
        break;
      
      case 'voice':
        recommendations.push('Use natural speech patterns and pronunciation');
        recommendations.push('Keep messages under 30 seconds for optimal engagement');
        break;
      
      case 'ussd':
        recommendations.push('Structure content with clear menu options');
        recommendations.push('Use numbered lists for user selections');
        break;
    }

    // Type-specific recommendations
    switch (type) {
      case 'notification':
        recommendations.push('Include key information upfront');
        recommendations.push('Provide reference numbers for tracking');
        break;
      
      case 'marketing':
        recommendations.push('Include clear value proposition');
        recommendations.push('Add urgency or scarcity elements');
        break;
      
      case 'transactional':
        recommendations.push('Confirm transaction details clearly');
        recommendations.push('Include next steps or actions required');
        break;
    }

    // Language-specific recommendations
    if (language !== 'en') {
      recommendations.push(`Use culturally appropriate greetings for ${language} language`);
      recommendations.push('Test with native speakers for natural phrasing');
    }

    return recommendations;
  }

  /**
   * Calculate template performance benchmarks
   */
  private calculateTemplateBenchmarks(templates: SelectMessageTemplate[]): Record<string, number> {
    if (templates.length === 0) {
      return {
        averageDeliveryRate: 0,
        averageEngagementRate: 0,
        averageCharacterCount: 0,
        averageCost: 0
      };
    }

    const metrics = templates.map(t => ({
      deliveryRate: t.metadata?.deliveryRate || 0,
      engagementRate: t.metadata?.engagementRate || 0,
      characterCount: t.metadata?.characterCount || 0,
      cost: t.metadata?.estimatedCost || 0
    }));

    return {
      averageDeliveryRate: metrics.reduce((sum, m) => sum + m.deliveryRate, 0) / metrics.length,
      averageEngagementRate: metrics.reduce((sum, m) => sum + m.engagementRate, 0) / metrics.length,
      averageCharacterCount: metrics.reduce((sum, m) => sum + m.characterCount, 0) / metrics.length,
      averageCost: metrics.reduce((sum, m) => sum + m.cost, 0) / metrics.length
    };
  }
}

// Export a factory function to create the service with storage
export const createMultiChannelTemplateService = (storage: IStorage): MultiChannelTemplateService => {
  return new MultiChannelTemplateService(storage);
};

// Export types for use in other modules
export type {
  TemplateVariable,
  ChannelLimits,
  TemplateValidationResult,
  TemplateProcessingResult
};