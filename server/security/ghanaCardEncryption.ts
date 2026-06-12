/**
 * GHANA CARD DOCUMENT ENCRYPTION SERVICE
 * Encryption-at-rest for PII compliance with Ghana Data Protection Act
 * Critical for protecting sensitive identity documents and personal information
 */

import * as crypto from 'crypto';

interface EncryptedDocument {
  encryptedData: string;
  encryptionKeyId: string;
  algorithm: string;
  iv: string;
  authTag: string;
  createdAt: Date;
  accessLevel: 'HIGHLY_SENSITIVE' | 'SENSITIVE' | 'RESTRICTED';
}

interface GhanaCardData {
  cardNumber: string;
  fullName: string;
  dateOfBirth: string;
  placeOfBirth: string;
  nationality: string;
  idType: string;
  issueDate: string;
  expiryDate: string;
  digitalID?: string;
  biometricHash?: string;
}

interface PIIRedactionConfig {
  cardNumber: 'MASK_PARTIAL' | 'MASK_FULL' | 'REDACT';
  fullName: 'MASK_PARTIAL' | 'REDACT';
  dateOfBirth: 'MASK_YEAR' | 'REDACT';
  placeOfBirth: 'REDACT';
  digitalID: 'REDACT';
  biometricHash: 'REDACT';
}

class GhanaCardEncryptionService {
  private readonly ENCRYPTION_ALGORITHM = 'aes-256-gcm';
  private readonly KEY_SIZE = 32; // 256 bits
  private readonly IV_SIZE = 16; // 128 bits
  private readonly TAG_SIZE = 16; // 128 bits

  // GHANA COMPLIANCE: Multiple encryption keys for key rotation
  private readonly encryptionKeys = new Map<string, Buffer>();
  private currentKeyId: string;

  constructor() {
    this.initializeEncryptionKeys();
    this.currentKeyId = 'ghana_card_key_v1';
  }

  /**
   * GHANA DATA PROTECTION ACT: Initialize encryption keys
   * In production, these should be stored in secure key management (e.g., AWS KMS, Azure Key Vault)
   */
  private initializeEncryptionKeys() {
    // Primary key for current encryption
    const primaryKey = process.env.GHANA_CARD_ENCRYPTION_KEY || 
      crypto.randomBytes(this.KEY_SIZE).toString('hex');
    this.encryptionKeys.set('ghana_card_key_v1', Buffer.from(primaryKey, 'hex'));

    // Legacy key for decryption of older records
    const legacyKey = process.env.GHANA_CARD_LEGACY_KEY || 
      crypto.randomBytes(this.KEY_SIZE).toString('hex');
    this.encryptionKeys.set('ghana_card_key_legacy', Buffer.from(legacyKey, 'hex'));

    console.log('🔐 GHANA COMPLIANCE: Encryption keys initialized');
  }

  /**
   * ENCRYPT GHANA CARD DATA
   * Encrypts sensitive Ghana Card information for database storage
   */
  async encryptGhanaCard(ghanaCardData: GhanaCardData): Promise<EncryptedDocument> {
    try {
      const key = this.encryptionKeys.get(this.currentKeyId);
      if (!key) {
        throw new Error('Encryption key not found');
      }

      // Serialize and encrypt the data
      const plaintext = JSON.stringify(ghanaCardData);
      const iv = crypto.randomBytes(this.IV_SIZE);
      
      const cipher = crypto.createCipherGCM(this.ENCRYPTION_ALGORITHM, key, iv);
      
      let encrypted = cipher.update(plaintext, 'utf8', 'hex');
      encrypted += cipher.final('hex');
      
      const authTag = cipher.getAuthTag();

      const encryptedDocument: EncryptedDocument = {
        encryptedData: encrypted,
        encryptionKeyId: this.currentKeyId,
        algorithm: this.ENCRYPTION_ALGORITHM,
        iv: iv.toString('hex'),
        authTag: authTag.toString('hex'),
        createdAt: new Date(),
        accessLevel: 'HIGHLY_SENSITIVE'
      };

      console.log('🔐 GHANA CARD: Successfully encrypted document');
      return encryptedDocument;

    } catch (error) {
      console.error('🚨 GHANA CARD ENCRYPTION ERROR:', error);
      throw new Error('Failed to encrypt Ghana Card data');
    }
  }

