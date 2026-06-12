/**
 * Safe Integration Adapters - Prevent real charges in sandbox environments
 * Wraps existing integrations with environment-aware safety layers
 */

import type { EnvironmentContext } from '../../shared/types/Environment';

interface SafeIntegrationConfig {
  environment: EnvironmentContext;
  originalService: any;
  testCredentials?: any;
}

export class SafeMoMoAdapter {
  private environment: EnvironmentContext;
  private originalService: any;
  private testCredentials: any;

  constructor(config: SafeIntegrationConfig) {
    this.environment = config.environment;
    this.originalService = config.originalService;
    this.testCredentials = config.testCredentials;
  }

  async processPayment(amount: number, phoneNumber: string, reference: string) {
    // Safety check: prevent real charges in sandbox
    if (this.environment.mode !== 'production') {
      console.log(`🛡️ [${this.environment.mode.toUpperCase()}] SAFE MODE: Would charge GHS ${amount} to ${phoneNumber}`);
      
      // Return mock successful response
      return {
        success: true,
        transactionId: `test_txn_${Date.now()}`,
        status: 'completed',
        amount,
        phoneNumber,
        reference,
        timestamp: new Date().toISOString(),
        sandbox: true,
        environment: this.environment.mode
      };
    }

    // Production: use real service
    return this.originalService.processPayment(amount, phoneNumber, reference);
  }

  async checkTransactionStatus(transactionId: string) {
    if (this.environment.mode !== 'production') {
      console.log(`🛡️ [${this.environment.mode.toUpperCase()}] SAFE MODE: Checking test transaction ${transactionId}`);
      
      return {
        transactionId,
        status: 'completed',
        sandbox: true,
        environment: this.environment.mode
      };
    }

    return this.originalService.checkTransactionStatus(transactionId);
  }
}

export class SafeSMSAdapter {
  private environment: EnvironmentContext;
  private originalService: any;

  constructor(config: SafeIntegrationConfig) {
    this.environment = config.environment;
    this.originalService = config.originalService;
  }

  async sendSMS(phoneNumber: string, message: string, options?: any) {
    // Safety check: prevent real SMS charges in sandbox
    if (this.environment.mode !== 'production') {
      console.log(`🛡️ [${this.environment.mode.toUpperCase()}] SAFE MODE: Would send SMS to ${phoneNumber}`);
      console.log(`📱 Message: ${message}`);
      
      // Log to sandbox message log
      await this.logSandboxMessage('sms', {
        to: phoneNumber,
        message,
        timestamp: new Date().toISOString(),
        environment: this.environment.mode,
        sandboxId: this.environment.sandboxId
      });

      // Return mock successful response
      return {
        success: true,
        messageId: `test_sms_${Date.now()}`,
        to: phoneNumber,
        cost: 0, // No real cost in sandbox
        sandbox: true,
        environment: this.environment.mode
      };
    }

    // Production: use real service
    return this.originalService.sendSMS(phoneNumber, message, options);
  }

  private async logSandboxMessage(type: string, data: any) {
    // Store sandbox message logs for debugging and testing
    console.log(`📝 Sandbox ${type} log:`, data);
    // Could store in database for admin visibility
  }
}

export class SafeWhatsAppAdapter {
  private environment: EnvironmentContext;
  private originalService: any;

  constructor(config: SafeIntegrationConfig) {
    this.environment = config.environment;
    this.originalService = config.originalService;
  }

  async sendMessage(phoneNumber: string, message: string, options?: any) {
    // Safety check: prevent real WhatsApp charges in sandbox
    if (this.environment.mode !== 'production') {
      console.log(`🛡️ [${this.environment.mode.toUpperCase()}] SAFE MODE: Would send WhatsApp to ${phoneNumber}`);
      console.log(`💬 Message: ${message}`);
      
      // Log to sandbox message log
      await this.logSandboxMessage('whatsapp', {
        to: phoneNumber,
        message,
        type: options?.type || 'text',
        timestamp: new Date().toISOString(),
        environment: this.environment.mode,
        sandboxId: this.environment.sandboxId
      });

      // Return mock successful response
      return {
        success: true,
        messageId: `test_wa_${Date.now()}`,
        to: phoneNumber,
        cost: 0, // No real cost in sandbox
        sandbox: true,
        environment: this.environment.mode
      };
    }

    // Production: use real service
    return this.originalService.sendMessage(phoneNumber, message, options);
  }

  private async logSandboxMessage(type: string, data: any) {
    console.log(`📝 Sandbox ${type} log:`, data);
  }
}

/**
 * Integration Factory - Returns appropriate adapter based on environment
 */
export class SafeIntegrationFactory {
  static createMoMoAdapter(environment: EnvironmentContext, originalService: any, testCredentials?: any) {
    return new SafeMoMoAdapter({ environment, originalService, testCredentials });
  }

  static createSMSAdapter(environment: EnvironmentContext, originalService: any) {
    return new SafeSMSAdapter({ environment, originalService });
  }

  static createWhatsAppAdapter(environment: EnvironmentContext, originalService: any) {
    return new SafeWhatsAppAdapter({ environment, originalService });
  }
}