  /**
   * DECRYPT GHANA CARD DATA
   * Decrypts Ghana Card information for authorized access
   */
  async decryptGhanaCard(encryptedDocument: EncryptedDocument): Promise<GhanaCardData> {
    try {
      const key = this.encryptionKeys.get(encryptedDocument.encryptionKeyId);
      if (!key) {
        throw new Error(`Decryption key ${encryptedDocument.encryptionKeyId} not found`);
      }

      const iv = Buffer.from(encryptedDocument.iv, 'hex');
      const authTag = Buffer.from(encryptedDocument.authTag, 'hex');
      
      const decipher = crypto.createDecipherGCM(this.ENCRYPTION_ALGORITHM, key, iv);
      decipher.setAuthTag(authTag);
      
      let decrypted = decipher.update(encryptedDocument.encryptedData, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      
      const ghanaCardData: GhanaCardData = JSON.parse(decrypted);
      
      console.log('🔓 GHANA CARD: Successfully decrypted document');
      return ghanaCardData;

    } catch (error) {
      console.error('🚨 GHANA CARD DECRYPTION ERROR:', error);
      throw new Error('Failed to decrypt Ghana Card data');
    }
  }

  /**
   * GHANA DATA PROTECTION: Redact PII for logs and analytics
   * Removes/masks sensitive information for compliance
   */
  redactPIIForLogging(ghanaCardData: GhanaCardData, config: PIIRedactionConfig = {
    cardNumber: 'MASK_PARTIAL',
    fullName: 'MASK_PARTIAL', 
    dateOfBirth: 'MASK_YEAR',
    placeOfBirth: 'REDACT',
    digitalID: 'REDACT',
    biometricHash: 'REDACT'
  }): Partial<GhanaCardData> {
    const redacted: any = { ...ghanaCardData };

    // Card Number redaction
    if (config.cardNumber === 'MASK_FULL') {
      redacted.cardNumber = '***-***-***-***';
    } else if (config.cardNumber === 'MASK_PARTIAL') {
      redacted.cardNumber = ghanaCardData.cardNumber?.replace(/\d(?=\d{4})/g, '*') || '***-***-***-***';
    } else if (config.cardNumber === 'REDACT') {
      delete redacted.cardNumber;
    }

    // Full Name redaction
    if (config.fullName === 'MASK_PARTIAL') {
      const names = ghanaCardData.fullName?.split(' ') || [];
      if (names.length > 1) {
        redacted.fullName = `${names[0]} ${names[names.length - 1].charAt(0)}***`;
      } else {
        redacted.fullName = `${names[0]?.charAt(0)}***`;
      }
    } else if (config.fullName === 'REDACT') {
      delete redacted.fullName;
    }

    // Date of Birth redaction
    if (config.dateOfBirth === 'MASK_YEAR') {
      redacted.dateOfBirth = ghanaCardData.dateOfBirth?.replace(/\d{4}/, '****') || '**/**/****';
    } else if (config.dateOfBirth === 'REDACT') {
      delete redacted.dateOfBirth;
    }

    // Always redact highly sensitive fields
    if (config.placeOfBirth === 'REDACT') delete redacted.placeOfBirth;
    if (config.digitalID === 'REDACT') delete redacted.digitalID;
    if (config.biometricHash === 'REDACT') delete redacted.biometricHash;

    return redacted;
  }

  /**
   * GHANA COMPLIANCE: Generate audit hash for document integrity
   * Creates tamper-evident hash for audit trails
   */
  generateDocumentAuditHash(encryptedDocument: EncryptedDocument): string {
    const hashInput = `${encryptedDocument.encryptedData}${encryptedDocument.iv}${encryptedDocument.authTag}${encryptedDocument.createdAt.toISOString()}`;
    return crypto.createHash('sha256').update(hashInput).digest('hex');
  }

  /**
   * GHANA COMPLIANCE: Verify document integrity
   * Ensures document hasn't been tampered with
   */
  verifyDocumentIntegrity(encryptedDocument: EncryptedDocument, expectedHash: string): boolean {
    const currentHash = this.generateDocumentAuditHash(encryptedDocument);
    return currentHash === expectedHash;
  }

  /**
   * KEY ROTATION: Rotate encryption keys for security
   * Should be called periodically for security best practices
   */
  async rotateEncryptionKey(): Promise<string> {
    const newKeyId = `ghana_card_key_v${Date.now()}`;
    const newKey = crypto.randomBytes(this.KEY_SIZE);
    
    this.encryptionKeys.set(newKeyId, newKey);
    this.currentKeyId = newKeyId;
    
    console.log('🔑 GHANA COMPLIANCE: Encryption key rotated to', newKeyId);
    return newKeyId;
  }

  /**
   * ACCESS TELEMETRY: Log access to sensitive documents
   * Required for Ghana compliance and audit trails
   */
  async logSensitiveAccess(params: {
    userId: number;
    documentId: string;
    accessType: 'VIEW' | 'DECRYPT' | 'MODIFY';
    ipAddress: string;
    userAgent: string;
    sessionId: string;
    purpose: string;
  }): Promise<void> {
    const accessLog = {
      ...params,
      timestamp: new Date().toISOString(),
      compliance: 'ghana_data_protection_act',
      sensitivityLevel: 'HIGHLY_SENSITIVE'
    };

    // In production, this should be sent to immutable audit log service
    console.log('🔍 GHANA SENSITIVE ACCESS LOG:', accessLog);
    
    // TODO: Send to secure audit logging service
    // await auditService.logSensitiveAccess(accessLog);
  }
}

// Export singleton instance
export const ghanaCardEncryption = new GhanaCardEncryptionService();

// Export types for use in other modules
export type { EncryptedDocument, GhanaCardData, PIIRedactionConfig };