import { sql } from 'drizzle-orm';
import {
  boolean,
  date,
  decimal,
  index,
  integer,
  json,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';

// Enums for Empawa social commerce
export const userRoleEnum = pgEnum('user_role', ['seller', 'buyer', 'ops', 'partner', 'ambassador', 'admin']);
export const kycLevelEnum = pgEnum('kyc_level', ['none', 'phone', 'ghana_card']);
export const postTypeEnum = pgEnum('post_type', ['product', 'status', 'story']);
export const mediaTypeEnum = pgEnum('media_type', ['image', 'video', 'carousel']);
export const orderStatusEnum = pgEnum('order_status', ['pending', 'invoiced', 'paid', 'shipped', 'delivered', 'cancelled']);
export const paymentMethodEnum = pgEnum('payment_method', ['momo', 'cod']);
export const entryTypeEnum = pgEnum('entry_type', ['sale_cash', 'sale_credit', 'repayment', 'refund', 'expense']);
export const ledgerStatusEnum = pgEnum('ledger_status', ['open', 'closed', 'overdue']);
export const auctionStatusEnum = pgEnum('auction_status', ['scheduled', 'live', 'ended']);
export const reportStatusEnum = pgEnum('report_status', ['open', 'actioned', 'dismissed']);
export const verificationStatusEnum = pgEnum('verification_status', ['pending', 'verified', 'rejected']);
export const buyerLevelEnum = pgEnum('buyer_level', ['bronze', 'silver', 'gold', 'platinum']);
export const paymentProviderEnum = pgEnum('payment_provider', ['mtn_momo', 'vodafone_cash', 'airteltigo_money', 'bank_transfer']);

// EMPAWA FREEMIUM + DAILY PASS ENTITLEMENTS SYSTEM
export const subscriptionTierEnum = pgEnum('subscription_tier', ['free', 'daily_pass', 'weekly_pass', 'monthly_pro', 'annual_pro']);
export const subscriptionStatusEnum = pgEnum('subscription_status', ['active', 'expired', 'cancelled', 'suspended']);
export const featureAccessEnum = pgEnum('feature_access', ['blocked', 'limited', 'unlimited']);
export const businessTypeEnum = pgEnum('business_type', ['retail', 'restaurant', 'wholesale', 'mini_supermarket', 'general_store']);

// Sprint 1: Enhanced payment and notification enums
export const transactionStatusEnum = pgEnum("transaction_status", ["pending", "processing", "completed", "failed", "cancelled"]);
export const transactionTypeEnum = pgEnum("transaction_type", ["payment", "refund", "fee", "cashback"]);
export const eventTypeEnum = pgEnum("event_type", ["order_created", "order_paid", "order_completed", "payment_initiated", "payment_completed", "sms_sent", "referral_made"]);

// Ghana-Style Order Tracking System
export const ghanaOrderStatusEnum = pgEnum("ghana_order_status", ["received", "payment_pending", "payment_confirmed", "queued", "preparing", "ready_for_pickup", "picked_up", "cancelled"]);
export const paymentStatusEnum = pgEnum("payment_status", ["pending", "processing", "confirmed", "failed", "refunded"]);
export const queueStatusEnum = pgEnum("queue_status", ["waiting", "active", "ready", "expired"]);
export const notificationPreferenceEnum = pgEnum("notification_preference", ["sms_only", "whatsapp_only", "both", "none"]);

export const messageTypeEnum = pgEnum('message_type', ['text', 'image', 'product', 'order', 'order_status', 'payment_request', 'catalog', 'credit_offer', 'follower_request', 'trust_verification']);
export const messageStatusEnum = pgEnum('message_status', ['sent', 'delivered', 'read']);
export const shareLinkTypeEnum = pgEnum('share_link_type', ['product', 'store', 'collection']);
export const shareLinkStatusEnum = pgEnum('share_link_status', ['active', 'paused', 'expired']);
export const supplierStatusEnum = pgEnum('supplier_status', ['pending', 'verified', 'suspended']);
export const inventoryStatusEnum = pgEnum('inventory_status', ['in_stock', 'low_stock', 'out_of_stock']);
export const bulkOrderStatusEnum = pgEnum('bulk_order_status', ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']);
export const notificationTypeEnum = pgEnum('notification_type', ['price_alert', 'order_status', 'stand_update', 'payment_received', 'dispute_update']);
export const notificationChannelEnum = pgEnum('notification_channel', ['push', 'sms', 'inapp']);
export const notificationStatusEnum = pgEnum('notification_status', ['queued', 'sent', 'failed']);
export const disputeTypeEnum = pgEnum('dispute_type', ['product_quality', 'non_delivery', 'wrong_item', 'pricing_dispute', 'payment_issue', 'communication_issue', 'other']);
export const disputeStatusEnum = pgEnum('dispute_status', ['filed', 'investigating', 'evidence_required', 'mediation', 'resolved', 'closed']);
export const disputeRuleEnum = pgEnum('dispute_rule', ['auto_refund', 'evidence_review', 'escalate_ops', 'credit_hold', 'seller_warning']);
export const disputeResolutionEnum = pgEnum('dispute_resolution', ['buyer_favor', 'seller_favor', 'partial_refund', 'replacement', 'no_action']);

// Ops Console Enums
export const opsRoleEnum = pgEnum('ops_role', ['ops_admin', 'ops_analyst', 'ambassador', 'seller', 'buyer', 'courier', 'supplier', 'partner_api']);
export const auditActionEnum = pgEnum('audit_action', ['CREATE', 'UPDATE', 'DELETE', 'APPROVE', 'REJECT', 'SUSPEND', 'RESTORE', 'EXPORT', 'VIEW_SENSITIVE']);
export const referralChannelEnum = pgEnum('referral_channel', ['ambassador', 'share_link', 'qr', 'sms_campaign']);
export const referralStatusEnum = pgEnum('referral_status', ['pending', 'approved', 'paid']);
export const kycMethodEnum = pgEnum('kyc_method', ['phone', 'ghana_card', 'business_registration']);
export const kycStatusEnum = pgEnum('kyc_status', ['pending', 'verified', 'rejected']);
// Support Management Enums - Moved here to avoid forward reference issues
export const disputeCategoryEnum = pgEnum('dispute_category', ['order_issue', 'payment_dispute', 'quality_complaint', 'delivery_problem', 'seller_dispute', 'refund_request', 'account_issue', 'billing_dispute']);
export const contentTypeEnum = pgEnum('content_type', ['faq', 'article', 'video', 'tutorial', 'policy', 'announcement']);
export const opsDisputeStatusEnum = pgEnum('ops_dispute_status', ['open', 'needs_info', 'auto_resolved', 'escalated', 'resolved', 'rejected']);
export const priceSourceEnum = pgEnum('price_source', ['seller_listing', 'ambassador_seed', 'order_realized', 'ledger_sale', 'field_collection']);
export const ratingTypeEnum = pgEnum('rating_type', ['seller_to_buyer', 'buyer_to_seller']);
export const fieldDataStatusEnum = pgEnum('field_data_status', ['pending', 'verified', 'rejected', 'flagged']);
export const collectorStatusEnum = pgEnum('collector_status', ['active', 'inactive', 'suspended', 'training']);

// Offline Sync Support for Ghana's unreliable connectivity  
export const syncStatusEnum = pgEnum('sync_status', ['pending', 'synced', 'failed']);
export const offlineOperationTypeEnum = pgEnum('offline_operation_type', ['sale', 'credit_ledger', 'receipt', 'momo_pending']);

// PHASE 1: MULTI-USER ORGANIZATION SUPPORT
// Ghana-aware seller organization roles for restaurants, shops, market stalls
export const sellerOrgRoleEnum = pgEnum('seller_org_role', ['owner', 'manager', 'cashier', 'kitchen_staff']);
export const deviceStatusEnum = pgEnum('device_status', ['active', 'inactive', 'suspended']);
export const sessionStatusEnum = pgEnum('session_status', ['active', 'expired', 'revoked']);

// Marketplace Operations Admin Enums
export const productStatusEnum = pgEnum('product_status', ['draft', 'pending_approval', 'active', 'inactive', 'rejected', 'suspended']);
export const productQualityEnum = pgEnum('product_quality', ['poor', 'average', 'good', 'excellent']);
export const sellerTierEnum = pgEnum('seller_tier', ['basic', 'verified', 'premium', 'enterprise']);
export const adminActionEnum = pgEnum('admin_action', ['approved', 'rejected', 'suspended', 'activated', 'verified']);
export const marketplaceEventEnum = pgEnum('marketplace_event', ['product_created', 'product_approved', 'seller_verified', 'order_disputed', 'payout_issued']);
export const moderationStatusEnum = pgEnum('moderation_status', ['pending', 'approved', 'rejected', 'flagged', 'under_review']);

// Seller Registry System Enums
export const sellerRegistryLevelEnum = pgEnum('seller_registry_level', ['basic', 'verified', 'premium']);
export const registryStatusEnum = pgEnum('registry_status', ['active', 'pending', 'suspended', 'expired']);
export const upgradeStatusEnum = pgEnum('upgrade_status', ['pending', 'approved', 'rejected', 'processing']);

// Ambassador Seller Recruitment System Enums
export const leadStatusEnum = pgEnum('lead_status', ['new', 'contacted', 'interested', 'onboarding', 'converted', 'lost']);
export const assistanceTypeEnum = pgEnum('assistance_type', ['phone_call', 'whatsapp_message', 'sms', 'in_person_visit', 'technical_support']);
export const commissionStatusEnum = pgEnum('commission_status', ['pending', 'confirmed', 'paid', 'disputed']);
export const commissionEventEnum = pgEnum('commission_event', ['lead_conversion', 'first_sale', 'monthly_retention', 'tier_upgrade']);

// Enhanced Ambassador System Enums for Premium Experience
export const taskPriorityEnum = pgEnum('task_priority', ['critical', 'high', 'medium', 'low']);
export const taskStatusEnum = pgEnum('task_status', ['pending', 'in_progress', 'completed', 'cancelled', 'overdue']);
export const taskTypeEnum = pgEnum('task_type', ['seller_health_check', 'intervention_call', 'onboarding_follow_up', 'rating_recovery', 'territory_visit', 'lead_conversion']);
export const sellerHealthStatusEnum = pgEnum('seller_health_status', ['excellent', 'good', 'at_risk', 'critical']);
export const interventionTypeEnum = pgEnum('intervention_type', ['phone_call', 'whatsapp_chat', 'in_person_visit', 'email_follow_up', 'sms_check_in']);
export const outcomeStatusEnum = pgEnum('outcome_status', ['successful', 'partial', 'failed', 'needs_follow_up']);
export const leadSourceEnum = pgEnum('lead_source', ['referral', 'cold_outreach', 'social_media', 'market_visit', 'word_of_mouth', 'ai_generated']);
export const commissionTypeEnum = pgEnum('commission_type', ['recruitment', 'retention', 'growth', 'performance_bonus', 'tier_upgrade']);
export const payoutMethodEnum = pgEnum('payout_method', ['mtn_momo', 'vodafone_cash', 'airteltigo_money', 'bank_transfer']);

// Platform Configuration Table for Admin Controls
export const platformConfig = pgTable("platform_config", {
  id: serial("id").primaryKey(),
  configKey: varchar("config_key", { length: 100 }).unique().notNull(),
  configValue: text("config_value").notNull(),
  description: text("description"),
  updatedBy: integer("updated_by").references(() => users.id),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// PHASE 1: SELLER ORGANIZATION MULTI-USER TABLES
// Seller Organizations - for businesses with multiple staff (restaurants, shops, etc.)
export const sellerOrganizations = pgTable("seller_organizations", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  businessType: businessTypeEnum("business_type").notNull(),
  primaryOwnerId: integer("primary_owner_id").notNull().references(() => users.id),
  ghanaCardNumber: varchar("ghana_card_number", { length: 50 }),
  businessLocation: text("business_location"),
  phoneNumber: varchar("phone_number", { length: 20 }).notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  primaryOwnerIdx: index("seller_org_owner_idx").on(table.primaryOwnerId),
  phoneIdx: index("seller_org_phone_idx").on(table.phoneNumber),
}));

// Organization Staff Memberships - who can access which organizations
export const sellerOrgMemberships = pgTable("seller_org_memberships", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => sellerOrganizations.id, { onDelete: 'cascade' }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  role: sellerOrgRoleEnum("role").notNull(),
  isActive: boolean("is_active").default(true),
  invitedBy: integer("invited_by").references(() => users.id),
  joinedAt: timestamp("joined_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  orgUserIdx: uniqueIndex("seller_org_membership_unique").on(table.organizationId, table.userId),
  userIdx: index("seller_org_membership_user_idx").on(table.userId),
}));

// Device Sessions - for tracking concurrent device usage
export const deviceSessions = pgTable("device_sessions", {
  id: serial("id").primaryKey(),
  deviceId: varchar("device_id", { length: 100 }).notNull(), // UUID from client
  organizationId: integer("organization_id").notNull().references(() => sellerOrganizations.id, { onDelete: 'cascade' }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  deviceName: varchar("device_name", { length: 100 }), // "John's Phone", "Register 1"
  registerId: varchar("register_id", { length: 50 }), // Optional logical register ID
  status: deviceStatusEnum("status").default('active'),
  lastActiveAt: timestamp("last_active_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  deviceIdIdx: uniqueIndex("device_session_device_idx").on(table.deviceId),
  orgDeviceIdx: index("device_session_org_idx").on(table.organizationId, table.deviceId),
  userIdx: index("device_session_user_idx").on(table.userId),
}));

// ==================================================================================
// PHASE 2: FOUNDATION & GOVERNANCE - COMPREHENSIVE ADMIN COMMAND CENTER
// Salesforce-style metadata-driven governance for all 70+ Empawa systems
// ==================================================================================

// FOUNDATION & GOVERNANCE Tables

// Tenant Configuration Management (MISSED BEFORE)
export const tenantConfigurations = pgTable("tenant_configurations", {
  id: serial("id").primaryKey(),
  tenantId: varchar("tenant_id", { length: 50 }).notNull(),
  configurationKey: varchar("configuration_key", { length: 100 }).notNull(),
  configurationValue: jsonb("configuration_value").notNull(),
  configType: varchar("config_type", { length: 50 }).notNull(),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdBy: integer("created_by").notNull(),
  updatedBy: integer("updated_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  tenantConfigIdx: index("tenant_config_idx").on(table.tenantId, table.configurationKey),
}));

// Smart Coordination Service (MISSED BEFORE)
export const smartCoordinationRules = pgTable("smart_coordination_rules", {
  id: serial("id").primaryKey(),
  ruleName: varchar("rule_name", { length: 100 }).notNull(),
  ruleType: varchar("rule_type", { length: 50 }).notNull(),
  triggerConditions: jsonb("trigger_conditions").notNull(),
  actionDefinition: jsonb("action_definition").notNull(),
  priority: integer("priority").default(0),
  isActive: boolean("is_active").default(true),
  tenantId: varchar("tenant_id", { length: 50 }).notNull(),
  createdBy: integer("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Operations Governance (MISSED BEFORE)
export const operationsGovernancePolicies = pgTable("operations_governance_policies", {
  id: serial("id").primaryKey(),
  policyName: varchar("policy_name", { length: 100 }).notNull(),
  policyType: varchar("policy_type", { length: 50 }).notNull(),
  scope: varchar("scope", { length: 50 }).notNull(),
  policyDefinition: jsonb("policy_definition").notNull(),
  enforcementLevel: varchar("enforcement_level", { length: 20 }).default('warning'),
  isActive: boolean("is_active").default(true),
  tenantId: varchar("tenant_id", { length: 50 }).notNull(),
  createdBy: integer("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User & Permission Management
export const userPermissions = pgTable("user_permissions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  permissionKey: varchar("permission_key", { length: 100 }).notNull(),
  scope: varchar("scope", { length: 50 }).notNull(),
  scopeValue: varchar("scope_value", { length: 100 }),
  grantedBy: integer("granted_by").notNull(),
  grantedAt: timestamp("granted_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
  isActive: boolean("is_active").default(true),
}, (table) => ({
  userPermissionIdx: index("user_permission_idx").on(table.userId, table.permissionKey),
}));

export const rolePermissions = pgTable("role_permissions", {
  id: serial("id").primaryKey(),
  roleName: varchar("role_name", { length: 50 }).notNull(),
  permissionKey: varchar("permission_key", { length: 100 }).notNull(),
  scope: varchar("scope", { length: 50 }).notNull(),
  tenantId: varchar("tenant_id", { length: 50 }).notNull(),
  createdBy: integer("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  rolePermissionIdx: index("role_permission_idx").on(table.roleName, table.permissionKey),
}));

// ==================================================================================
// COMPREHENSIVE ADMIN COMMAND CENTER - 100% SYSTEM COVERAGE
// Salesforce-style metadata-driven governance for all 70+ Empawa systems
// ==================================================================================

// Admin Capability Catalog Enums
export const capabilityDomainEnum = pgEnum('capability_domain', [
  'auth', 'commerce', 'intelligence', 'communication', 'social', 'enterprise', 
  'logistics', 'payments', 'messaging', 'data_ingestion', 'quality', 'api_management',
  'seller_registry', 'kyc', 'disputes', 'notifications', 'referrals', 'promotions',
  'market_intelligence', 'mobile_app', 'compliance', 'audit', 'pricing', 'analytics'
]);

export const capabilityTypeEnum = pgEnum('capability_type', ['route', 'service', 'component', 'feature', 'integration']);
export const capabilityStatusEnum = pgEnum('capability_status', ['active', 'deprecated', 'beta', 'disabled']);
export const permissionScopeEnum = pgEnum('permission_scope', ['global', 'tenant', 'user', 'role', 'channel', 'geography']);
export const policyEffectEnum = pgEnum('policy_effect', ['allow', 'deny']);
export const subscriptionPlanEnum = pgEnum('subscription_plan', ['free', 'basic', 'pro', 'enterprise', 'custom']);
export const featureBundleTypeEnum = pgEnum('feature_bundle_type', ['core', 'addon', 'enterprise', 'regional']);
export const usageMeterTypeEnum = pgEnum('usage_meter_type', ['api_calls', 'sms_messages', 'whatsapp_messages', 'voice_minutes', 'storage_gb', 'users', 'transactions']);
export const auditSeverityEnum = pgEnum('audit_severity', ['low', 'medium', 'high', 'critical']);

// Mobile App Release Management Admin Enums
export const mobileAppPlatformEnum = pgEnum('mobile_app_platform', ['ios', 'android', 'web', 'all']);
export const featureFlagRolloutTypeEnum = pgEnum('feature_flag_rollout_type', ['immediate', 'gradual', 'targeted', 'scheduled']);
export const featureFlagStatusEnum = pgEnum('feature_flag_status', ['draft', 'active', 'paused', 'archived', 'rollback']);
export const appReleaseChannelEnum = pgEnum('app_release_channel', ['development', 'staging', 'beta', 'production']);
export const appReleaseStatusEnum = pgEnum('app_release_status', ['draft', 'testing', 'approved', 'released', 'rolled_back']);
export const mobileConfigTypeEnum = pgEnum('mobile_config_type', ['string', 'number', 'boolean', 'json', 'color', 'url']);
export const mobileConfigScopeEnum = pgEnum('mobile_config_scope', ['global', 'platform', 'version', 'user_segment']);
export const mobileAppAuditActionEnum = pgEnum('mobile_app_audit_action', ['feature_flag_toggled', 'release_deployed', 'config_updated', 'version_forced', 'rollback_initiated', 'emergency_stop']);
export const emergencyControlTypeEnum = pgEnum('emergency_control_type', ['kill_switch', 'forced_update', 'maintenance_mode', 'feature_rollback']);
export const rolloutTargetTypeEnum = pgEnum('rollout_target_type', ['percentage', 'user_list', 'region', 'device_type', 'app_version']);

// Account Management Enums
export const accountActionEnum = pgEnum('account_action', ['password_change', 'privacy_update', 'data_export_request', 'account_deletion_request', 'profile_visibility_change', 'communication_preference_change']);
export const accountPreferenceTypeEnum = pgEnum('account_preference_type', ['privacy', 'communication', 'data_export', 'profile_visibility', 'marketing_consent']);
export const privacyLevelEnum = pgEnum('privacy_level', ['public', 'followers_only', 'private']);
export const communicationChannelPreferenceEnum = pgEnum('communication_channel_preference', ['sms', 'whatsapp', 'email', 'push_notification', 'none']);

// Data Ingestion & Quality Governance Admin Enums
export const ingestionConfigKeyEnum = pgEnum('ingestion_config_key', [
  'quality_threshold_minimum', 'quality_threshold_review', 'quality_threshold_reject',
  'anomaly_detection_enabled', 'consensus_engine_enabled', 'auto_approval_enabled',
  'rate_limit_per_minute', 'rate_limit_per_hour', 'rate_limit_per_day',
  'retention_days_processed', 'retention_days_quarantined', 'retention_days_rejected',
  'alert_threshold_critical', 'alert_threshold_warning', 'batch_processing_size'
]);

// Coverage Validation Admin Governance Enums
export const coverageValidationConfigKeyEnum = pgEnum('coverage_validation_config_key', [
  'minimum_test_coverage_percentage', 'minimum_branch_coverage_percentage', 'minimum_function_coverage_percentage',
  'coverage_report_enabled', 'coverage_enforcement_enabled', 'coverage_quality_gate_enabled',
  'automated_validation_enabled', 'ci_check_enforcement_enabled', 'qa_workflow_enabled',
  'coverage_alert_threshold_warning', 'coverage_alert_threshold_critical', 'coverage_trend_monitoring_enabled',
  'test_execution_timeout_minutes', 'test_retry_attempts', 'test_parallel_execution_enabled'
]);

export const coverageAnalysisStatusEnum = pgEnum('coverage_analysis_status', ['pending', 'in_progress', 'completed', 'failed', 'cancelled']);

export const validationRuleStatusEnum = pgEnum('validation_rule_status', ['active', 'inactive', 'testing', 'deprecated']);

export const ciCheckStatusEnum = pgEnum('ci_check_status', ['enabled', 'disabled', 'bypassed', 'maintenance']);

export const qaWorkflowStatusEnum = pgEnum('qa_workflow_status', ['active', 'paused', 'under_review', 'archived']);

export const coverageValidationAuditActionEnum = pgEnum('coverage_validation_audit_action', [
  'config_updated', 'coverage_analysis_completed', 'validation_rule_created', 'validation_rule_updated',
  'ci_check_bypassed', 'qa_workflow_approved', 'coverage_threshold_changed', 'automation_toggled',
  'emergency_override', 'quality_gate_modified', 'test_execution_forced', 'coverage_report_generated'
]);
export const qualityReviewStatusEnum = pgEnum('quality_review_status', ['pending', 'in_review', 'approved', 'rejected', 'escalated', 'auto_resolved']);
export const qualityReviewDecisionEnum = pgEnum('quality_review_decision', ['approve', 'reject', 'quarantine', 'request_more_data', 'escalate']);
export const adminApiKeyPermissionEnum = pgEnum('admin_api_key_permission', ['read', 'write', 'delete', 'admin', 'billing', 'analytics']);
export const apiKeyAdminActionEnum = pgEnum('api_key_admin_action', ['created', 'activated', 'deactivated', 'permissions_updated', 'limits_updated', 'deleted', 'billing_updated']);
export const sourceValidationRuleTypeEnum = pgEnum('source_validation_rule_type', ['geo_bounds', 'price_range', 'collector_reputation', 'time_window', 'product_category', 'market_hours']);
export const validationRuleActionEnum = pgEnum('validation_rule_action', ['allow', 'flag', 'quarantine', 'reject', 'require_review']);
export const ingestionAuditActionEnum = pgEnum('ingestion_audit_action', [
  'config_updated', 'quality_review_completed', 'anomaly_approved', 'anomaly_rejected',
  'api_key_created', 'api_key_revoked', 'validation_rule_added', 'validation_rule_updated',
  'bulk_approval', 'bulk_rejection', 'threshold_changed', 'system_override'
]);

// Reference Campaign Management Enums (using comprehensive definitions from Promotions & Campaigns section)
export const incentiveTypeEnum = pgEnum('incentive_type', ['discount', 'cashback', 'product', 'credit', 'loyalty_points']);
export const campaignTriggerEnum = pgEnum('campaign_trigger', ['manual', 'scheduled', 'event_based', 'behavior_based']);
export const campaignTargetingTypeEnum = pgEnum('campaign_targeting_type', ['all_users', 'segment', 'individual', 'location', 'behavioral']);

// Campaign & Promotion Enums (moved here to avoid forward reference issues)
export const campaignTypeEnum = pgEnum('campaign_type', ['promotional', 'educational', 'seasonal', 'flash_sale', 'loyalty', 'referral', 'brand_awareness', 'product_launch', 'retention', 'acquisition']);
export const campaignStatusEnum = pgEnum('campaign_status', ['draft', 'scheduled', 'active', 'paused', 'completed', 'cancelled', 'archived']);
export const campaignChannelEnum = pgEnum('campaign_channel', ['sms', 'whatsapp', 'email', 'push_notification', 'in_app', 'social_media', 'website_banner', 'ambassador_network']);
export const campaignPriorityEnum = pgEnum('campaign_priority', ['low', 'medium', 'high', 'urgent']);

export const promotionTypeEnum = pgEnum('promotion_type', ['percentage_discount', 'fixed_amount_discount', 'buy_one_get_one', 'quantity_discount', 'free_shipping', 'cashback', 'loyalty_points', 'bundle_deal']);
export const promotionStatusEnum = pgEnum('promotion_status', ['draft', 'scheduled', 'active', 'paused', 'expired', 'cancelled']);
export const promotionScopeEnum = pgEnum('promotion_scope', ['site_wide', 'category_specific', 'product_specific', 'seller_specific', 'user_segment', 'first_time_buyers', 'loyalty_members']);

// Multi-Channel Operations Center Enums
export const messageTemplateTypeEnum = pgEnum('message_template_type', ['promotional', 'transactional', 'notification', 'reference_code', 'alert', 'reminder']);
export const messageTemplateChannelEnum = pgEnum('message_template_channel', ['sms', 'whatsapp', 'voice', 'ussd', 'email', 'push']);
export const templateStatusEnum = pgEnum('template_status', ['draft', 'active', 'paused', 'archived']);
export const messagingProviderTypeEnum = pgEnum('messaging_provider_type', ['sms', 'whatsapp', 'voice', 'ussd', 'email']);
export const providerStatusEnum = pgEnum('provider_status', ['active', 'inactive', 'maintenance', 'suspended']);
export const messagingProviderEnum = pgEnum('messaging_provider', ['mnotify', 'arkesel', 'hubtel', 'twilio', 'whatsapp_business', 'africas_talking', 'clickatell']);
export const dndStatusEnum = pgEnum('dnd_status', ['active', 'expired', 'revoked']);
export const dndSourceEnum = pgEnum('dnd_source', ['user_request', 'regulatory', 'system', 'complaint']);
export const messageDeliveryStatusEnum = pgEnum('message_delivery_status', ['queued', 'sent', 'delivered', 'failed', 'expired', 'bounced']);
export const messageFailureReasonEnum = pgEnum('message_failure_reason', ['invalid_number', 'network_error', 'provider_error', 'blocked', 'dnd_violation', 'rate_limit', 'insufficient_credit']);
export const channelMetricTypeEnum = pgEnum('channel_metric_type', ['delivery_rate', 'success_rate', 'cost_per_message', 'engagement_rate', 'response_time']);
export const campaignExecutionStatusEnum = pgEnum('campaign_execution_status', ['scheduled', 'running', 'paused', 'completed', 'failed', 'cancelled']);

// ==================================================================================
// COMPLIANCE & AUDIT ADMIN GOVERNANCE ENUMS
// Comprehensive compliance management for Ghana regulatory requirements
// ==================================================================================

// Compliance Admin Configuration Enums
export const complianceConfigTypeEnum = pgEnum('compliance_config_type', [
  'dnd_settings', 'audit_retention', 'regulatory_reporting', 'data_privacy', 
  'dispute_escalation', 'violation_thresholds', 'alert_policies', 'export_controls'
]);

export const complianceStatusEnum = pgEnum('compliance_status', ['compliant', 'warning', 'violation', 'under_review', 'remediated']);

export const regulatoryAuthorityEnum = pgEnum('regulatory_authority', [
  'bog', 'nca', 'data_protection_commission', 'ministry_of_finance', 
  'ministry_of_agriculture', 'bank_of_ghana', 'ghana_revenue_authority'
]);

export const reportingFrequencyEnum = pgEnum('reporting_frequency', ['daily', 'weekly', 'monthly', 'quarterly', 'annual', 'on_demand']);

export const reportingStatusEnum = pgEnum('reporting_status', ['pending', 'generated', 'submitted', 'acknowledged', 'rejected', 'overdue']);

export const dataRetentionPolicyTypeEnum = pgEnum('data_retention_policy_type', [
  'user_data', 'transaction_data', 'communication_logs', 'audit_logs', 
  'compliance_records', 'financial_data', 'kyc_documents'
]);

export const retentionActionEnum = pgEnum('retention_action', ['archive', 'delete', 'anonymize', 'encrypt', 'migrate']);

export const complianceAuditActionEnum = pgEnum('compliance_audit_action', [
  'policy_created', 'policy_updated', 'policy_deleted', 'audit_log_exported', 
  'report_generated', 'violation_recorded', 'remediation_applied', 'alert_triggered',
  'retention_executed', 'compliance_review', 'regulator_submission', 'emergency_override'
]);

export const violationSeverityEnum = pgEnum('violation_severity', ['low', 'medium', 'high', 'critical', 'regulatory']);

export const disputeEscalationLevelEnum = pgEnum('dispute_escalation_level', ['auto_resolve', 'level_1', 'level_2', 'level_3', 'regulatory']);

export const complianceAlertTypeEnum = pgEnum('compliance_alert_type', [
  'dnd_violation', 'audit_failure', 'retention_due', 'report_overdue', 
  'threshold_exceeded', 'regulatory_deadline', 'data_breach', 'system_anomaly'
]);

// Master Capability Registry - Auto-discovery of all system components
export const systemCapabilities = pgTable("system_capabilities", {
  id: varchar("id", { length: 100 }).primaryKey(), // e.g., "sms_reference_campaigns"
  domain: capabilityDomainEnum("domain").notNull(),
  type: capabilityTypeEnum("type").notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  
  // Technical Discovery
  routePatterns: jsonb("route_patterns").default(sql`'[]'::jsonb`), // ["/api/sms/reference/*", "/api/messaging/sms/*"]
  serviceClass: varchar("service_class", { length: 200 }), // "SmsReferenceCodeService"
  componentPaths: jsonb("component_paths").default(sql`'[]'::jsonb`), // Frontend component files
  dependencies: jsonb("dependencies").default(sql`'[]'::jsonb`), // Other capabilities this depends on
  
  // Access Control
  requiredScopes: jsonb("required_scopes").default(sql`'[]'::jsonb`), // ["tenant:messaging", "role:admin"]
  channels: jsonb("channels").default(sql`'[]'::jsonb`), // ["SMS", "WhatsApp", "Voice", "USSD"]
  regions: jsonb("regions").default(sql`'[]'::jsonb`), // ["ghana", "nigeria"] or empty for global
  
  // Operational
  status: capabilityStatusEnum("status").default('active'),
  owner: varchar("owner", { length: 100 }), // Team/person responsible
  healthCheckUrl: varchar("health_check_url", { length: 500 }),
  runbookUrl: varchar("runbook_url", { length: 500 }),
  
  // Metadata
  version: varchar("version", { length: 20 }).default('1.0.0'),
  tags: jsonb("tags").default(sql`'[]'::jsonb`), // ["ghana_specific", "multi_channel", "revenue_critical"]
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_capabilities_domain").on(table.domain),
  index("idx_capabilities_type").on(table.type),
  index("idx_capabilities_status").on(table.status),
]);

// Feature Definition and Bundling System
export const systemFeatures = pgTable("system_features", {
  id: varchar("id", { length: 100 }).primaryKey(), // e.g., "reference_code_campaigns"
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  
  // Feature Classification
  domain: capabilityDomainEnum("domain").notNull(),
  bundleType: featureBundleTypeEnum("bundle_type").default('core'),
  isEnterprise: boolean("is_enterprise").default(false),
  isRegional: boolean("is_regional").default(false), // Ghana-specific features
  
  // Capabilities Required
  requiredCapabilities: jsonb("required_capabilities").default(sql`'[]'::jsonb`), // Array of capability IDs
  
  // Configuration
  defaultConfig: jsonb("default_config").default(sql`'{}'::jsonb`),
  configSchema: jsonb("config_schema").default(sql`'{}'::jsonb`), // JSON Schema for validation
  
  // Limits and Quotas
  defaultLimits: jsonb("default_limits").default(sql`'{}'::jsonb`), // {"daily_sms": 100, "monthly_api_calls": 1000}
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_features_domain").on(table.domain),
  index("idx_features_bundle_type").on(table.bundleType),
  index("idx_features_enterprise").on(table.isEnterprise),
]);

// Subscription Plans and Feature Bundles
export const subscriptionPlans = pgTable("subscription_plans", {
  id: varchar("id", { length: 50 }).primaryKey(), // e.g., "ghana_seller_pro"
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  
  // Plan Details
  planType: subscriptionPlanEnum("plan_type").notNull(),
  isActive: boolean("is_active").default(true),
  isPublic: boolean("is_public").default(true), // Can customers self-select?
  
  // Pricing
  monthlyPrice: decimal("monthly_price", { precision: 10, scale: 2 }).default('0'),
  yearlyPrice: decimal("yearly_price", { precision: 10, scale: 2 }),
  currency: varchar("currency", { length: 3 }).default('GHS'),
  
  // Feature Access
  includedFeatures: jsonb("included_features").default(sql`'[]'::jsonb`), // Array of feature IDs
  featureLimits: jsonb("feature_limits").default(sql`'{}'::jsonb`), // Override default limits
  usageQuotas: jsonb("usage_quotas").default(sql`'{}'::jsonb`), // Monthly quotas per meter type
  
  // Target Market
  targetRegions: jsonb("target_regions").default(sql`'["ghana"]'::jsonb`),
  targetSegments: jsonb("target_segments").default(sql`'[]'::jsonb`), // ["micro_sellers", "sme", "enterprise"]
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_plans_type").on(table.planType),
  index("idx_plans_active").on(table.isActive),
]);

// Tenant Feature Entitlements - What each customer can access
export const tenantEntitlements = pgTable("tenant_entitlements", {
  id: serial("id").primaryKey(),
  tenantId: varchar("tenant_id", { length: 100 }).notNull(), // From TenantConfigurationManager
  
  // Plan Assignment
  planId: varchar("plan_id", { length: 50 }).references(() => subscriptionPlans.id),
  customFeatures: jsonb("custom_features").default(sql`'[]'::jsonb`), // Additional features beyond plan
  customLimits: jsonb("custom_limits").default(sql`'{}'::jsonb`), // Custom overrides
  
  // Status
  isActive: boolean("is_active").default(true),
  activatedAt: timestamp("activated_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
  
  // Usage Tracking
  currentUsage: jsonb("current_usage").default(sql`'{}'::jsonb`), // Current month usage counters
  lastResetAt: timestamp("last_reset_at").defaultNow(),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_entitlements_tenant").on(table.tenantId),
  index("idx_entitlements_plan").on(table.planId),
  index("idx_entitlements_active").on(table.isActive),
]);

// User Permission Sets - Role-based access control
export const userPermissionSets = pgTable("user_permission_sets", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  tenantId: varchar("tenant_id", { length: 100 }), // Tenant-scoped permissions
  
  // Permission Assignment
  roles: jsonb("roles").default(sql`'[]'::jsonb`), // ["admin", "seller_manager", "api_user"]
  capabilities: jsonb("capabilities").default(sql`'[]'::jsonb`), // Direct capability grants
  restrictions: jsonb("restrictions").default(sql`'{}'::jsonb`), // Specific denials or limits
  
  // Scope
  scope: permissionScopeEnum("scope").default('user'),
  scopeValues: jsonb("scope_values").default(sql`'[]'::jsonb`), // Specific tenants, channels, etc.
  
  // Lifecycle
  isActive: boolean("is_active").default(true),
  expiresAt: timestamp("expires_at"),
  grantedBy: integer("granted_by").references(() => users.id),
  grantedAt: timestamp("granted_at").defaultNow(),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_permission_sets_user").on(table.userId),
  index("idx_permission_sets_tenant").on(table.tenantId),
  index("idx_permission_sets_active").on(table.isActive),
]);

// Usage Meters - Track consumption across all systems
export const usageMeters = pgTable("usage_meters", {
  id: serial("id").primaryKey(),
  tenantId: varchar("tenant_id", { length: 100 }).notNull(),
  meterType: usageMeterTypeEnum("meter_type").notNull(),
  
  // Consumption
  currentCount: integer("current_count").default(0),
  dailyCount: integer("daily_count").default(0),
  monthlyCount: integer("monthly_count").default(0),
  
  // Limits
  dailyLimit: integer("daily_limit"),
  monthlyLimit: integer("monthly_limit"),
  hardLimit: boolean("hard_limit").default(true), // Block when exceeded?
  
  // Reset Tracking
  lastDailyReset: timestamp("last_daily_reset").defaultNow(),
  lastMonthlyReset: timestamp("last_monthly_reset").defaultNow(),
  
  // Metadata
  tags: jsonb("tags").default(sql`'{}'::jsonb`), // Additional context
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_usage_meters_tenant_type").on(table.tenantId, table.meterType),
  index("idx_usage_meters_daily_reset").on(table.lastDailyReset),
  index("idx_usage_meters_monthly_reset").on(table.lastMonthlyReset),
]);

// Unified Audit Log - Track all admin and system actions
export const adminAuditLog = pgTable("admin_audit_log", {
  id: serial("id").primaryKey(),
  
  // Context
  tenantId: varchar("tenant_id", { length: 100 }),
  userId: integer("user_id").references(() => users.id),
  sessionId: varchar("session_id", { length: 200 }),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  
  // Action Details
  action: auditActionEnum("action").notNull(),
  resource: varchar("resource", { length: 200 }).notNull(), // "tenant", "feature", "user", etc.
  resourceId: varchar("resource_id", { length: 200 }),
  capability: varchar("capability", { length: 100 }), // Which system capability
  
  // Change Tracking
  oldValues: jsonb("old_values").default(sql`'{}'::jsonb`),
  newValues: jsonb("new_values").default(sql`'{}'::jsonb`),
  
  // Classification
  severity: auditSeverityEnum("severity").default('medium'),
  tags: jsonb("tags").default(sql`'[]'::jsonb`),
  
  // Result
  success: boolean("success").default(true),
  errorMessage: text("error_message"),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_audit_tenant_time").on(table.tenantId, table.createdAt),
  index("idx_audit_user_time").on(table.userId, table.createdAt),
  index("idx_audit_action").on(table.action),
  index("idx_audit_resource").on(table.resource),
  index("idx_audit_capability").on(table.capability),
  index("idx_audit_severity").on(table.severity),
]);

// ==================================================================================
// REFERENCE CAMPAIGNS & PROMOTIONS MANAGEMENT SYSTEM
// Comprehensive multi-channel campaign governance across SMS/WhatsApp/Voice/USSD
// ==================================================================================

// Master Reference Campaigns Table
export const referenceCampaigns = pgTable("reference_campaigns", {
  id: varchar("id", { length: 100 }).primaryKey(), // e.g., "campaign_harvest_2025_q1"
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  
  // Campaign Classification
  type: campaignTypeEnum("type").notNull().default('promotional'),
  status: campaignStatusEnum("status").notNull().default('draft'),
  trigger: campaignTriggerEnum("trigger").notNull().default('manual'),
  
  // Multi-Channel Configuration
  channels: jsonb("channels").notNull().default(sql`'["SMS"]'::jsonb`), // Array of campaignChannelEnum values
  targetingType: campaignTargetingTypeEnum("targeting_type").default('all_users'),
  targetCriteria: jsonb("target_criteria").default(sql`'{}'::jsonb`), // Segmentation rules
  
  // Message Templates by Channel
  smsTemplate: text("sms_template"),
  whatsappTemplate: text("whatsapp_template"), 
  voiceTemplate: text("voice_template"),
  ussdTemplate: text("ussd_template"),
  emailTemplate: text("email_template"),
  
  // Reference Code Configuration
  codePrefix: varchar("code_prefix", { length: 10 }).notNull().default('REF'),
  codeLength: integer("code_length").notNull().default(8),
  codePattern: varchar("code_pattern", { length: 50 }).default('ALPHANUMERIC'), // NUMERIC, ALPHA, ALPHANUMERIC
  
  // Incentive Configuration
  incentiveType: incentiveTypeEnum("incentive_type").notNull().default('discount'),
  incentiveValue: decimal("incentive_value", { precision: 10, scale: 2 }).notNull().default('0'),
  incentiveDescription: varchar("incentive_description", { length: 200 }),
  maxRedemptions: integer("max_redemptions").default(1),
  
  // Scheduling & Lifecycle
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"),
  expiryDays: integer("expiry_days").notNull().default(30),
  timezone: varchar("timezone", { length: 50 }).default('Africa/Accra'),
  
  // Operational Controls
  dailyLimit: integer("daily_limit").default(1000),
  totalLimit: integer("total_limit"),
  isActive: boolean("is_active").default(true),
  
  // Metadata & Ownership
  createdBy: integer("created_by").notNull(),
  tenantId: varchar("tenant_id", { length: 100 }),
  tags: jsonb("tags").default(sql`'[]'::jsonb`),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_campaigns_status").on(table.status),
  index("idx_campaigns_type").on(table.type),
  index("idx_campaigns_tenant").on(table.tenantId),
  index("idx_campaigns_created_by").on(table.createdBy),
  index("idx_campaigns_start_date").on(table.startDate),
  index("idx_campaigns_active").on(table.isActive),
]);

// Campaign Executions - Track individual campaign runs and deliveries
export const campaignExecutions = pgTable("campaign_executions", {
  id: varchar("id", { length: 100 }).primaryKey(),
  campaignId: varchar("campaign_id", { length: 100 }).notNull().references(() => referenceCampaigns.id, { onDelete: 'cascade' }),
  
  // Execution Details
  channel: campaignChannelEnum("channel").notNull(),
  executionType: varchar("execution_type", { length: 50 }).notNull(), // 'scheduled', 'manual', 'trigger_based'
  status: varchar("status", { length: 50 }).notNull().default('queued'), // 'queued', 'processing', 'completed', 'failed'
  
  // Target Audience
  totalTargets: integer("total_targets").notNull().default(0),
  targetSegment: jsonb("target_segment").default(sql`'{}'::jsonb`),
  targetUsers: jsonb("target_users").default(sql`'[]'::jsonb`), // Array of user IDs for individual targeting
  
  // Delivery Metrics
  messagesSent: integer("messages_sent").default(0),
  messagesDelivered: integer("messages_delivered").default(0),
  messagesFailed: integer("messages_failed").default(0),
  messagesClicked: integer("messages_clicked").default(0),
  messagesReplied: integer("messages_replied").default(0),
  
  // Reference Code Generation
  codesGenerated: integer("codes_generated").default(0),
  codesRedeemed: integer("codes_redeemed").default(0),
  
  // Financial Tracking
  totalSpent: decimal("total_spent", { precision: 10, scale: 2 }).default('0'),
  revenueGenerated: decimal("revenue_generated", { precision: 10, scale: 2 }).default('0'),
  
  // Execution Timeline
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  
  // Error Handling
  errorDetails: text("error_details"),
  retryCount: integer("retry_count").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_executions_campaign").on(table.campaignId),
  index("idx_executions_channel").on(table.channel),
  index("idx_executions_status").on(table.status),
  index("idx_executions_started").on(table.startedAt),
]);

// Channel Performance Metrics - Real-time performance tracking per channel
export const campaignChannelMetrics = pgTable("campaign_channel_metrics", {
  id: serial("id").primaryKey(),
  campaignId: varchar("campaign_id", { length: 100 }).notNull().references(() => referenceCampaigns.id, { onDelete: 'cascade' }),
  executionId: varchar("execution_id", { length: 100 }).references(() => campaignExecutions.id),
  
  // Channel & Time
  channel: campaignChannelEnum("channel").notNull(),
  date: date("date").notNull(),
  hour: integer("hour"), // 0-23 for hourly metrics
  
  // Delivery Metrics
  sent: integer("sent").default(0),
  delivered: integer("delivered").default(0),
  failed: integer("failed").default(0),
  bounced: integer("bounced").default(0),
  
  // Engagement Metrics  
  opened: integer("opened").default(0),
  clicked: integer("clicked").default(0),
  replied: integer("replied").default(0),
  forwarded: integer("forwarded").default(0),
  
  // Reference Code Metrics
  codesShared: integer("codes_shared").default(0),
  codesRedeemed: integer("codes_redeemed").default(0),
  redemptionValue: decimal("redemption_value", { precision: 10, scale: 2 }).default('0'),
  
  // Cost & Revenue
  channelCost: decimal("channel_cost", { precision: 8, scale: 4 }).default('0'), // Cost per message
  revenueGenerated: decimal("revenue_generated", { precision: 10, scale: 2 }).default('0'),
  
  // Performance Indicators
  deliveryRate: decimal("delivery_rate", { precision: 5, scale: 4 }).default('0'), // delivered/sent
  engagementRate: decimal("engagement_rate", { precision: 5, scale: 4 }).default('0'), // clicked/delivered
  conversionRate: decimal("conversion_rate", { precision: 5, scale: 4 }).default('0'), // redeemed/delivered
  roi: decimal("roi", { precision: 8, scale: 4 }).default('0'), // (revenue-cost)/cost
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_metrics_campaign").on(table.campaignId),
  index("idx_metrics_channel").on(table.channel),
  index("idx_metrics_date").on(table.date),
  uniqueIndex("idx_metrics_unique").on(table.campaignId, table.channel, table.date, table.hour),
]);

// Reference Campaign Analytics Aggregation - Pre-computed analytics for dashboard performance
export const referenceCampaignAnalytics = pgTable("reference_campaign_analytics", {
  id: serial("id").primaryKey(),
  campaignId: varchar("campaign_id", { length: 100 }).references(() => referenceCampaigns.id, { onDelete: 'cascade' }),
  
  // Time Dimension
  periodType: varchar("period_type", { length: 20 }).notNull(), // 'hourly', 'daily', 'weekly', 'monthly'
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  
  // Aggregated Metrics
  totalSent: integer("total_sent").default(0),
  totalDelivered: integer("total_delivered").default(0),
  totalClicked: integer("total_clicked").default(0),
  totalRedeemed: integer("total_redeemed").default(0),
  totalRevenue: decimal("total_revenue", { precision: 12, scale: 2 }).default('0'),
  totalCost: decimal("total_cost", { precision: 10, scale: 2 }).default('0'),
  
  // Channel Breakdown
  smsMetrics: jsonb("sms_metrics").default(sql`'{}'::jsonb`),
  whatsappMetrics: jsonb("whatsapp_metrics").default(sql`'{}'::jsonb`),
  voiceMetrics: jsonb("voice_metrics").default(sql`'{}'::jsonb`),
  ussdMetrics: jsonb("ussd_metrics").default(sql`'{}'::jsonb`),
  
  // Performance Indicators
  overallDeliveryRate: decimal("overall_delivery_rate", { precision: 5, scale: 4 }).default('0'),
  overallEngagementRate: decimal("overall_engagement_rate", { precision: 5, scale: 4 }).default('0'),
  overallConversionRate: decimal("overall_conversion_rate", { precision: 5, scale: 4 }).default('0'),
  overallRoi: decimal("overall_roi", { precision: 8, scale: 4 }).default('0'),
  
  // Insights
  topPerformingChannel: campaignChannelEnum("top_performing_channel"),
  peakHour: integer("peak_hour"),
  insights: jsonb("insights").default(sql`'{}'::jsonb`),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_analytics_campaign").on(table.campaignId),
  index("idx_analytics_period").on(table.periodType, table.periodStart),
  uniqueIndex("idx_analytics_unique").on(table.campaignId, table.periodType, table.periodStart),
]);

// ==================================================================================
// MULTI-CHANNEL OPERATIONS CENTER - SMS/WHATSAPP/VOICE/USSD MANAGEMENT
// Comprehensive messaging infrastructure with DND compliance, provider management,
// template orchestration, and real-time delivery tracking
// ==================================================================================

// Message Templates - Multi-language, channel-specific message templates
export const messageTemplates = pgTable("message_templates", {
  id: varchar("id", { length: 100 }).primaryKey(), // e.g., "template_welcome_sms_en"
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  
  // Template Classification
  type: messageTemplateTypeEnum("type").notNull(),
  channel: messageTemplateChannelEnum("channel").notNull(),
  category: varchar("category", { length: 100 }), // e.g., "onboarding", "promotional", "transactional"
  status: templateStatusEnum("status").default('draft'),
  
  // Content Configuration
  subject: varchar("subject", { length: 200 }), // For email/push notifications
  content: text("content").notNull(), // Template body with variables like {{userName}}
  contentHtml: text("content_html"), // HTML version for WhatsApp/email
  
  // Localization
  language: varchar("language", { length: 5 }).default('en'), // en, tw, ha
  fallbackTemplateId: varchar("fallback_template_id", { length: 100 }), // If translation missing
  
  // Variables and Validation
  requiredVariables: jsonb("required_variables").default(sql`'[]'::jsonb`), // ["userName", "amount", "code"]
  optionalVariables: jsonb("optional_variables").default(sql`'[]'::jsonb`),
  validationRules: jsonb("validation_rules").default(sql`'{}'::jsonb`), // {"amount": {"type": "number", "min": 0}}
  
  // Channel-Specific Configuration
  channelConfig: jsonb("channel_config").default(sql`'{}'::jsonb`), // Provider-specific settings
  characterLimit: integer("character_limit"), // SMS: 160, WhatsApp: 4096
  allowVariableOverflow: boolean("allow_variable_overflow").default(false),
  
  // Performance Tracking
  usageCount: integer("usage_count").default(0),
  successRate: decimal("success_rate", { precision: 5, scale: 4 }).default('0'),
  lastUsed: timestamp("last_used"),
  
  // Ownership & Governance
  tenantId: varchar("tenant_id", { length: 100 }),
  createdBy: integer("created_by").notNull(),
  approvedBy: integer("approved_by"),
  approvedAt: timestamp("approved_at"),
  
  // Metadata
  tags: jsonb("tags").default(sql`'[]'::jsonb`),
  version: varchar("version", { length: 20 }).default('1.0.0'),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_templates_type").on(table.type),
  index("idx_templates_channel").on(table.channel),
  index("idx_templates_status").on(table.status),
  index("idx_templates_language").on(table.language),
  index("idx_templates_tenant").on(table.tenantId),
  index("idx_templates_usage").on(table.usageCount),
]);

// Messaging Campaigns - Cross-channel campaign orchestration
export const messagingCampaigns = pgTable("messaging_campaigns", {
  id: varchar("id", { length: 100 }).primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  
  // Campaign Configuration
  type: campaignTypeEnum("type").notNull(),
  status: campaignExecutionStatusEnum("status").default('scheduled'),
  priority: integer("priority").default(5), // 1-10, higher = more priority
  
  // Multi-Channel Strategy
  channels: jsonb("channels").notNull().default('["sms"]'), // Array of enabled channels
  channelStrategy: varchar("channel_strategy", { length: 50 }).default('parallel'), // parallel, sequential, fallback
  fallbackChain: jsonb("fallback_chain").default(sql`'[]'::jsonb`), // ["sms", "whatsapp", "voice"]
  
  // Template Assignment
  templateMappings: jsonb("template_mappings").notNull().default(sql`'{}'::jsonb`), // {"sms": "template_id", "whatsapp": "template_id"}
  variableOverrides: jsonb("variable_overrides").default(sql`'{}'::jsonb`), // Dynamic variable substitutions
  
  // Targeting & Segmentation
  targetingType: campaignTargetingTypeEnum("targeting_type").default('all_users'),
  targetCriteria: jsonb("target_criteria").default(sql`'{}'::jsonb`), // Audience segmentation rules
  estimatedAudience: integer("estimated_audience").default(0),
  
  // Scheduling & Execution
  scheduledAt: timestamp("scheduled_at"),
  executionWindow: jsonb("execution_window").default(sql`'{}'::jsonb`), // Time constraints for sending
  timezone: varchar("timezone", { length: 50 }).default('Africa/Accra'),
  
  // Rate Limiting & Controls
  rateLimitPerMinute: integer("rate_limit_per_minute").default(100),
  maxDailyVolume: integer("max_daily_volume").default(10000),
  respectDnd: boolean("respect_dnd").default(true),
  respectOptOut: boolean("respect_opt_out").default(true),
  
  // A/B Testing
  isAbTest: boolean("is_ab_test").default(false),
  abTestConfig: jsonb("ab_test_config").default(sql`'{}'::jsonb`), // Test variations and split ratios
  
  // Budget & Cost Control
  maxBudget: decimal("max_budget", { precision: 10, scale: 2 }),
  estimatedCost: decimal("estimated_cost", { precision: 10, scale: 2 }),
  actualCost: decimal("actual_cost", { precision: 10, scale: 2 }).default('0'),
  
  // Performance Tracking
  totalSent: integer("total_sent").default(0),
  totalDelivered: integer("total_delivered").default(0),
  totalFailed: integer("total_failed").default(0),
  totalClicked: integer("total_clicked").default(0),
  totalReplies: integer("total_replies").default(0),
  
  // Ownership & Compliance
  tenantId: varchar("tenant_id", { length: 100 }),
  createdBy: integer("created_by").notNull(),
  approvedBy: integer("approved_by"),
  complianceApproved: boolean("compliance_approved").default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_messaging_campaigns_status").on(table.status),
  index("idx_messaging_campaigns_type").on(table.type),
  index("idx_messaging_campaigns_tenant").on(table.tenantId),
  index("idx_messaging_campaigns_scheduled").on(table.scheduledAt),
  index("idx_messaging_campaigns_priority").on(table.priority),
]);

// Messaging Providers - SMS/WhatsApp provider configurations
export const messagingProviders = pgTable("messaging_providers", {
  id: varchar("id", { length: 100 }).primaryKey(), // e.g., "mnotify_sms_ghana", "hubtel_whatsapp"
  name: varchar("name", { length: 200 }).notNull(),
  
  // Provider Classification
  type: messagingProviderTypeEnum("type").notNull(),
  provider: messagingProviderEnum("provider").notNull(),
  status: providerStatusEnum("status").default('active'),
  
  // Regional Support
  supportedCountries: jsonb("supported_countries").default('["GH"]'), // ISO country codes
  supportedNetworks: jsonb("supported_networks").default(sql`'[]'::jsonb`), // ["MTN", "Vodafone", "AirtelTigo"]
  preferredForCountry: varchar("preferred_for_country", { length: 2 }), // Primary provider for country
  
  // Configuration
  apiEndpoint: varchar("api_endpoint", { length: 500 }).notNull(),
  apiKeyConfig: jsonb("api_key_config").default(sql`'{}'::jsonb`), // {"key_name": "apiKey", "header_name": "Authorization"}
  authMethod: varchar("auth_method", { length: 50 }).default('header'), // header, query, body
  
  // Capabilities
  supportsBulkSending: boolean("supports_bulk_sending").default(true),
  supportsDeliveryReports: boolean("supports_delivery_reports").default(true),
  supportsShortcodes: boolean("supports_shortcodes").default(false),
  maxMessageLength: integer("max_message_length").default(160),
  maxBulkSize: integer("max_bulk_size").default(1000),
  
  // Cost Configuration
  costPerSms: decimal("cost_per_sms", { precision: 6, scale: 4 }).default('0.0200'), // GHS 0.02
  costPerWhatsapp: decimal("cost_per_whatsapp", { precision: 6, scale: 4 }).default('0.0150'),
  costPerVoiceMinute: decimal("cost_per_voice_minute", { precision: 6, scale: 4 }).default('0.1500'),
  currency: varchar("currency", { length: 3 }).default('GHS'),
  
  // Performance & Reliability
  averageDeliveryTime: integer("average_delivery_time"), // seconds
  successRate: decimal("success_rate", { precision: 5, scale: 4 }).default('0.9500'),
  uptimePercentage: decimal("uptime_percentage", { precision: 5, scale: 4 }).default('0.9900'),
  lastHealthCheck: timestamp("last_health_check"),
  
  // Rate Limiting
  rateLimit: integer("rate_limit").default(100), // messages per minute
  dailyLimit: integer("daily_limit"),
  monthlyLimit: integer("monthly_limit"),
  
  // Error Handling
  retryPolicy: jsonb("retry_policy").default('{"maxRetries": 3, "backoffMs": 1000}'),
  errorMappings: jsonb("error_mappings").default(sql`'{}'::jsonb`), // Map provider errors to standard codes
  
  // Security
  webhookSecret: varchar("webhook_secret", { length: 200 }),
  ipWhitelist: jsonb("ip_whitelist").default(sql`'[]'::jsonb`),
  
  // Metadata
  tenantId: varchar("tenant_id", { length: 100 }),
  tags: jsonb("tags").default(sql`'[]'::jsonb`),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_providers_type").on(table.type),
  index("idx_providers_status").on(table.status),
  index("idx_providers_country").on(table.preferredForCountry),
  index("idx_providers_tenant").on(table.tenantId),
  index("idx_providers_success_rate").on(table.successRate),
]);

// DND List - Do Not Disturb compliance management
export const dndList = pgTable("dnd_list", {
  id: serial("id").primaryKey(),
  
  // Contact Information
  phoneNumber: varchar("phone_number", { length: 20 }).notNull(),
  countryCode: varchar("country_code", { length: 3 }).default('GH'),
  
  // DND Configuration
  status: dndStatusEnum("status").default('active'),
  source: dndSourceEnum("source").notNull(),
  channels: jsonb("channels").default('["sms", "whatsapp", "voice"]'), // Which channels are blocked
  
  // Regulatory Compliance
  regulatoryReference: varchar("regulatory_reference", { length: 100 }), // NCA reference number
  complianceNote: text("compliance_note"),
  
  // Request Details
  requestedBy: integer("requested_by"), // User who requested DND
  requestDate: timestamp("request_date").defaultNow(),
  effectiveDate: timestamp("effective_date").defaultNow(),
  expiryDate: timestamp("expiry_date"), // Some DND requests have expiry
  
  // Exceptions
  allowTransactional: boolean("allow_transactional").default(true), // OTPs, receipts, etc.
  allowEmergency: boolean("allow_emergency").default(true),
  exemptSenders: jsonb("exempt_senders").default(sql`'[]'::jsonb`), // Specific senders allowed
  
  // Tracking
  violationCount: integer("violation_count").default(0),
  lastViolation: timestamp("last_violation"),
  
  // Administrative
  processedBy: integer("processed_by"),
  processedAt: timestamp("processed_at"),
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_dnd_phone").on(table.phoneNumber),
  index("idx_dnd_status").on(table.status),
  index("idx_dnd_country").on(table.countryCode),
  index("idx_dnd_effective").on(table.effectiveDate),
  index("idx_dnd_expiry").on(table.expiryDate),
  uniqueIndex("idx_dnd_phone_unique").on(table.phoneNumber, table.countryCode),
]);

// Message Delivery Logs - Real-time delivery tracking
export const messageDeliveryLogs = pgTable("message_delivery_logs", {
  id: varchar("id", { length: 100 }).primaryKey(), // e.g., "msg_20250912_123456789"
  
  // Message Identification
  campaignId: varchar("campaign_id", { length: 100 }),
  templateId: varchar("template_id", { length: 100 }),
  batchId: varchar("batch_id", { length: 100 }), // For bulk sending
  
  // Recipient Information
  recipientPhone: varchar("recipient_phone", { length: 20 }).notNull(),
  recipientUserId: integer("recipient_user_id"),
  recipientSegment: varchar("recipient_segment", { length: 100 }),
  
  // Message Details
  channel: messageTemplateChannelEnum("channel").notNull(),
  messageType: messageTemplateTypeEnum("message_type").notNull(),
  subject: varchar("subject", { length: 200 }),
  content: text("content").notNull(),
  characterCount: integer("character_count"),
  
  // Provider & Processing
  providerId: varchar("provider_id", { length: 100 }).notNull(),
  providerMessageId: varchar("provider_message_id", { length: 200 }),
  priority: integer("priority").default(5),
  
  // Delivery Status Tracking
  status: messageDeliveryStatusEnum("status").default('queued'),
  failureReason: messageFailureReasonEnum("failure_reason"),
  errorDetails: text("error_details"),
  retryCount: integer("retry_count").default(0),
  maxRetries: integer("max_retries").default(3),
  
  // Timing
  queuedAt: timestamp("queued_at").defaultNow(),
  sentAt: timestamp("sent_at"),
  deliveredAt: timestamp("delivered_at"),
  failedAt: timestamp("failed_at"),
  clickedAt: timestamp("clicked_at"),
  repliedAt: timestamp("replied_at"),
  
  // Cost Tracking
  costAmount: decimal("cost_amount", { precision: 8, scale: 4 }),
  currency: varchar("currency", { length: 3 }).default('GHS'),
  billingUnits: integer("billing_units").default(1), // SMS segments, WhatsApp conversations
  
  // Performance Metrics
  deliveryLatency: integer("delivery_latency"), // milliseconds from send to delivery
  networkLatency: integer("network_latency"), // provider response time
  
  // Compliance & Audit
  dndChecked: boolean("dnd_checked").default(false),
  dndBypass: boolean("dnd_bypass").default(false), // Emergency/transactional override
  complianceFlags: jsonb("compliance_flags").default(sql`'[]'::jsonb`),
  
  // Metadata
  tenantId: varchar("tenant_id", { length: 100 }),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_delivery_campaign").on(table.campaignId),
  index("idx_delivery_recipient").on(table.recipientPhone),
  index("idx_delivery_status").on(table.status),
  index("idx_delivery_channel").on(table.channel),
  index("idx_delivery_provider").on(table.providerId),
  index("idx_delivery_queued").on(table.queuedAt),
  index("idx_delivery_tenant").on(table.tenantId),
  index("idx_delivery_batch").on(table.batchId),
]);

// Channel Performance Metrics - Success rates, costs, A/B testing
export const channelPerformanceMetrics = pgTable("channel_performance_metrics", {
  id: serial("id").primaryKey(),
  
  // Metric Identification
  metricType: channelMetricTypeEnum("metric_type").notNull(),
  channel: messageTemplateChannelEnum("channel").notNull(),
  providerId: varchar("provider_id", { length: 100 }),
  
  // Time Dimension
  date: date("date").notNull(),
  hour: integer("hour"), // 0-23 for hourly metrics
  
  // Basic Volume Metrics
  messagesSent: integer("messages_sent").default(0),
  messagesDelivered: integer("messages_delivered").default(0),
  messagesFailed: integer("messages_failed").default(0),
  messagesClicked: integer("messages_clicked").default(0),
  messagesReplied: integer("messages_replied").default(0),
  
  // Performance Calculations
  deliveryRate: decimal("delivery_rate", { precision: 5, scale: 4 }).default('0'), // delivered/sent
  failureRate: decimal("failure_rate", { precision: 5, scale: 4 }).default('0'), // failed/sent
  engagementRate: decimal("engagement_rate", { precision: 5, scale: 4 }).default('0'), // (clicked+replied)/delivered
  responseRate: decimal("response_rate", { precision: 5, scale: 4 }).default('0'), // replied/delivered
  
  // Cost Analysis
  totalCost: decimal("total_cost", { precision: 10, scale: 2 }).default('0'),
  costPerMessage: decimal("cost_per_message", { precision: 6, scale: 4 }).default('0'),
  costPerDelivery: decimal("cost_per_delivery", { precision: 6, scale: 4 }).default('0'),
  costPerEngagement: decimal("cost_per_engagement", { precision: 6, scale: 4 }).default('0'),
  
  // Timing Analysis
  avgDeliveryTime: integer("avg_delivery_time"), // Average delivery latency in seconds
  medianDeliveryTime: integer("median_delivery_time"),
  p95DeliveryTime: integer("p95_delivery_time"),
  
  // Error Analysis
  topFailureReasons: jsonb("top_failure_reasons").default(sql`'{}'::jsonb`), // {"invalid_number": 45, "network_error": 23}
  networkIssues: integer("network_issues").default(0),
  providerIssues: integer("provider_issues").default(0),
  
  // A/B Testing Results
  abTestId: varchar("ab_test_id", { length: 100 }),
  abVariant: varchar("ab_variant", { length: 50 }), // control, variant_a, variant_b
  statisticalSignificance: decimal("statistical_significance", { precision: 5, scale: 4 }),
  
  // Segmentation
  audienceSegment: varchar("audience_segment", { length: 100 }),
  messageCategory: varchar("message_category", { length: 100 }),
  
  // Compliance Metrics
  dndViolations: integer("dnd_violations").default(0),
  complianceScore: decimal("compliance_score", { precision: 5, scale: 4 }).default('1.0000'),
  
  // Metadata
  tenantId: varchar("tenant_id", { length: 100 }),
  campaignId: varchar("campaign_id", { length: 100 }),
  tags: jsonb("tags").default(sql`'[]'::jsonb`),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_channel_metrics_type").on(table.metricType),
  index("idx_channel_metrics_channel").on(table.channel),
  index("idx_channel_metrics_date").on(table.date),
  index("idx_channel_metrics_provider").on(table.providerId),
  index("idx_channel_metrics_tenant").on(table.tenantId),
  index("idx_channel_metrics_campaign").on(table.campaignId),
  uniqueIndex("idx_channel_metrics_unique").on(table.metricType, table.channel, table.date, table.hour, table.providerId),
]);

// ==================================================================================

// PROGRESSIVE VERIFICATION SYSTEM - Ghana Guarantor Model
export const sellerVerificationTierEnum = pgEnum('seller_verification_tier', ['red', 'yellow', 'green']); // Red=New, Yellow=Trusted, Green=Verified
export const sellerTypeEnum = pgEnum('seller_type', ['market', 'shop']); // Market=Vendor (ambassador-managed), Shop=Full control
export const sellerStatusEnum = pgEnum('seller_status', ['active', 'suspended', 'banned']); // CRITICAL: Seller account status for security enforcement
export const techComfortEnum = pgEnum('tech_comfort', ['traditional', 'comfortable', 'power']); // Communication preference tier
export const guarantorRelationshipEnum = pgEnum('guarantor_relationship', ['family', 'business_partner', 'community_leader', 'friend', 'other']);
export const businessRegistrationTypeEnum = pgEnum('business_registration_type', ['sole_proprietor', 'partnership', 'limited_company', 'cooperative', 'ngo']);

// Core Users Table (keeping serial ID for compatibility)
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  role: userRoleEnum("role").notNull().default('buyer'),
  phone: varchar("phone", { length: 20 }).unique().notNull(),
  passwordHash: varchar("password_hash", { length: 255 }),
  phoneVerified: boolean("phone_verified").default(false),
  phoneVerifiedAt: timestamp("phone_verified_at"),
  name: varchar("name", { length: 100 }).notNull(),
  language: varchar("language", { length: 10 }).default('en'),
  translationEnabled: boolean("translation_enabled").default(true),
  avatarUrl: text("avatar_url"),
  kycLevel: kycLevelEnum("kyc_level").default('none'),
  ghanaCardId: varchar("ghana_card_id", { length: 50 }),
  ghanaCardVerified: boolean("ghana_card_verified").default(false),
  ghanaCardVerifiedAt: timestamp("ghana_card_verified_at"),
  trustBadges: jsonb("trust_badges").default(sql`'[]'::jsonb`),
  lastActiveContext: jsonb("last_active_context"), // Smart context selection preference  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Seller Profiles
export const sellerProfiles = pgTable("seller_profiles", {
  userId: integer("user_id").primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  displayName: varchar("display_name", { length: 100 }).notNull(),
  handle: varchar("handle", { length: 50 }).unique().notNull(),
  bio: text("bio"),
  location: varchar("location", { length: 100 }),
  categories: jsonb("categories").default(sql`'[]'::jsonb`),
  followersCount: integer("followers_count").default(0),
  ratingAvg: decimal("rating_avg", { precision: 3, scale: 2 }).default('0'),
  isVerified: boolean("is_verified").default(false),
  sellerType: sellerTypeEnum("seller_type").default('market'), // Market vendor vs Shop owner
  
  // SAFETY-FIRST VERIFICATION FIELDS
  stallNumber: varchar("stall_number", { length: 50 }), // e.g., "A123", "Block B - Stall 45"
  marketName: varchar("market_name", { length: 100 }), // e.g., "Kejetia Market", "Circle Market"
  marketLocation: varchar("market_location", { length: 150 }), // Full market address
  stallGpsLat: decimal("stall_gps_lat", { precision: 10, scale: 8 }), // GPS coordinates
  stallGpsLng: decimal("stall_gps_lng", { precision: 11, scale: 8 }),
  stallVerified: boolean("stall_verified").default(false), // Admin verified location
  stallPhotoUrl: text("stall_photo_url"), // Photo of actual stall setup
  operatingHours: jsonb("operating_hours").default('{"start": "06:00", "end": "18:00"}'), // Safety hours only
  marketAssociationId: varchar("market_association_id", { length: 50 }), // Official market association membership
  emergencyContact: varchar("emergency_contact", { length: 20 }), // Emergency contact number
  safetyRating: decimal("safety_rating", { precision: 3, scale: 2 }).default('5.0'), // Safety track record
  lastSafetyCheck: timestamp("last_safety_check"), // When location was last verified
  
  // PROGRESSIVE TIER SYSTEM
  currentTier: sellerVerificationTierEnum("current_tier").default('red'), // Red = New/Unverified, Yellow = Trusted, Green = Verified
  maxOrderValue: decimal("max_order_value", { precision: 10, scale: 2 }).default('50.00'), // GHS limit per order
  totalSalesVolume: decimal("total_sales_volume", { precision: 12, scale: 2 }).default('0'), // Track performance
  successfulOrders: integer("successful_orders").default(0), // For tier progression
  failedOrders: integer("failed_orders").default(0), // For tier demotion
  tierUpgradeDate: timestamp("tier_upgrade_date"), // When last upgraded
  nextTierRequirement: varchar("next_tier_requirement", { length: 200 }), // What's needed for next tier
  
  // TECH COMFORT & COMMUNICATION PREFERENCES
  techComfort: techComfortEnum("tech_comfort").default('traditional'), // How they prefer to handle customer communication
  ambassadorAssigned: integer("ambassador_assigned").references(() => users.id), // Which ambassador manages this seller
  directMessagingEnabled: boolean("direct_messaging_enabled").default(false), // Can handle direct buyer messages
  preferredContactMethod: varchar("preferred_contact_method", { length: 20 }).default('phone'), // phone, app, whatsapp
  messagingOptInDate: timestamp("messaging_opt_in_date"), // When they enabled direct messaging
  lastTechComfortAssessment: timestamp("last_tech_comfort_assessment"), // When comfort level was last evaluated
  
  // SELLER STATUS & SUSPENSION ENFORCEMENT
  status: sellerStatusEnum("status").default('active'), // CRITICAL: Active/Suspended/Banned status
  statusChangedAt: timestamp("status_changed_at").defaultNow(),
  statusChangedBy: integer("status_changed_by").references(() => users.id), // Admin who changed status
  suspensionReason: text("suspension_reason"), // Required reason for suspension/ban
  suspensionExpiresAt: timestamp("suspension_expires_at"), // Optional: temporary suspension
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ==================================================================================
// EMPAWA FREEMIUM + DAILY PASS SUBSCRIPTION SYSTEM
// Ghana-optimized freemium model with micro-payments and progressive feature enablement
// ==================================================================================

// User Subscriptions - Tracks current subscription status per user
export const userSubscriptions = pgTable("user_subscriptions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Subscription Details
  currentTier: subscriptionTierEnum("current_tier").default('free'),
  status: subscriptionStatusEnum("status").default('active'),
  businessType: businessTypeEnum("business_type"),
  
  // Billing & Payment
  dailyPassesRemaining: integer("daily_passes_remaining").default(0),
  weeklyPassExpiresAt: timestamp("weekly_pass_expires_at"),
  monthlySubscriptionExpiresAt: timestamp("monthly_subscription_expires_at"),
  annualSubscriptionExpiresAt: timestamp("annual_subscription_expires_at"),
  
  // Payment Tracking
  lastPaymentAmount: decimal("last_payment_amount", { precision: 8, scale: 2 }),
  lastPaymentMethod: paymentProviderEnum("last_payment_method"),
  lastPaymentAt: timestamp("last_payment_at"),
  totalPaid: decimal("total_paid", { precision: 10, scale: 2 }).default('0'),
  
  // Feature Usage & Triggering
  dailyOrdersProcessed: integer("daily_orders_processed").default(0),
  monthlyOrdersProcessed: integer("monthly_orders_processed").default(0),
  lastUsageResetAt: timestamp("last_usage_reset_at").defaultNow(),
  
  // Progressive Feature Enablement
  whatsappOrderingEnabled: boolean("whatsapp_ordering_enabled").default(false),
  qrCodeOrderingEnabled: boolean("qr_code_ordering_enabled").default(false),
  advancedAnalyticsEnabled: boolean("advanced_analytics_enabled").default(false),
  multiLocationEnabled: boolean("multi_location_enabled").default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  userSubscriptionUserIdx: index("user_subscription_user_idx").on(table.userId),
  userSubscriptionTierIdx: index("user_subscription_tier_idx").on(table.currentTier),
  userSubscriptionStatusIdx: index("user_subscription_status_idx").on(table.status),
}));

// Feature Entitlements - Controls access to specific features per user
export const featureEntitlements = pgTable("feature_entitlements", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Feature Control
  featureName: varchar("feature_name", { length: 100 }).notNull(),
  access: featureAccessEnum("access").default('blocked'),
  
  // Usage Limits
  dailyLimit: integer("daily_limit"),
  monthlyLimit: integer("monthly_limit"),
  dailyUsage: integer("daily_usage").default(0),
  monthlyUsage: integer("monthly_usage").default(0),
  
  // Auto-Enablement Logic
  autoEnableAfterOrders: integer("auto_enable_after_orders"),
  autoEnableAfterDays: integer("auto_enable_after_days"),
  currentOrdersCount: integer("current_orders_count").default(0),
  enabledAt: timestamp("enabled_at"),
  
  // Billing Context
  requiresSubscription: subscriptionTierEnum("requires_subscription"),
  allowsTrialAccess: boolean("allows_trial_access").default(false),
  trialEndsAt: timestamp("trial_ends_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  featureEntitlementUserIdx: index("feature_entitlement_user_idx").on(table.userId),
  featureEntitlementNameIdx: index("feature_entitlement_name_idx").on(table.featureName),
  featureEntitlementAccessIdx: index("feature_entitlement_access_idx").on(table.access),
}));

// Subscription Payment History - Track all payments for analytics & support
export const subscriptionPayments = pgTable("subscription_payments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  subscriptionId: integer("subscription_id").references(() => userSubscriptions.id, { onDelete: 'cascade' }),
  
  // Payment Details
  amount: decimal("amount", { precision: 8, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 5 }).default('GHS'),
  paymentMethod: paymentProviderEnum("payment_method").notNull(),
  
  // Subscription Context
  subscriptionTierPurchased: subscriptionTierEnum("subscription_tier_purchased").notNull(),
  validFrom: timestamp("valid_from").notNull(),
  validUntil: timestamp("valid_until"),
  
  // Payment Processing
  transactionReference: varchar("transaction_reference", { length: 200 }),
  status: transactionStatusEnum("status").default('pending'),
  
  // Ghana Context
  momoPhoneNumber: varchar("momo_phone_number", { length: 20 }),
  momoReference: varchar("momo_reference", { length: 100 }),
  
  // Success Tracking
  processedAt: timestamp("processed_at"),
  failureReason: text("failure_reason"),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  subscriptionPaymentUserIdx: index("subscription_payment_user_idx").on(table.userId),
  subscriptionPaymentStatusIdx: index("subscription_payment_status_idx").on(table.status),
  subscriptionPaymentMethodIdx: index("subscription_payment_method_idx").on(table.paymentMethod),
  subscriptionPaymentDateIdx: index("subscription_payment_date_idx").on(table.createdAt),
}));

// Account Management Tables

// User Account Preferences - Privacy, communication, and data preferences
export const userAccountPreferences = pgTable("user_account_preferences", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Privacy Settings
  profileVisibility: privacyLevelEnum("profile_visibility").default('public'),
  showPhoneNumber: boolean("show_phone_number").default(false),
  showLocation: boolean("show_location").default(true),
  allowDirectMessages: boolean("allow_direct_messages").default(true),
  
  // Communication Preferences
  smsNotifications: boolean("sms_notifications").default(true),
  whatsappNotifications: boolean("whatsapp_notifications").default(true),
  emailNotifications: boolean("email_notifications").default(false),
  pushNotifications: boolean("push_notifications").default(true),
  marketingConsent: boolean("marketing_consent").default(false),
  
  // Data & Privacy Control
  dataExportRequested: boolean("data_export_requested").default(false),
  dataExportRequestedAt: timestamp("data_export_requested_at"),
  dataExportCompletedAt: timestamp("data_export_completed_at"),
  accountDeletionRequested: boolean("account_deletion_requested").default(false),
  accountDeletionRequestedAt: timestamp("account_deletion_requested_at"),
  accountDeletionScheduledAt: timestamp("account_deletion_scheduled_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  userAccountPrefUserIdx: index("user_account_pref_user_idx").on(table.userId),
  userAccountPrefVisibilityIdx: index("user_account_pref_visibility_idx").on(table.profileVisibility),
}));

// Account Audit Logs - Track sensitive account actions for security
export const accountAuditLogs = pgTable("account_audit_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Action Details
  action: accountActionEnum("action").notNull(),
  description: text("description").notNull(),
  
  // Request Context
  ipAddress: varchar("ip_address", { length: 45 }), // IPv6 support
  userAgent: text("user_agent"),
  sessionId: varchar("session_id", { length: 128 }),
  
  // Security Context
  requiresReauth: boolean("requires_reauth").default(false),
  reauthCompleted: boolean("reauth_completed").default(false),
  reauthMethod: varchar("reauth_method", { length: 50 }), // password, otp, etc.
  
  // Change Tracking
  previousValue: jsonb("previous_value"),
  newValue: jsonb("new_value"),
  
  // Processing Status
  status: varchar("status", { length: 20 }).default('completed'), // completed, failed, pending
  errorReason: text("error_reason"),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  accountAuditUserIdx: index("account_audit_user_idx").on(table.userId),
  accountAuditActionIdx: index("account_audit_action_idx").on(table.action),
  accountAuditDateIdx: index("account_audit_date_idx").on(table.createdAt),
  accountAuditIpIdx: index("account_audit_ip_idx").on(table.ipAddress),
}));

// Buyer Profiles for gamification
export const buyerProfiles = pgTable("buyer_profiles", {
  userId: integer("user_id").primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  level: buyerLevelEnum("level").default('bronze'),
  empawaCoins: integer("empawa_coins").default(0),
  totalPurchases: decimal("total_purchases", { precision: 10, scale: 2 }).default('0'),
  dailyStreak: integer("daily_streak").default(0),
  lastLoginDate: timestamp("last_login_date"),
  achievementBadges: jsonb("achievement_badges").default(sql`'[]'::jsonb`),
  
  // SMART SHOPPING TRACKING
  priceChecksThisMonth: integer("price_checks_this_month").default(0),
  marketsCheckedThisMonth: integer("markets_checked_this_month").default(0),
  estimatedPotentialSavings: decimal("estimated_potential_savings", { precision: 10, scale: 2 }).default('0'),
  avgPriceDifferenceDiscovered: decimal("avg_price_difference_discovered", { precision: 8, scale: 2 }).default('0'),
  smartShoppingScore: integer("smart_shopping_score").default(0), // 0-100 score
  lastPriceCheckDate: timestamp("last_price_check_date"),
  monthlyResetDate: timestamp("monthly_reset_date").defaultNow(),
});

// Smart Shopping Activity Tracking - Individual price checks
export const smartShoppingActivity = pgTable("smart_shopping_activity", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Price Check Details
  productSearched: varchar("product_searched", { length: 100 }).notNull(),
  locationSearched: varchar("location_searched", { length: 100 }).notNull(),
  priceRangeFound: jsonb("price_range_found"), // {min: 5.50, max: 8.75, avg: 7.12}
  potentialSavingsIdentified: decimal("potential_savings_identified", { precision: 8, scale: 2 }).default('0'),
  
  // Behavior Context
  sessionId: varchar("session_id", { length: 100 }),
  searchQuery: text("search_query"),
  resultsViewed: integer("results_viewed").default(0),
  sellersContacted: integer("sellers_contacted").default(0),
  
  // Fatima AI Interaction
  fatimaRecommendationShown: boolean("fatima_recommendation_shown").default(false),
  fatimaAdviceType: varchar("fatima_advice_type", { length: 50 }), // 'smart_shopping', 'potential_savings', etc
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Community Smart Shopping Statistics - Aggregate data for social proof
export const communitySmartShoppingStats = pgTable("community_smart_shopping_stats", {
  id: serial("id").primaryKey(),
  
  // Time Period
  statDate: timestamp("stat_date").notNull(),
  location: varchar("location", { length: 100 }).notNull(), // 'Accra', 'Kumasi', 'Ghana'
  
  // Aggregate Metrics
  totalUsersActive: integer("total_users_active").default(0),
  totalPriceChecks: integer("total_price_checks").default(0),
  totalPotentialSavingsDiscovered: decimal("total_potential_savings_discovered", { precision: 12, scale: 2 }).default('0'),
  averageSavingsPerUser: decimal("average_savings_per_user", { precision: 8, scale: 2 }).default('0'),
  marketsWithBelowAveragePrices: integer("markets_with_below_average_prices").default(0),
  
  // Smart Shopping Insights
  topPerformingMarkets: jsonb("top_performing_markets").default(sql`'[]'::jsonb`), // [{market: 'Kejetia', savings: 15.2}]
  mostCheckedProducts: jsonb("most_checked_products").default(sql`'[]'::jsonb`), // [{product: 'rice', checks: 234}]
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_community_stats_date_location").on(table.statDate, table.location),
]);

// Seller Payment Methods - Ghana Mobile Money Support
export const sellerPaymentMethods = pgTable("seller_payment_methods", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  provider: paymentProviderEnum("provider").notNull(), // mtn_momo, vodafone_cash, airteltigo_money, bank_transfer
  accountName: varchar("account_name", { length: 200 }).notNull(), // Name on account
  phoneE164: varchar("phone_e164", { length: 20 }).notNull(), // Ghana phone number in E164 format (+233...)
  isDefault: boolean("is_default").default(false), // Default payment method for this seller
  active: boolean("active").default(true), // Whether method is currently active
  verificationStatus: verificationStatusEnum("verification_status").default('pending'), // pending, verified, rejected
  verifiedAt: timestamp("verified_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_seller_payment_methods_seller_id").on(table.sellerId),
  uniqueIndex("idx_seller_payment_unique").on(table.sellerId, table.provider), // One method per provider per seller
]);

// SMS Verification for phone authentication
export const smsVerifications = pgTable("sms_verifications", {
  id: serial("id").primaryKey(),
  phone: varchar("phone", { length: 20 }).notNull(),
  code: varchar("code", { length: 6 }).notNull(),
  verified: boolean("verified").default(false),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Ghana Card Verification
export const ghanaCardVerifications = pgTable("ghana_card_verifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  cardNumber: varchar("card_number", { length: 20 }).notNull(),
  fullName: varchar("full_name", { length: 200 }).notNull(),
  dateOfBirth: varchar("date_of_birth", { length: 10 }),
  status: verificationStatusEnum("status").default('pending'),
  submittedAt: timestamp("submitted_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  notes: text("notes"),
});

// Guarantor System - Ghana Traditional Trust Model
export const sellerGuarantors = pgTable("seller_guarantors", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Guarantor Identity
  guarantorName: varchar("guarantor_name", { length: 200 }).notNull(),
  guarantorPhone: varchar("guarantor_phone", { length: 20 }).notNull(),
  guarantorGhanaCardId: varchar("guarantor_ghana_card_id", { length: 50 }).notNull(),
  guarantorAddress: text("guarantor_address").notNull(),
  relationship: guarantorRelationshipEnum("relationship").notNull(),
  
  // Verification Status
  status: verificationStatusEnum("status").default('pending'),
  verifiedAt: timestamp("verified_at"),
  verifiedBy: integer("verified_by").references(() => users.id), // Admin who verified
  
  // Liability & Responsibility
  maxLiability: decimal("max_liability", { precision: 10, scale: 2 }).default('500.00'), // GHS
  currentLiability: decimal("current_liability", { precision: 10, scale: 2 }).default('0'), // Outstanding amount guarantor owes
  agreementPhotoUrl: text("agreement_photo_url"), // Photo of signed guarantor agreement
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Business Registration Verification (Optional - Higher Tier)
export const businessRegistrations = pgTable("business_registrations", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  businessName: varchar("business_name", { length: 200 }).notNull(),
  registrationNumber: varchar("registration_number", { length: 100 }).notNull(),
  registrationType: businessRegistrationTypeEnum("registration_type").notNull(),
  registrationDate: timestamp("registration_date"),
  
  // Verification Documents
  certificatePhotoUrl: text("certificate_photo_url").notNull(),
  status: verificationStatusEnum("status").default('pending'),
  verifiedAt: timestamp("verified_at"),
  verifiedBy: integer("verified_by").references(() => users.id),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// SELLER REGISTRY SYSTEM - 3-Tier Structure for Ghana
export const sellerRegistry = pgTable("seller_registry", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Registry Level & Status
  registryLevel: sellerRegistryLevelEnum("registry_level").default('basic'),
  status: registryStatusEnum("status").default('active'),
  
  // Basic Registration (Level 1)
  businessName: varchar("business_name", { length: 200 }).notNull(),
  primaryProducts: jsonb("primary_products").default(sql`'[]'::jsonb`), // ["rice", "yam", "tomatoes"]
  marketLocation: varchar("market_location", { length: 150 }).notNull(), // e.g., "Kejetia Market"
  generalLocation: varchar("general_location", { length: 100 }), // e.g., "Kumasi", "Accra"
  
  // Verified Registration (Level 2) - Ambassador Verified
  specificGpsLat: decimal("specific_gps_lat", { precision: 10, scale: 8 }),
  specificGpsLng: decimal("specific_gps_lng", { precision: 11, scale: 8 }),
  ambassadorVerifiedBy: integer("ambassador_verified_by").references(() => users.id),
  ambassadorVerifiedAt: timestamp("ambassador_verified_at"),
  stallDetails: text("stall_details"), // Physical description for ambassador verification
  
  // Premium Registration (Level 3) - QR & Coordination
  sellerCode: varchar("seller_code", { length: 20 }).unique(), // EMP-001, EMP-002, etc.
  qrCodeEnabled: boolean("qr_code_enabled").default(false),
  coordinationEnabled: boolean("coordination_enabled").default(false),
  premiumActivatedAt: timestamp("premium_activated_at"),
  
  // Contact & Visibility (Ghana Way - Phone Visible)
  publicPhone: varchar("public_phone", { length: 20 }).notNull(),
  publicPhoneVisible: boolean("public_phone_visible").default(true), // Ghana Way strategy
  whatsappNumber: varchar("whatsapp_number", { length: 20 }),
  preferredContactMethod: varchar("preferred_contact_method", { length: 20 }).default('phone'), // phone, whatsapp, sms
  
  // Performance & Trust
  totalCustomersReferred: integer("total_customers_referred").default(0),
  monthlyActiveStatus: boolean("monthly_active_status").default(true),
  lastActivityDate: timestamp("last_activity_date").defaultNow(),
  
  // Metadata
  registrationSource: varchar("registration_source", { length: 50 }).default('self_registration'), // self_registration, ambassador_invite
  registeredAt: timestamp("registered_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_seller_registry_seller").on(table.sellerId),
  index("idx_seller_registry_level").on(table.registryLevel),
  index("idx_seller_registry_location").on(table.marketLocation),
  index("idx_seller_registry_code").on(table.sellerCode),
]);

// Seller Registry Products - Association table for registry listings
export const sellerRegistryProducts = pgTable("seller_registry_products", {
  id: serial("id").primaryKey(),
  registryId: integer("registry_id").references(() => sellerRegistry.id, { onDelete: 'cascade' }).notNull(),
  
  // Product Details for Directory Listing
  productName: varchar("product_name", { length: 100 }).notNull(),
  productCategory: varchar("product_category", { length: 50 }), // food, household, clothing
  description: text("description"),
  typicalPrice: decimal("typical_price", { precision: 8, scale: 2 }), // Optional price indication
  priceUnit: varchar("price_unit", { length: 20 }), // per kg, per piece, per bag
  
  // Availability & Stock
  usuallyInStock: boolean("usually_in_stock").default(true),
  seasonalProduct: boolean("seasonal_product").default(false),
  bestMonths: jsonb("best_months").default(sql`'[]'::jsonb`), // ["Jan", "Feb"] for seasonal items
  
  // Directory Display
  isActive: boolean("is_active").default(true),
  displayOrder: integer("display_order").default(0), // For seller to order their products
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_registry_products_registry").on(table.registryId),
  index("idx_registry_products_category").on(table.productCategory),
]);

// Registry Upgrades - Track upgrade history and requests
export const registryUpgrades = pgTable("registry_upgrades", {
  id: serial("id").primaryKey(),
  registryId: integer("registry_id").references(() => sellerRegistry.id, { onDelete: 'cascade' }).notNull(),
  
  // Upgrade Details
  fromLevel: sellerRegistryLevelEnum("from_level").notNull(),
  toLevel: sellerRegistryLevelEnum("to_level").notNull(),
  upgradeStatus: upgradeStatusEnum("upgrade_status").default('pending'),
  
  // Processing Details
  requestedAt: timestamp("requested_at").defaultNow(),
  processedAt: timestamp("processed_at"),
  processedBy: integer("processed_by").references(() => users.id), // Admin or ambassador who processed
  
  // Requirements & Verification
  requirementsMet: jsonb("requirements_met").default(sql`'{}'::jsonb`), // Track what requirements are fulfilled
  verificationNotes: text("verification_notes"), // Ambassador or admin notes
  rejectionReason: text("rejection_reason"), // If upgrade was rejected
  
  // Automation & Tracking
  autoUpgradeEligible: boolean("auto_upgrade_eligible").default(false), // For future automated upgrades
  notificationSent: boolean("notification_sent").default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_registry_upgrades_registry").on(table.registryId),
  index("idx_registry_upgrades_status").on(table.upgradeStatus),
]);

// AMBASSADOR ECONOMY SYSTEM
export const ambassadorApplicationStatusEnum = pgEnum('ambassador_application_status', ['applied', 'interview_scheduled', 'training', 'active', 'suspended', 'terminated']);
export const territoryStatusEnum = pgEnum('territory_status', ['available', 'assigned', 'contested', 'expansion']);
export const performanceStatusEnum = pgEnum('performance_status', ['excellent', 'good', 'needs_improvement', 'critical']);
export const feedbackTypeEnum = pgEnum('feedback_type', ['coordination_quality', 'response_time', 'communication', 'problem_resolution', 'overall_satisfaction']);
export const ambassadorDisputeStatusEnum = pgEnum('ambassador_dispute_status', ['open', 'investigating', 'mediation', 'escalated', 'resolved', 'closed']);
export const ambassadorDisputeTypeEnum = pgEnum('ambassador_dispute_type', ['product_quality', 'delivery_issue', 'payment_dispute', 'communication_breakdown', 'pricing_disagreement', 'coordination_failure']);
export const referenceTransactionStatusEnum = pgEnum('reference_transaction_status', ['pending', 'contacted', 'negotiating', 'completed', 'abandoned', 'expired']);


// Retail POS Transaction Enums
export const posPaymentMethodEnum = pgEnum('pos_payment_method', ['cash', 'momo', 'card', 'credit']);
export const posTransactionStatusEnum = pgEnum('pos_transaction_status', ['completed', 'refunded', 'credit']);

// Ambassador Profiles - The Digital Entrepreneurs
export const ambassadorProfiles = pgTable("ambassador_profiles", {
  userId: integer("user_id").primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  
  // Application Info
  applicationStatus: ambassadorApplicationStatusEnum("application_status").default('applied'),
  appliedAt: timestamp("applied_at").defaultNow(),
  
  // Qualification Data
  education: varchar("education", { length: 200 }), // University, SHS, etc.
  experience: text("experience"), // Previous sales, business experience
  localKnowledge: text("local_knowledge"), // Why they know their area well
  networkSize: integer("network_size").default(0), // How many shop owners they know
  
  // Territory Assignment
  assignedTerritory: varchar("assigned_territory", { length: 100 }), // "Osu", "Circle", "Kaneshie"
  territoryBoundary: jsonb("territory_boundary"), // GPS coordinates for exclusive area
  exclusivityStartDate: timestamp("exclusivity_start_date"),
  
  // Performance Metrics
  shopsRecruited: integer("shops_recruited").default(0),
  totalSalesGenerated: decimal("total_sales_generated", { precision: 12, scale: 2 }).default('0'),
  monthlyEarnings: decimal("monthly_earnings", { precision: 10, scale: 2 }).default('0'),
  customerSatisfactionScore: decimal("customer_satisfaction_score", { precision: 3, scale: 2 }).default('5.0'),
  
  // Status & Progression
  isActive: boolean("is_active").default(true),
  tierLevel: sellerVerificationTierEnum("tier_level").default('red'), // Reuse seller tiers for ambassadors
  trainingCompletedAt: timestamp("training_completed_at"),
  lastActiveAt: timestamp("last_active_at").defaultNow(),
  
  // Earnings & Commissions
  commissionRate: decimal("commission_rate", { precision: 4, scale: 2 }).default('3.0'), // 3% default
  monthlyRetainer: decimal("monthly_retainer", { precision: 8, scale: 2 }).default('0'),
  totalEarnings: decimal("total_earnings", { precision: 12, scale: 2 }).default('0'),
  pendingPayouts: decimal("pending_payouts", { precision: 10, scale: 2 }).default('0'),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Shop Partners - Traditional Stores Connected Through Ambassadors
export const shopPartners = pgTable("shop_partners", {
  id: serial("id").primaryKey(),
  ambassadorUserId: integer("ambassador_user_id").references(() => users.id, { onDelete: 'set null' }).notNull(),
  
  // Shop Basic Info
  shopName: varchar("shop_name", { length: 200 }).notNull(),
  ownerName: varchar("owner_name", { length: 200 }).notNull(),
  ownerPhone: varchar("owner_phone", { length: 20 }).notNull(),
  
  // Location & Operations
  shopAddress: text("shop_address").notNull(),
  gpsLat: decimal("gps_lat", { precision: 10, scale: 8 }),
  gpsLng: decimal("gps_lng", { precision: 11, scale: 8 }),
  marketLocation: varchar("market_location", { length: 100 }), // "Makola Market", "Kaneshie Market"
  
  // Business Details
  primaryCategories: jsonb("primary_categories").default(sql`'[]'::jsonb`), // ["groceries", "household"]
  averageInventoryValue: decimal("average_inventory_value", { precision: 10, scale: 2 }),
  monthlyFootTraffic: integer("monthly_foot_traffic"),
  
  // Partnership Status
  partnershipStatus: verificationStatusEnum("partnership_status").default('pending'),
  onboardedAt: timestamp("onboarded_at"),
  lastOrderDate: timestamp("last_order_date"),
  
  // Performance Metrics
  totalOrders: integer("total_orders").default(0),
  totalRevenue: decimal("total_revenue", { precision: 12, scale: 2 }).default('0'),
  averageRating: decimal("average_rating", { precision: 3, scale: 2 }).default('5.0'),
  
  // Revenue Sharing
  revenueSharePercentage: decimal("revenue_share_percentage", { precision: 4, scale: 2 }).default('70.0'), // 70% to shop, 25% platform, 5% ambassador
  
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Two-Way Rating System (Uber-style)
export const userRatings = pgTable("user_ratings", {
  id: serial("id").primaryKey(),
  raterId: integer("rater_id").references(() => users.id, { onDelete: 'cascade' }).notNull(), // Who gave the rating
  ratedUserId: integer("rated_user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(), // Who received the rating
  orderId: integer("order_id"), // Associated order/transaction
  ratingType: ratingTypeEnum("rating_type").notNull(),
  
  // Rating Details
  stars: integer("stars").notNull(), // 1-5 stars
  comment: text("comment"),
  tags: jsonb("tags").default(sql`'[]'::jsonb`), // ["fast", "friendly", "good quality"]
  
  // Uber-style specific feedback
  wouldRecommend: boolean("would_recommend").default(true),
  helpfulVotes: integer("helpful_votes").default(0), // Other users can vote if rating was helpful
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_ratings_rater").on(table.raterId),
  index("idx_ratings_rated_user").on(table.ratedUserId),
  index("idx_ratings_order").on(table.orderId),
]);

// Ambassador Performance Tracking
export const ambassadorPerformanceMetrics = pgTable("ambassador_performance_metrics", {
  id: serial("id").primaryKey(),
  ambassadorUserId: integer("ambassador_user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Performance Metrics
  weekStartDate: timestamp("week_start_date").notNull(),
  transactionsCoordinated: integer("transactions_coordinated").default(0),
  transactionsSuccessful: integer("transactions_successful").default(0),
  totalTransactionValue: decimal("total_transaction_value", { precision: 12, scale: 2 }).default('0'),
  averageResponseTime: integer("average_response_time"), // in minutes
  sellerSatisfactionScore: decimal("seller_satisfaction_score", { precision: 3, scale: 2 }).default('5.0'),
  buyerSatisfactionScore: decimal("buyer_satisfaction_score", { precision: 3, scale: 2 }).default('5.0'),
  
  // Quality Indicators
  escalationsCount: integer("escalations_count").default(0),
  complaintsCount: integer("complaints_count").default(0),
  performanceStatus: performanceStatusEnum("performance_status").default('good'),
  improvementAreas: jsonb("improvement_areas").default(sql`'[]'::jsonb`), // ["response_time", "communication"]
  
  // Calculated Scores
  overallScore: decimal("overall_score", { precision: 3, scale: 2 }).default('5.0'),
  efficiencyScore: decimal("efficiency_score", { precision: 3, scale: 2 }).default('5.0'),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_ambassador_performance_ambassador").on(table.ambassadorUserId),
  index("idx_ambassador_performance_week").on(table.weekStartDate),
]);

// Seller Feedback on Ambassador Performance
export const ambassadorSellerFeedback = pgTable("ambassador_seller_feedback", {
  id: serial("id").primaryKey(),
  ambassadorUserId: integer("ambassador_user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  sellerUserId: integer("seller_user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  transactionId: varchar("transaction_id", { length: 100 }), // Reference to the coordinated transaction
  
  // Feedback Details
  feedbackType: feedbackTypeEnum("feedback_type").notNull(),
  rating: integer("rating").notNull(), // 1-5 scale
  comments: text("comments"),
  
  // Context
  coordinationDuration: integer("coordination_duration"), // in minutes
  wasResolved: boolean("was_resolved").default(true),
  recommendToOthers: boolean("recommend_to_others").default(true),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_ambassador_feedback_ambassador").on(table.ambassadorUserId),
  index("idx_ambassador_feedback_seller").on(table.sellerUserId),
  index("idx_ambassador_feedback_transaction").on(table.transactionId),
]);

// Performance Alert System
export const ambassadorPerformanceAlerts = pgTable("ambassador_performance_alerts", {
  id: serial("id").primaryKey(),
  ambassadorUserId: integer("ambassador_user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Alert Details
  alertType: varchar("alert_type", { length: 50 }).notNull(), // "low_satisfaction", "high_response_time", "escalation_spike"
  severity: varchar("severity", { length: 20 }).notNull(), // "low", "medium", "high", "critical"
  description: text("description").notNull(),
  
  // Metrics Context
  triggerValue: decimal("trigger_value", { precision: 10, scale: 2 }),
  threshold: decimal("threshold", { precision: 10, scale: 2 }),
  metricType: varchar("metric_type", { length: 50 }), // "satisfaction_score", "response_time"
  
  // Resolution
  isResolved: boolean("is_resolved").default(false),
  resolvedAt: timestamp("resolved_at"),
  resolutionNotes: text("resolution_notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_ambassador_alerts_ambassador").on(table.ambassadorUserId),
  index("idx_ambassador_alerts_severity").on(table.severity),
  index("idx_ambassador_alerts_resolved").on(table.isResolved),
]);


// Ambassador Dispute Resolution System
export const ambassadorDisputes = pgTable("ambassador_disputes", {
  id: serial("id").primaryKey(),
  transactionId: varchar("transaction_id", { length: 100 }).notNull(),
  ambassadorUserId: integer("ambassador_user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  buyerUserId: integer("buyer_user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  sellerUserId: integer("seller_user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Dispute Details
  disputeType: ambassadorDisputeTypeEnum("dispute_type").notNull(),
  disputeStatus: ambassadorDisputeStatusEnum("dispute_status").default('open'),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  
  // Context Information
  orderValue: decimal("order_value", { precision: 10, scale: 2 }),
  coordinationStartTime: timestamp("coordination_start_time"),
  disputeRaisedBy: varchar("dispute_raised_by", { length: 20 }).notNull(), // 'buyer', 'seller', 'ambassador'
  
  // Evidence Collection
  evidenceFiles: jsonb("evidence_files").default(sql`'[]'::jsonb`), // Array of file URLs
  evidenceDescription: text("evidence_description"),
  
  // Resolution Tracking
  mediationAssignedTo: integer("mediation_assigned_to").references(() => users.id, { onDelete: 'set null' }),
  estimatedResolutionTime: timestamp("estimated_resolution_time"),
  actualResolutionTime: timestamp("actual_resolution_time"),
  resolutionSummary: text("resolution_summary"),
  
  // Compensation Details
  compensationAmount: decimal("compensation_amount", { precision: 10, scale: 2 }),
  compensationTo: varchar("compensation_to", { length: 20 }), // 'buyer', 'seller', 'ambassador'
  refundProcessed: boolean("refund_processed").default(false),
  
  // Escalation Info
  escalatedAt: timestamp("escalated_at"),
  escalationReason: text("escalation_reason"),
  priorityLevel: varchar("priority_level", { length: 20 }).default('normal'), // 'low', 'normal', 'high', 'urgent'
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_ambassador_disputes_transaction").on(table.transactionId),
  index("idx_ambassador_disputes_ambassador").on(table.ambassadorUserId),
  index("idx_ambassador_disputes_status").on(table.disputeStatus),
  index("idx_ambassador_disputes_priority").on(table.priorityLevel),
]);

// Dispute Resolution Actions & Communication
export const ambassadorDisputeActions = pgTable("ambassador_dispute_actions", {
  id: serial("id").primaryKey(),
  disputeId: integer("dispute_id").references(() => ambassadorDisputes.id, { onDelete: 'cascade' }).notNull(),
  performedBy: integer("performed_by").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Action Details
  actionType: varchar("action_type", { length: 50 }).notNull(), // 'message', 'status_change', 'evidence_upload', 'mediation_start', 'resolution'
  actionDescription: text("action_description").notNull(),
  
  // Communication
  messageContent: text("message_content"),
  attachments: jsonb("attachments").default(sql`'[]'::jsonb`),
  
  // Status Changes
  previousStatus: ambassadorDisputeStatusEnum("previous_status"),
  newStatus: ambassadorDisputeStatusEnum("new_status"),
  
  // Internal Notes (for admin/mediator)
  internalNotes: text("internal_notes"),
  isInternalAction: boolean("is_internal_action").default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_dispute_actions_dispute").on(table.disputeId),
  index("idx_dispute_actions_performer").on(table.performedBy),
  index("idx_dispute_actions_type").on(table.actionType),
]);

// Ambassador Mediation Tools
export const ambassadorMediationSessions = pgTable("ambassador_mediation_sessions", {
  id: serial("id").primaryKey(),
  disputeId: integer("dispute_id").references(() => ambassadorDisputes.id, { onDelete: 'cascade' }).notNull(),
  mediatorUserId: integer("mediator_user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Session Details
  sessionType: varchar("session_type", { length: 30 }).notNull(), // 'phone', 'video', 'in_person', 'whatsapp'
  scheduledTime: timestamp("scheduled_time"),
  actualStartTime: timestamp("actual_start_time"),
  duration: integer("duration"), // in minutes
  
  // Participants
  participantIds: jsonb("participant_ids").default(sql`'[]'::jsonb`), // Array of user IDs
  attendanceStatus: jsonb("attendance_status").default(sql`'{}'::jsonb`), // {userId: 'attended'|'no_show'|'cancelled'}
  
  // Session Outcome
  sessionNotes: text("session_notes"),
  agreementReached: boolean("agreement_reached").default(false),
  nextSteps: text("next_steps"),
  followUpRequired: boolean("follow_up_required").default(false),
  
  // Resolution Details
  proposedSolution: text("proposed_solution"),
  acceptedBySeller: boolean("accepted_by_seller"),
  acceptedByBuyer: boolean("accepted_by_buyer"),
  acceptedByAmbassador: boolean("accepted_by_ambassador"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_mediation_sessions_dispute").on(table.disputeId),
  index("idx_mediation_sessions_mediator").on(table.mediatorUserId),
  index("idx_mediation_sessions_scheduled").on(table.scheduledTime),
]);

// ========== AMBASSADOR RECRUITMENT SYSTEM ==========

// Ambassador Leads - Potential sellers recruited by ambassadors
export const ambassadorLeads = pgTable("ambassador_leads", {
  id: serial("id").primaryKey(),
  ambassadorId: integer("ambassador_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Lead Information
  fullName: varchar("full_name", { length: 200 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  businessName: varchar("business_name", { length: 200 }),
  businessType: businessTypeEnum("business_type").notNull(),
  
  // Location & Photos
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  address: text("address"),
  storefrontPhotoUrl: text("storefront_photo_url"),
  ownerPhotoUrl: text("owner_photo_url"),
  
  // Lead Status & Progress
  status: leadStatusEnum("status").default('new').notNull(),
  conversionProbability: integer("conversion_probability").default(50), // 0-100%
  notes: text("notes"),
  
  // Ghana-Specific
  ghanaCardNumber: varchar("ghana_card_number", { length: 50 }),
  preferredLanguage: varchar("preferred_language", { length: 20 }).default('english'),
  hasWhatsApp: boolean("has_whatsapp").default(true),
  
  // Tracking
  lastContactedAt: timestamp("last_contacted_at"),
  convertedAt: timestamp("converted_at"),
  convertedToUserId: integer("converted_to_user_id").references(() => users.id),
  
  // Offline Support
  syncStatus: syncStatusEnum("sync_status").default('pending'),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_ambassador_leads_ambassador").on(table.ambassadorId),
  index("idx_ambassador_leads_status").on(table.status),
  index("idx_ambassador_leads_phone").on(table.phone),
]);

// Ambassador Assistance Actions - Track all support activities
export const ambassadorAssistanceActions = pgTable("ambassador_assistance_actions", {
  id: serial("id").primaryKey(),
  ambassadorId: integer("ambassador_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Target (lead or existing seller)
  leadId: integer("lead_id").references(() => ambassadorLeads.id, { onDelete: 'cascade' }),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }),
  
  // Action Details
  assistanceType: assistanceTypeEnum("assistance_type").notNull(),
  subject: varchar("subject", { length: 200 }).notNull(),
  description: text("description"),
  
  // Templates & Content
  messageTemplate: varchar("message_template", { length: 100 }), // Reference to template used
  messageContent: text("message_content"),
  
  // Outcome & Follow-up
  wasSuccessful: boolean("was_successful"),
  responseReceived: boolean("response_received").default(false),
  followUpRequired: boolean("follow_up_required").default(false),
  followUpDate: timestamp("follow_up_date"),
  
  // SLA Tracking
  responseTimeMinutes: integer("response_time_minutes"),
  resolutionTimeMinutes: integer("resolution_time_minutes"),
  
  // Offline Support
  syncStatus: syncStatusEnum("sync_status").default('pending'),
  
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
}, (table) => [
  index("idx_assistance_actions_ambassador").on(table.ambassadorId),
  index("idx_assistance_actions_lead").on(table.leadId),
  index("idx_assistance_actions_seller").on(table.sellerId),
  index("idx_assistance_actions_type").on(table.assistanceType),
]);

// Ambassador Commission Ledger - Transparent earnings tracking
export const ambassadorCommissions = pgTable("ambassador_commissions", {
  id: serial("id").primaryKey(),
  ambassadorId: integer("ambassador_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Commission Event
  eventType: commissionEventEnum("event_type").notNull(),
  eventId: varchar("event_id", { length: 100 }).notNull(), // Reference to source event
  
  // Related Entities
  leadId: integer("lead_id").references(() => ambassadorLeads.id),
  sellerId: integer("seller_id").references(() => users.id),
  orderId: varchar("order_id", { length: 100 }),
  
  // Financial Details
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default('GHS'),
  status: commissionStatusEnum("status").default('pending').notNull(),
  
  // Calculation Context
  baseValue: decimal("base_value", { precision: 10, scale: 2 }), // What commission was calculated from
  commissionRate: decimal("commission_rate", { precision: 5, scale: 4 }), // e.g., 0.0500 for 5%
  
  // Payment Tracking
  payoutRequestId: integer("payout_request_id"),
  paidAt: timestamp("paid_at"),
  paymentReference: varchar("payment_reference", { length: 100 }),
  
  // Audit Trail
  calculatedBy: varchar("calculated_by", { length: 50 }).default('system'),
  approvedBy: integer("approved_by").references(() => users.id),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_commissions_ambassador").on(table.ambassadorId),
  index("idx_commissions_status").on(table.status),
  index("idx_commissions_event").on(table.eventType, table.eventId),
]);

// Ambassador Payout Requests - MoMo payout management
export const ambassadorPayoutRequests = pgTable("ambassador_payout_requests", {
  id: serial("id").primaryKey(),
  ambassadorId: integer("ambassador_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Payout Details
  requestedAmount: decimal("requested_amount", { precision: 10, scale: 2 }).notNull(),
  availableBalance: decimal("available_balance", { precision: 10, scale: 2 }).notNull(),
  status: varchar("status", { length: 20 }).default('pending'), // 'pending', 'processing', 'completed', 'failed'
  
  // Payment Method (Ghana Mobile Money)
  paymentProvider: paymentProviderEnum("payment_provider").notNull(),
  momoNumber: varchar("momo_number", { length: 20 }).notNull(),
  momoName: varchar("momo_name", { length: 200 }).notNull(),
  
  // Processing
  processedAt: timestamp("processed_at"),
  processedBy: integer("processed_by").references(() => users.id),
  transactionReference: varchar("transaction_reference", { length: 100 }),
  
  // Failure Handling
  failureReason: text("failure_reason"),
  retryCount: integer("retry_count").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_payout_requests_ambassador").on(table.ambassadorId),
  index("idx_payout_requests_status").on(table.status),
]);

// Mobile Money Payment Accounts
export const momoAccounts = pgTable("momo_accounts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  provider: paymentProviderEnum("provider").notNull(),
  phoneNumber: varchar("phone_number", { length: 20 }).notNull(),
  accountName: varchar("account_name", { length: 100 }),
  isDefault: boolean("is_default").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Mobile Money Transactions
export const momoTransactions = pgTable("momo_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  orderId: integer("order_id").references(() => orders.id, { onDelete: 'cascade' }),
  provider: paymentProviderEnum("provider").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default('GHS'),
  phoneNumber: varchar("phone_number", { length: 20 }).notNull(),
  reference: varchar("reference", { length: 100 }).unique().notNull(),
  providerReference: varchar("provider_reference", { length: 100 }),
  status: transactionStatusEnum("status").default('pending'),
  requestedAt: timestamp("requested_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  failureReason: text("failure_reason"),
});

// ========== ENHANCED AMBASSADOR PREMIUM SYSTEM ==========
// Sophisticated task-driven ambassador platform for business growth

// Ambassador Task Queue - Premium task management system
export const ambassadorTasks = pgTable("ambassador_tasks", {
  id: serial("id").primaryKey(),
  ambassadorId: integer("ambassador_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Task Classification
  taskType: taskTypeEnum("task_type").notNull(),
  priority: taskPriorityEnum("priority").default('medium'),
  status: taskStatusEnum("status").default('pending'),
  
  // Task Details
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  sellerTargetId: integer("seller_target_id").references(() => users.id, { onDelete: 'cascade' }),
  leadTargetId: integer("lead_target_id").references(() => ambassadorLeads.id, { onDelete: 'cascade' }),
  
  // Scheduling & SLA
  scheduledFor: timestamp("scheduled_for"),
  dueDate: timestamp("due_date"),
  expectedDuration: integer("expected_duration"), // minutes
  actualDuration: integer("actual_duration"), // minutes
  
  // Script & Guidance
  conversationScript: text("conversation_script"),
  objectives: jsonb("objectives").default(sql`'[]'::jsonb`),
  keyQuestions: jsonb("key_questions").default(sql`'[]'::jsonb`),
  
  // Outcome Tracking
  completedAt: timestamp("completed_at"),
  outcome: outcomeStatusEnum("outcome"),
  outcomeNotes: text("outcome_notes"),
  followUpRequired: boolean("follow_up_required").default(false),
  nextFollowUpDate: timestamp("next_follow_up_date"),
  
  // Metadata
  sourceAlert: integer("source_alert").references(() => ambassadorPerformanceAlerts.id),
  autoGenerated: boolean("auto_generated").default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_ambassador_tasks_ambassador").on(table.ambassadorId),
  index("idx_ambassador_tasks_priority").on(table.priority, table.status),
  index("idx_ambassador_tasks_due").on(table.dueDate),
  index("idx_ambassador_tasks_type").on(table.taskType),
]);

// Seller Health Dashboard - Revenue-weighted health scoring
export const sellerHealthMetrics = pgTable("seller_health_metrics", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  ambassadorId: integer("ambassador_id").references(() => users.id, { onDelete: 'cascade' }),
  
  // Health Scoring
  healthStatus: sellerHealthStatusEnum("health_status").notNull(),
  healthScore: decimal("health_score", { precision: 5, scale: 2 }).notNull(), // 0-100
  revenueWeight: decimal("revenue_weight", { precision: 5, scale: 4 }).default('1.0'), // Importance multiplier
  
  // Revenue Metrics
  monthlyRevenue: decimal("monthly_revenue", { precision: 12, scale: 2 }).default('0'),
  revenueChange: decimal("revenue_change", { precision: 5, scale: 2 }).default('0'), // % change
  averageOrderValue: decimal("average_order_value", { precision: 10, scale: 2 }).default('0'),
  
  // Performance Indicators
  averageRating: decimal("average_rating", { precision: 3, scale: 2 }).default('5.0'),
  ratingTrend: varchar("rating_trend", { length: 20 }).default('stable'), // improving, declining, stable
  totalRatings: integer("total_ratings").default(0),
  lowRatingCount: integer("low_rating_count").default(0),
  
  // Activity Metrics
  daysInactive: integer("days_inactive").default(0),
  lastOrderDate: timestamp("last_order_date"),
  orderFrequency: decimal("order_frequency", { precision: 5, scale: 2 }).default('0'), // orders per week
  
  // Risk Factors
  churnRisk: decimal("churn_risk", { precision: 5, scale: 2 }).default('0'), // 0-100%
  interventionNeeded: boolean("intervention_needed").default(false),
  lastInterventionDate: timestamp("last_intervention_date"),
  
  // Calculation metadata
  calculatedAt: timestamp("calculated_at").defaultNow(),
  dataQuality: decimal("data_quality", { precision: 3, scale: 2 }).default('1.0'), // 0-1 confidence
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_seller_health_seller").on(table.sellerId),
  index("idx_seller_health_ambassador").on(table.ambassadorId),
  index("idx_seller_health_status").on(table.healthStatus, table.interventionNeeded),
  index("idx_seller_health_score").on(table.healthScore.desc()),
]);

// Enhanced Lead-to-Activation Funnel
export const ambassadorLeadFunnel = pgTable("ambassador_lead_funnel", {
  id: serial("id").primaryKey(),
  ambassadorId: integer("ambassador_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  leadId: integer("lead_id").references(() => ambassadorLeads.id, { onDelete: 'cascade' }).notNull(),
  
  // Funnel Stage Tracking
  currentStage: varchar("current_stage", { length: 30 }).default('invited'), // invited, contacted, interested, onboarding, activated, first_sale
  stageHistory: jsonb("stage_history").default(sql`'[]'::jsonb`),
  conversionProbability: decimal("conversion_probability", { precision: 5, scale: 2 }).default('50'),
  
  // Lead Source & Attribution
  leadSource: leadSourceEnum("lead_source").notNull(),
  referralCode: varchar("referral_code", { length: 20 }),
  referralLink: text("referral_link"),
  qrCode: text("qr_code_url"),
  
  // Contact Tracking
  contactAttempts: integer("contact_attempts").default(0),
  successfulContacts: integer("successful_contacts").default(0),
  lastContactDate: timestamp("last_contact_date"),
  nextContactScheduled: timestamp("next_contact_scheduled"),
  
  // Engagement Metrics
  whatsappEngagement: jsonb("whatsapp_engagement").default(sql`'{}'::jsonb`),
  smsEngagement: jsonb("sms_engagement").default(sql`'{}'::jsonb`),
  callEngagement: jsonb("call_engagement").default(sql`'{}'::jsonb`),
  
  // Conversion Tracking
  convertedAt: timestamp("converted_at"),
  conversionValue: decimal("conversion_value", { precision: 10, scale: 2 }),
  firstSaleDate: timestamp("first_sale_date"),
  firstSaleValue: decimal("first_sale_value", { precision: 10, scale: 2 }),
  
  // Territory & Competition
  territoryCompetition: jsonb("territory_competition").default(sql`'{}'::jsonb`),
  competitorInteraction: boolean("competitor_interaction").default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_lead_funnel_ambassador").on(table.ambassadorId),
  index("idx_lead_funnel_lead").on(table.leadId),
  index("idx_lead_funnel_stage").on(table.currentStage),
  index("idx_lead_funnel_probability").on(table.conversionProbability.desc()),
]);

// Commission Ledger Enhancement - Transparent earnings system
export const ambassadorCommissionLedger = pgTable("ambassador_commission_ledger", {
  id: serial("id").primaryKey(),
  ambassadorId: integer("ambassador_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Commission Details
  commissionType: commissionTypeEnum("commission_type").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default('GHS'),
  status: commissionStatusEnum("status").default('pending'),
  
  // Source Attribution
  sourceType: varchar("source_type", { length: 30 }).notNull(), // sale, recruitment, retention, bonus
  sourceId: varchar("source_id", { length: 100 }), // orderId, leadId, etc.
  sellerInvolvedId: integer("seller_involved_id").references(() => users.id),
  
  // Calculation Details
  baseValue: decimal("base_value", { precision: 12, scale: 2 }), // Original transaction/recruitment value
  commissionRate: decimal("commission_rate", { precision: 5, scale: 4 }), // e.g., 0.0350 for 3.5%
  bonusMultiplier: decimal("bonus_multiplier", { precision: 3, scale: 2 }).default('1.0'),
  
  // Payout Management
  payoutBatch: varchar("payout_batch", { length: 50 }),
  payoutMethod: payoutMethodEnum("payout_method"),
  payoutScheduledDate: timestamp("payout_scheduled_date"),
  payoutExecutedDate: timestamp("payout_executed_date"),
  payoutReference: varchar("payout_reference", { length: 100 }),
  
  // Territory Performance
  territoryBonus: decimal("territory_bonus", { precision: 10, scale: 2 }).default('0'),
  tierBonus: decimal("tier_bonus", { precision: 10, scale: 2 }).default('0'),
  
  // Dispute Management
  disputed: boolean("disputed").default(false),
  disputeReason: text("dispute_reason"),
  disputeResolvedAt: timestamp("dispute_resolved_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_commission_ledger_ambassador").on(table.ambassadorId),
  index("idx_commission_ledger_status").on(table.status),
  index("idx_commission_ledger_type").on(table.commissionType),
  index("idx_commission_ledger_payout").on(table.payoutBatch),
]);

// Territory Management System
export const ambassadorTerritories = pgTable("ambassador_territories", {
  id: serial("id").primaryKey(),
  ambassadorId: integer("ambassador_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Territory Definition
  territoryName: varchar("territory_name", { length: 100 }).notNull(),
  territoryCode: varchar("territory_code", { length: 20 }).unique().notNull(),
  status: territoryStatusEnum("status").default('assigned'),
  
  // Geographic Boundaries
  centerLatitude: decimal("center_latitude", { precision: 10, scale: 8 }),
  centerLongitude: decimal("center_longitude", { precision: 11, scale: 8 }),
  radiusKm: decimal("radius_km", { precision: 5, scale: 2 }),
  boundaries: jsonb("boundaries"), // GeoJSON polygon
  
  // Territory Metrics
  totalSellers: integer("total_sellers").default(0),
  activeSellers: integer("active_sellers").default(0),
  monthlyRevenue: decimal("monthly_revenue", { precision: 12, scale: 2 }).default('0'),
  averageSellerHealth: decimal("average_seller_health", { precision: 5, scale: 2 }).default('100'),
  
  // Market Intelligence
  competitorDensity: decimal("competitor_density", { precision: 5, scale: 2 }).default('0'),
  marketPotential: decimal("market_potential", { precision: 5, scale: 2 }).default('50'), // 0-100
  saturationLevel: decimal("saturation_level", { precision: 5, scale: 2 }).default('0'), // 0-100
  
  // Route Optimization
  lastVisitedDate: timestamp("last_visited_date"),
  visitFrequency: integer("visit_frequency").default(7), // days
  optimalRoute: jsonb("optimal_route"),
  
  assignedAt: timestamp("assigned_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_ambassador_territories_ambassador").on(table.ambassadorId),
  index("idx_ambassador_territories_code").on(table.territoryCode),
  index("idx_ambassador_territories_status").on(table.status),
]);

// Intervention Tracking System
export const ambassadorInterventions = pgTable("ambassador_interventions", {
  id: serial("id").primaryKey(),
  ambassadorId: integer("ambassador_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  sellerTargetId: integer("seller_target_id").references(() => users.id, { onDelete: 'cascade' }),
  taskId: integer("task_id").references(() => ambassadorTasks.id, { onDelete: 'set null' }),
  
  // Intervention Details
  interventionType: interventionTypeEnum("intervention_type").notNull(),
  reason: text("reason").notNull(),
  urgencyLevel: taskPriorityEnum("urgency_level").default('medium'),
  
  // Execution Tracking
  scheduledAt: timestamp("scheduled_at"),
  executedAt: timestamp("executed_at"),
  duration: integer("duration"), // minutes
  location: varchar("location", { length: 200 }), // For in-person visits
  
  // Communication Details
  contactMethod: varchar("contact_method", { length: 30 }), // phone, whatsapp, sms, in_person
  conversationNotes: text("conversation_notes"),
  evidence: jsonb("evidence").default(sql`'[]'::jsonb`), // photos, recordings, screenshots
  
  // Outcome Assessment
  outcome: outcomeStatusEnum("outcome"),
  issuesResolved: jsonb("issues_resolved").default(sql`'[]'::jsonb`),
  issuesRemaining: jsonb("issues_remaining").default(sql`'[]'::jsonb`),
  sellerSatisfaction: integer("seller_satisfaction"), // 1-5 rating
  
  // Follow-up Planning
  followUpNeeded: boolean("follow_up_needed").default(false),
  followUpDate: timestamp("follow_up_date"),
  nextSteps: text("next_steps"),
  
  // Business Impact
  revenueImpact: decimal("revenue_impact", { precision: 10, scale: 2 }), // Estimated/actual
  healthScoreChange: decimal("health_score_change", { precision: 5, scale: 2 }),
  ratingImprovement: decimal("rating_improvement", { precision: 3, scale: 2 }),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_ambassador_interventions_ambassador").on(table.ambassadorId),
  index("idx_ambassador_interventions_seller").on(table.sellerTargetId),
  index("idx_ambassador_interventions_type").on(table.interventionType),
  index("idx_ambassador_interventions_outcome").on(table.outcome),
]);

// Daily Ambassador Performance Summary
export const ambassadorDailySummary = pgTable("ambassador_daily_summary", {
  id: serial("id").primaryKey(),
  ambassadorId: integer("ambassador_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  summaryDate: date("summary_date").notNull(),
  
  // Task Performance
  tasksCompleted: integer("tasks_completed").default(0),
  tasksOverdue: integer("tasks_overdue").default(0),
  averageTaskDuration: integer("average_task_duration"), // minutes
  
  // Intervention Results
  interventionsPerformed: integer("interventions_performed").default(0),
  successfulInterventions: integer("successful_interventions").default(0),
  sellersHelped: integer("sellers_helped").default(0),
  
  // Business Impact
  revenueGenerated: decimal("revenue_generated", { precision: 10, scale: 2 }).default('0'),
  leadsConverted: integer("leads_converted").default(0),
  commissionsEarned: decimal("commissions_earned", { precision: 10, scale: 2 }).default('0'),
  
  // Territory Coverage
  territoriesVisited: integer("territories_visited").default(0),
  travelDistance: decimal("travel_distance", { precision: 8, scale: 2 }), // km
  
  // Health Score Impact
  sellersImproved: integer("sellers_improved").default(0),
  averageHealthImprovement: decimal("average_health_improvement", { precision: 5, scale: 2 }).default('0'),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_ambassador_daily_summary_ambassador").on(table.ambassadorId),
  index("idx_ambassador_daily_summary_date").on(table.summaryDate.desc()),
  uniqueIndex("idx_ambassador_daily_summary_unique").on(table.ambassadorId, table.summaryDate),
]);

// Channels (Seller's social commerce storefronts)
export const channels = pgTable("channels", {
  id: serial("id").primaryKey(),
  sellerUserId: integer("seller_user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  handle: varchar("handle", { length: 50 }).unique().notNull(), // Public @handle for /channel/:handle URLs
  name: varchar("name", { length: 100 }).notNull(),
  bio: text("bio"), // Short bio/story
  description: text("description"), // Longer description
  profilePhotoUrl: text("profile_photo_url"),
  coverBannerUrl: text("cover_banner_url"),
  location: varchar("location", { length: 100 }), // City for delivery
  categories: jsonb("categories").default(sql`'[]'::jsonb`), // Product categories
  isVerified: boolean("is_verified").default(false),
  followersCount: integer("followers_count").default(0),
  postsCount: integer("posts_count").default(0), // Track content activity
  avgRating: decimal("avg_rating", { precision: 3, scale: 2 }).default('0'),
  totalRatings: integer("total_ratings").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Channel Follows
export const channelFollows = pgTable("channel_follows", {
  id: serial("id").primaryKey(),
  channelId: integer("channel_id").references(() => channels.id, { onDelete: 'cascade' }).notNull(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// ==================================================================
// UNIFIED OMNICHANNEL QUEUE MANAGEMENT SYSTEM
// Supports 6 customer entry points: QR, App, POS, Phone, WhatsApp, VIP
// ==================================================================

// Queue order status and priority enums
export const queueOrderStatusEnum = pgEnum('queue_order_status', ['pending', 'preparing', 'ready', 'completed', 'cancelled']);
export const queueOrderChannelEnum = pgEnum('queue_order_channel', ['qr', 'app', 'pos', 'phone', 'whatsapp', 'vip']);
export const queueOrderPriorityEnum = pgEnum('queue_order_priority', ['normal', 'medium', 'urgent', 'vip']);

// Main unified queue orders table
export const queueOrders = pgTable("queue_orders", {
  id: varchar("id", { length: 20 }).primaryKey(), // Format: Q001, Q002, etc.
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  customerName: varchar("customer_name", { length: 100 }).notNull(),
  customerPhone: varchar("customer_phone", { length: 20 }).notNull(),
  
  // Channel tracking - which entry point customer used
  channel: queueOrderChannelEnum("channel").notNull(),
  channelMetadata: jsonb("channel_metadata").default(sql`'{}'::jsonb`), // Store channel-specific data
  
  // Order details
  items: jsonb("items").notNull(), // Array of order items with quantities
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  specialInstructions: text("special_instructions"),
  
  // Queue management
  status: queueOrderStatusEnum("status").default('pending'),
  priority: queueOrderPriorityEnum("priority").default('normal'),
  queuePosition: integer("queue_position"),
  estimatedReadyTime: timestamp("estimated_ready_time"),
  actualReadyTime: timestamp("actual_ready_time"),
  
  // Order fulfillment
  orderType: varchar("order_type", { length: 20 }).default('pickup'), // pickup, delivery
  deliveryAddress: text("delivery_address"),
  
  // Payment tracking
  paymentStatus: varchar("payment_status", { length: 20 }).default('pending'), // pending, paid, mobile_money_sent
  paymentMethod: varchar("payment_method", { length: 20 }), // cash, mobile_money, credit
  paymentReference: varchar("payment_reference", { length: 100 }),
  
  // Ghana-specific features
  momoProvider: paymentProviderEnum("momo_provider"), // mtn_momo, vodafone_cash
  momoNumber: varchar("momo_number", { length: 20 }),
  
  // Analytics & performance tracking
  timeInQueue: integer("time_in_queue"), // in minutes
  customerSatisfactionRating: integer("customer_satisfaction_rating"), // 1-5 stars
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_queue_orders_seller").on(table.sellerId),
  index("idx_queue_orders_status").on(table.status),
  index("idx_queue_orders_channel").on(table.channel),
  index("idx_queue_orders_priority").on(table.priority),
  index("idx_queue_orders_created").on(table.createdAt),
]);

// Queue notifications tracking - SMS, WhatsApp, calls
export const queueNotifications = pgTable("queue_notifications", {
  id: serial("id").primaryKey(),
  orderId: varchar("order_id", { length: 20 }).references(() => queueOrders.id, { onDelete: 'cascade' }).notNull(),
  
  // Notification details
  channel: varchar("channel", { length: 20 }).notNull(), // sms, whatsapp, call, push
  message: text("message").notNull(),
  recipient: varchar("recipient", { length: 20 }).notNull(), // phone number
  
  // Delivery tracking
  status: notificationStatusEnum("status").default('queued'),
  providerResponse: jsonb("provider_response").default(sql`'{}'::jsonb`),
  sentAt: timestamp("sent_at"),
  deliveredAt: timestamp("delivered_at"),
  failureReason: text("failure_reason"),
  
  // Ghana context
  language: varchar("language", { length: 10 }).default('en'), // en, tw, ga
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_queue_notifications_order").on(table.orderId),
  index("idx_queue_notifications_status").on(table.status),
  index("idx_queue_notifications_channel").on(table.channel),
]);

// Queue analytics for seller performance tracking
export const queueAnalytics = pgTable("queue_analytics", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Time period
  analyticsDate: timestamp("analytics_date").notNull(),
  
  // Volume metrics by channel
  totalOrders: integer("total_orders").default(0),
  qrOrders: integer("qr_orders").default(0),
  appOrders: integer("app_orders").default(0),
  posOrders: integer("pos_orders").default(0),
  phoneOrders: integer("phone_orders").default(0),
  whatsappOrders: integer("whatsapp_orders").default(0),
  vipOrders: integer("vip_orders").default(0),
  
  // Performance metrics
  averageQueueTime: decimal("average_queue_time", { precision: 8, scale: 2 }).default('0'), // minutes
  averagePreparationTime: decimal("average_preparation_time", { precision: 8, scale: 2 }).default('0'),
  onTimeCompletionRate: decimal("on_time_completion_rate", { precision: 5, scale: 2 }).default('100'),
  customerSatisfactionAvg: decimal("customer_satisfaction_avg", { precision: 3, scale: 2 }).default('5'),
  
  // Additional metrics columns added during implementation
  totalRevenue: decimal("total_revenue", { precision: 12, scale: 2 }).default('0'),
  averageOrderValue: decimal("average_order_value", { precision: 8, scale: 2 }).default('0'),
  successfulOrders: integer("successful_orders").default(0),
  cancelledOrders: integer("cancelled_orders").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_queue_analytics_seller_date").on(table.sellerId, table.analyticsDate),
  // Unique constraint for ON CONFLICT upserts in analytics updates
  uniqueIndex("unique_seller_analytics_date").on(table.sellerId, table.analyticsDate),
]);

// QR codes for walk-in customer ordering
export const sellerQRCodes = pgTable("seller_qr_codes", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // QR code details
  qrCode: varchar("qr_code", { length: 100 }).unique().notNull(), // unique QR identifier
  qrCodeUrl: text("qr_code_url"), // URL for QR image
  landingPageUrl: text("landing_page_url").notNull(), // Where QR leads to
  
  // Usage tracking
  scansTotal: integer("scans_total").default(0),
  scansThisWeek: integer("scans_this_week").default(0),
  lastScannedAt: timestamp("last_scanned_at"),
  
  // Status
  isActive: boolean("is_active").default(true),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_seller_qr_codes_seller").on(table.sellerId),
]);

// Posts (Products, Status, Stories) - social media style
export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  channelId: integer("channel_id").references(() => channels.id, { onDelete: 'cascade' }).notNull(),
  type: postTypeEnum("type").notNull(),
  mediaUrls: jsonb("media_urls").default(sql`'[]'::jsonb`),
  mediaType: mediaTypeEnum("media_type").default('image'),
  videoDuration: integer("video_duration"), // in seconds for video posts
  thumbnailUrl: text("thumbnail_url"), // video thumbnail or main image
  voiceDescriptionUrl: text("voice_description_url"), // Traditional market voice descriptions
  caption: text("caption"),
  price: decimal("price", { precision: 10, scale: 2 }),
  originalPrice: decimal("original_price", { precision: 10, scale: 2 }), // for discount display
  quantity: integer("quantity"),
  category: varchar("category", { length: 100 }), // Ghana product categories
  location: varchar("location", { length: 100 }), // Seller location
  tags: jsonb("tags").default(sql`'[]'::jsonb`),
  likesCount: integer("likes_count").default(0),
  sharesCount: integer("shares_count").default(0),
  commentsCount: integer("comments_count").default(0),
  viewsCount: integer("views_count").default(0), // Track video views
  isPromoted: boolean("is_promoted").default(false), // For boosted posts
  expiresAt: timestamp("expires_at"), // For stories (24h)
  createdAt: timestamp("created_at").defaultNow(),
});

// Message Threads for DMs
export const threads = pgTable("threads", {
  id: serial("id").primaryKey(),
  buyerId: integer("buyer_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  lastMessageAt: timestamp("last_message_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Messages with WhatsApp Business-style rich content
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").references(() => conversations.id, { onDelete: 'cascade' }).notNull(),
  senderId: integer("sender_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  messageType: messageTypeEnum("message_type").default('text'),
  content: text("content"), // Main text content
  mediaUrls: jsonb("media_urls").default(sql`'[]'::jsonb`),
  
  // WhatsApp Business-style structured content
  orderId: integer("order_id").references(() => orders.id),
  orderData: jsonb("order_data").default(sql`'{}'::jsonb`), // Order summary for order messages
  productData: jsonb("product_data").default(sql`'{}'::jsonb`), // Product info for product messages
  catalogData: jsonb("catalog_data").default(sql`'{}'::jsonb`), // Product catalog for catalog messages
  
  // EMPAWA UNIQUE: Financial & Trust Message Types
  creditOfferData: jsonb("credit_offer_data").default(sql`'{}'::jsonb`), // Credit terms, limits, approval status
  followerRequestData: jsonb("follower_request_data").default(sql`'{}'::jsonb`), // Follower request with perks
  trustVerificationData: jsonb("trust_verification_data").default(sql`'{}'::jsonb`), // Ghana Card, payment history, social proof
  
  // System and status messages
  isSystemMessage: boolean("is_system_message").default(false),
  systemType: varchar("system_type", { length: 50 }), // order_created, payment_received, order_shipped, etc
  
  // Message status tracking
  status: messageStatusEnum("status").default('sent'),
  readAt: timestamp("read_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Orders with MoMo integration (P0: Add shareId for attribution)
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  buyerId: integer("buyer_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  conversationId: integer("conversation_id").references(() => conversations.id),
  postId: integer("post_id").references(() => posts.id),
  shareId: varchar("share_id", { length: 50 }), // CRITICAL: Track share attribution
  status: orderStatusEnum("status").default('pending'),
  paymentMethod: paymentMethodEnum("payment_method").notNull(),
  
  // EMPAWA UNIQUE: Credit Sales Integration
  isCreditSale: boolean("is_credit_sale").default(false),
  creditTermDays: integer("credit_term_days"), // 7, 14, 30 day credit terms
  creditDueDate: timestamp("credit_due_date"),
  creditApprovalRequired: boolean("credit_approval_required").default(false),
  creditScore: integer("credit_score"), // Buyer's credit score at time of order
  
  // EMPAWA UNIQUE: Trust & Social Features
  requiresFollowerStatus: boolean("requires_follower_status").default(false),
  followerDiscountPercent: decimal("follower_discount_percent", { precision: 5, scale: 2 }).default('0'),
  trustLevel: varchar("trust_level", { length: 20 }).default('new'), // new, trusted, verified, premium
  socialProof: jsonb("social_proof").default(sql`'{}'::jsonb`), // mutual connections, past orders, reviews
  
  // EMPAWA UNIQUE: Financial Operating System Features  
  empawaCoinReward: integer("empawa_coin_reward").default(0),
  creditScoreImpact: integer("credit_score_impact").default(0), // Positive/negative impact
  autoSavingsAmount: decimal("auto_savings_amount", { precision: 10, scale: 2 }).default('0'), // Digital Safe integration
  
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  deliveryFee: decimal("delivery_fee", { precision: 10, scale: 2 }).default('0'),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  deliveryAddress: text("delivery_address"),
  deliveryNotes: text("delivery_notes"),
  estimatedDelivery: timestamp("estimated_delivery"),
  trackingNumber: varchar("tracking_number", { length: 100 }),
  
  // EMPAWA UNIQUE: Anti-Bypass Moat Defense
  antiBypassToken: varchar("anti_bypass_token", { length: 50 }), // Unique token to prevent external checkout
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`), // Store additional tracking, attribution data
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Order Items for WhatsApp Business-style detailed orders
export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id, { onDelete: 'cascade' }).notNull(),
  postId: integer("post_id").references(() => posts.id),
  productName: varchar("product_name", { length: 200 }).notNull(),
  productImage: text("product_image"),
  quantity: integer("quantity").notNull().default(1),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  specifications: jsonb("specifications").default(sql`'{}'::jsonb`), // size, color, variant
  createdAt: timestamp("created_at").defaultNow(),
});

// Ghana-Style Order Tracking System - Real-time status management
export const ghanaOrderTracking = pgTable("ghana_order_tracking", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id, { onDelete: 'cascade' }).notNull().unique(),
  trackingToken: varchar("tracking_token", { length: 12 }).notNull().unique(), // Short, unguessable token
  
  // Order Status & Timeline
  currentStatus: ghanaOrderStatusEnum("current_status").default('received'),
  paymentStatus: paymentStatusEnum("payment_status").default('pending'),
  
  // Queue Management
  queuePosition: integer("queue_position").default(0),
  estimatedReadyTime: timestamp("estimated_ready_time"),
  estimatedMinutes: integer("estimated_minutes"), // 8-12 minutes window
  
  // Customer Info & Preferences  
  customerName: varchar("customer_name", { length: 100 }).notNull(),
  customerPhone: varchar("customer_phone", { length: 20 }).notNull(),
  notificationPreference: notificationPreferenceEnum("notification_preference").default('both'),
  
  // Seller Info
  sellerName: varchar("seller_name", { length: 100 }).notNull(),
  sellerPhone: varchar("seller_phone", { length: 20 }).notNull(),
  pickupLocation: text("pickup_location").notNull(),
  
  // Real-time Updates
  lastStatusUpdate: timestamp("last_status_update").defaultNow(),
  isActive: boolean("is_active").default(true),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Order Queue Management - Kitchen flow tracking
export const orderQueue = pgTable("order_queue", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  orderId: integer("order_id").references(() => orders.id, { onDelete: 'cascade' }).notNull(),
  trackingId: integer("tracking_id").references(() => ghanaOrderTracking.id, { onDelete: 'cascade' }).notNull(),
  
  // Queue Position & Timing
  position: integer("position").notNull(),
  estimatedPrepTime: integer("estimated_prep_time").default(15), // minutes
  actualPrepTime: integer("actual_prep_time"), // for analytics
  
  // Queue Status
  status: queueStatusEnum("status").default('waiting'),
  enteredQueueAt: timestamp("entered_queue_at").defaultNow(),
  startedPrepAt: timestamp("started_prep_at"),
  readyAt: timestamp("ready_at"),
  pickedUpAt: timestamp("picked_up_at"),
  
  // Seller Notes
  kitchenNotes: text("kitchen_notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Multi-Channel Notifications - SMS/WhatsApp delivery tracking
export const orderNotifications = pgTable("order_notifications", {
  id: serial("id").primaryKey(),
  trackingId: integer("tracking_id").references(() => ghanaOrderTracking.id, { onDelete: 'cascade' }).notNull(),
  
  // Notification Details
  channel: notificationChannelEnum("channel").notNull(),
  recipientPhone: varchar("recipient_phone", { length: 20 }).notNull(),
  message: text("message").notNull(),
  statusTrigger: ghanaOrderStatusEnum("status_trigger").notNull(), // Which status change triggered this
  
  // Delivery Status
  status: notificationStatusEnum("status").default('queued'),
  sentAt: timestamp("sent_at"),
  deliveredAt: timestamp("delivered_at"),
  failureReason: text("failure_reason"),
  
  // Analytics
  providerId: varchar("provider_id", { length: 50 }), // MTN, Vodafone, etc.
  cost: decimal("cost", { precision: 10, scale: 4 }).default('0'), // SMS cost tracking
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Order Status History - Audit trail for Ghana tracking
export const orderStatusHistory = pgTable("order_status_history", {
  id: serial("id").primaryKey(),
  trackingId: integer("tracking_id").references(() => ghanaOrderTracking.id, { onDelete: 'cascade' }).notNull(),
  
  // Status Change Details
  fromStatus: ghanaOrderStatusEnum("from_status"),
  toStatus: ghanaOrderStatusEnum("to_status").notNull(),
  changedBy: integer("changed_by").references(() => users.id), // seller who updated status
  changeMethod: varchar("change_method", { length: 20 }).default('manual'), // manual, webhook, auto
  
  // Timing Analytics
  timeInPreviousStatus: integer("time_in_previous_status"), // seconds
  queuePositionChange: integer("queue_position_change"), // +1/-1/0
  
  // Context
  notes: text("notes"),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`), // webhook payload, system context
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Credit Ledger Entries (Silent backbone for bankable profiles)
export const ledgerEntries = pgTable("ledger_entries", {
  id: serial("id").primaryKey(),
  sellerUserId: integer("seller_user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  counterpartyType: varchar("counterparty_type", { length: 20 }).notNull(), // buyer, supplier
  counterpartyName: varchar("counterparty_name", { length: 100 }).notNull(),
  counterpartyPhone: varchar("counterparty_phone", { length: 20 }),
  entryType: entryTypeEnum("entry_type").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default('GHS'),
  dueDate: timestamp("due_date"),
  orderId: integer("order_id").references(() => orders.id),
  status: ledgerStatusEnum("status").default('open'),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Credit Profiles for loan-readiness scoring
export const creditProfiles = pgTable("credit_profiles", {
  sellerUserId: integer("seller_user_id").primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  scoreV1: integer("score_v1").default(0), // 0-100
  totalSales90d: decimal("total_sales_90d", { precision: 10, scale: 2 }).default('0'),
  creditSales90d: decimal("credit_sales_90d", { precision: 10, scale: 2 }).default('0'),
  onTimeRepaymentsRate: decimal("on_time_repayments_rate", { precision: 5, scale: 2 }).default('0'),
  disputesRate: decimal("disputes_rate", { precision: 5, scale: 2 }).default('0'),
  lastCalcAt: timestamp("last_calc_at"),
});

// Live Auctions (pseudo-live to start)
export const auctions = pgTable("auctions", {
  id: serial("id").primaryKey(),
  sellerUserId: integer("seller_user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  startAt: timestamp("start_at").notNull(),
  endAt: timestamp("end_at").notNull(),
  status: auctionStatusEnum("status").default('scheduled'),
  streamType: varchar("stream_type", { length: 20 }).default('pseudo_live'),
  viewersCount: integer("viewers_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Auction Lots
export const auctionLots = pgTable("auction_lots", {
  id: serial("id").primaryKey(),
  auctionId: integer("auction_id").references(() => auctions.id, { onDelete: 'cascade' }).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  startPrice: decimal("start_price", { precision: 10, scale: 2 }).notNull(),
  currentHighestBid: decimal("current_highest_bid", { precision: 10, scale: 2 }),
  highestBidderId: integer("highest_bidder_id").references(() => users.id),
  closesAt: timestamp("closes_at").notNull(),
  status: varchar("status", { length: 20 }).default('active'),
  mediaUrls: jsonb("media_urls").default(sql`'[]'::jsonb`),
});

// Auction Bids
export const bids = pgTable("bids", {
  id: serial("id").primaryKey(),
  lotId: integer("lot_id").references(() => auctionLots.id, { onDelete: 'cascade' }).notNull(),
  bidderId: integer("bidder_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Daily Rewards & Gamification
export const dailyRewards = pgTable("daily_rewards", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  date: timestamp("date").notNull(),
  streakDay: integer("streak_day").notNull(),
  coinsEarned: integer("coins_earned").notNull(),
  claimed: boolean("claimed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Buyer Challenges/Quests
export const challenges = pgTable("challenges", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  type: varchar("type", { length: 50 }).notNull(), // visit_shops, save_items, share_items
  target: integer("target").notNull(),
  progress: integer("progress").default(0),
  reward: integer("reward").notNull(), // coins
  completed: boolean("completed").default(false),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Lucky Draw Entries
export const luckyDrawEntries = pgTable("lucky_draw_entries", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  orderId: integer("order_id").references(() => orders.id),
  drawDate: timestamp("draw_date").notNull(),
  entries: integer("entries").default(1),
  createdAt: timestamp("created_at").defaultNow(),
});

// Reports & Moderation
export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  reporterId: integer("reporter_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  targetType: varchar("target_type", { length: 20 }).notNull(), // user, post, order, auction
  targetId: integer("target_id").notNull(),
  reason: varchar("reason", { length: 100 }).notNull(),
  description: text("description"),
  status: reportStatusEnum("status").default('open'),
  createdAt: timestamp("created_at").defaultNow(),
});

// KYC Verifications
export const verifications = pgTable("verifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  type: varchar("type", { length: 20 }).notNull(), // phone, ghana_card
  status: verificationStatusEnum("status").default('pending'),
  evidenceUrl: text("evidence_url"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Referrals
export const referrals = pgTable("referrals", {
  id: serial("id").primaryKey(),
  referrerId: integer("referrer_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  refereeId: integer("referee_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  status: varchar("status", { length: 20 }).default('pending'), // pending, qualified
  qualifiedAt: timestamp("qualified_at"),
  rewardGiven: boolean("reward_given").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// ============ PHASE 1 TRUST SYSTEM ============

// Seller Reviews - Core buyer → seller rating system
export const sellerReviews = pgTable("seller_reviews", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  buyerId: integer("buyer_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  orderId: integer("order_id").references(() => orders.id, { onDelete: 'cascade' }),
  rating: integer("rating").notNull(), // 1-5 stars
  
  // Category ratings for detailed feedback
  productQuality: integer("product_quality"), // 1-5
  communication: integer("communication"), // 1-5
  punctuality: integer("punctuality"), // 1-5 (pickup timing)
  
  reviewText: text("review_text"),
  reviewPhotos: jsonb("review_photos").default(sql`'[]'::jsonb`), // Photo reviews
  isVerified: boolean("is_verified").default(false), // Verified purchase
  isAnonymous: boolean("is_anonymous").default(false),
  
  // Helpful votes for review quality
  helpfulVotes: integer("helpful_votes").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Seller Badges - Visual trust indicators  
export const sellerBadges = pgTable("seller_badges", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  badgeType: varchar("badge_type", { length: 50 }).notNull(), // bronze_seller, silver_merchant, gold_trader, diamond_vendor
  specialBadge: varchar("special_badge", { length: 50 }), // quick_responder, reliable_reserve, photo_pro, market_veteran
  
  // Badge criteria tracking
  totalSales: integer("total_sales").default(0),
  avgRating: decimal("avg_rating", { precision: 3, scale: 2 }).default('0'),
  responseTimeMinutes: integer("response_time_minutes").default(999),
  pickupReliabilityRate: decimal("pickup_reliability_rate", { precision: 5, scale: 2 }).default('0'), // % of successful pickups
  
  // Badge status
  earnedAt: timestamp("earned_at").defaultNow(),
  isActive: boolean("is_active").default(true),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Enums for reservation system
export const reservationStatusEnum = pgEnum('reservation_status', [
  'pending',      // Just created, waiting for seller confirmation
  'confirmed',    // Seller confirmed, buyer can pickup
  'preparing',    // Seller is preparing the order (like Uber Eats "preparing")
  'ready',        // Ready for pickup (like Instacart "ready")
  'picked_up',    // Successfully completed
  'no_show',      // Buyer didn't show up
  'cancelled',    // Cancelled by buyer or seller
  'expired'       // Passed pickup window
]);

export const reservationReminderEnum = pgEnum('reservation_reminder', [
  'none',
  '15_min',
  '30_min', 
  '1_hour',
  '2_hours'
]);

// Two-tier reservation system based on Ghana psychology
export const reservationTierEnum = pgEnum('reservation_tier', [
  'basic',    // GH₵2 - Hold item, best effort timing (social bundle mindset)
  'express'   // GH₵5 - 15-minute guarantee (full data bundle mindset) 
]);

// World-Class Reservation System - Uber Eats/Instacart Inspired
export const reservations = pgTable("reservations", {
  id: serial("id").primaryKey(),
  buyerId: integer("buyer_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Cart/order data (enhanced for Ghana markets)
  cartItems: jsonb("cart_items").notNull(), // Product details, quantities, prices, voice descriptions
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  reservationFee: decimal("reservation_fee", { precision: 10, scale: 2 }).default('2.00'), // GH₵2.00 Basic, GH₵5.00 Express
  reservationTier: reservationTierEnum("reservation_tier").default('basic'), // Basic vs Express service
  guaranteeDeadline: timestamp("guarantee_deadline"), // For Express: must be ready within 15 min
  ambassadorUserId: integer("ambassador_user_id").references(() => users.id), // Which ambassador facilitated
  ambassadorCommission: decimal("ambassador_commission", { precision: 10, scale: 2 }).default('0.00'), // Ambassador earnings
  
  // Uber Eats-style pickup timing
  scheduledPickupTime: timestamp("scheduled_pickup_time").notNull(),
  pickupWindowStart: timestamp("pickup_window_start").notNull(), // 15-min window like Instacart
  pickupWindowEnd: timestamp("pickup_window_end").notNull(),
  actualPickupTime: timestamp("actual_pickup_time"),
  estimatedPrepTime: integer("estimated_prep_time").default(15), // minutes
  
  // Location & instructions (Ghana context)
  pickupLocation: varchar("pickup_location", { length: 200 }),
  marketStallNumber: varchar("market_stall_number", { length: 50 }), // "A123", "Block B-45"
  pickupInstructions: text("pickup_instructions"), // "Ask for Akosua at the yam stall"
  specialInstructions: text("special_instructions"),
  
  // Status & tracking
  status: reservationStatusEnum("status").default('pending'),
  sellerConfirmedAt: timestamp("seller_confirmed_at"),
  preparationStartedAt: timestamp("preparation_started_at"),
  readyForPickupAt: timestamp("ready_for_pickup_at"),
  
  // Ghana-specific features
  momoPaymentRequired: boolean("momo_payment_required").default(false), // Pay on pickup vs pre-pay
  acceptsPartialPayment: boolean("accepts_partial_payment").default(true), // Traditional market flexibility
  reminderPreference: reservationReminderEnum("reminder_preference").default('30_min'),
  
  // Trust & reliability tracking
  buyerReliabilityScore: decimal("buyer_reliability_score", { precision: 3, scale: 2 }).default('5.0'),
  sellerPromiseTime: integer("seller_promise_time"), // What seller promised (minutes)
  actualPrepTime: integer("actual_prep_time"), // How long it actually took
  
  // Express tier guarantee tracking
  isExpressTier: boolean("is_express_tier").default(false), // Generated from tier
  guaranteeMet: boolean("guarantee_met"), // Did seller meet 15-min Express guarantee?
  guaranteeMissedBy: integer("guarantee_missed_by"), // Minutes over guarantee (penalty tracking)
  
  // Communication
  lastBuyerPing: timestamp("last_buyer_ping"), // When buyer last checked status
  remindersSent: integer("reminders_sent").default(0),
  
  // Cancellation data
  cancelledBy: varchar("cancelled_by", { length: 10 }), // 'buyer', 'seller', 'system'
  cancellationReason: varchar("cancellation_reason", { length: 100 }),
  refundAmount: decimal("refund_amount", { precision: 10, scale: 2 }),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_reservations_buyer").on(table.buyerId),
  index("idx_reservations_seller").on(table.sellerId),
  index("idx_reservations_status").on(table.status),
  index("idx_reservations_pickup_time").on(table.scheduledPickupTime),
]);

// Seller Availability System - Uber Eats Restaurant Hours Inspired
export const sellerAvailability = pgTable("seller_availability", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Ghana market hours (early morning to evening)
  dayOfWeek: integer("day_of_week").notNull(), // 0=Sunday, 1=Monday, etc.
  openTime: varchar("open_time", { length: 5 }).default('06:00'), // "06:00" format
  closeTime: varchar("close_time", { length: 5 }).default('18:00'), // "18:00" format
  isOpen: boolean("is_open").default(true),
  
  // Uber Eats-style prep time management
  avgPrepTime: integer("avg_prep_time").default(15), // minutes
  maxPrepTime: integer("max_prep_time").default(45), // busy period buffer
  instantReservations: boolean("instant_reservations").default(false), // Auto-accept like Uber
  
  // Ghana-specific availability
  takesAdvanceOrders: boolean("takes_advance_orders").default(true), // Traditional market planning
  maxAdvanceHours: integer("max_advance_hours").default(24), // How far ahead they accept
  breakStart: varchar("break_start", { length: 5 }), // "12:00" lunch break
  breakEnd: varchar("break_end", { length: 5 }), // "13:00"
  
  // Capacity management
  maxConcurrentReservations: integer("max_concurrent_reservations").default(5),
  currentReservations: integer("current_reservations").default(0),
  
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_seller_availability_seller").on(table.sellerId),
  index("idx_seller_availability_day").on(table.dayOfWeek),
]);

// Seller Temporary Availability Overrides
export const sellerAvailabilityOverrides = pgTable("seller_availability_overrides", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  date: varchar("date", { length: 10 }).notNull(), // "2025-09-04" format
  isAvailable: boolean("is_available").default(false),
  openTime: varchar("open_time", { length: 5 }),
  closeTime: varchar("close_time", { length: 5 }),
  reason: varchar("reason", { length: 100 }), // "Funeral", "Market Association Meeting", etc.
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_availability_overrides_seller_date").on(table.sellerId, table.date),
]);

// Buyer Trust Scores - Track buyer reliability  
export const buyerTrustScores = pgTable("buyer_trust_scores", {
  buyerId: integer("buyer_id").primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  
  // Trust metrics
  totalReservations: integer("total_reservations").default(0),
  successfulPickups: integer("successful_pickups").default(0),
  noShows: integer("no_shows").default(0),
  pickupReliabilityRate: decimal("pickup_reliability_rate", { precision: 5, scale: 2 }).default('100.00'),
  
  // Behavioral scoring
  avgRatingGiven: decimal("avg_rating_given", { precision: 3, scale: 2 }).default('5.00'), // How they rate sellers
  reviewsCount: integer("reviews_count").default(0),
  communicationScore: decimal("communication_score", { precision: 3, scale: 2 }).default('5.00'),
  
  // Trust level
  trustLevel: varchar("trust_level", { length: 20 }).default('new'), // new, reliable, trusted, verified
  
  lastUpdated: timestamp("last_updated").defaultNow(),
});

// Ghana-specific unit system for products (moved here to avoid forward reference)
export const productUnitEnum = pgEnum('product_unit', [
  'piece', 'pieces', 'kg', 'g', 'lbs', 'bag', 'bags', 'sack', 'sacks',
  'bowl', 'bowls', 'cup', 'cups', 'sachet', 'sachets', 'bottle', 'bottles',
  'tin', 'tins', 'carton', 'cartons', 'dozen', 'bundle', 'bunch'
]);

// Legacy tables to maintain compatibility (will be deprecated)
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  icon: varchar("icon", { length: 50 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id).notNull(),
  categoryId: integer("category_id").references(() => categories.id),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  voiceDescriptionUrl: text("voice_description_url"), // Traditional market voice descriptions
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  imageUrl: text("image_url"),
  isAvailable: boolean("is_available").default(true),
  
  // Ghana-specific unit support
  unit: productUnitEnum("unit").default('piece'),
  
  // PHASE 3: Smart Catalog - Usage Tracking & Popularity Metrics
  salesCount: integer("sales_count").default(0), // Total number of times sold
  lastSoldAt: timestamp("last_sold_at"), // When last sold (for recency)
  popularityScore: decimal("popularity_score", { precision: 8, scale: 4 }).default('0.0000'), // Calculated popularity
  trendingScore: decimal("trending_score", { precision: 8, scale: 4 }).default('0.0000'), // Recent sales velocity
  weeklyPickCount: integer("weekly_pick_count").default(0), // Times selected this week (reset weekly)
  monthlyPickCount: integer("monthly_pick_count").default(0), // Times selected this month
  
  // Quick Add Support - More flexible requirements for inline addition
  quickAdd: boolean("quick_add").default(false), // Was this added via quick-add?
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  // Smart catalog indexes for Ghana's offline-first performance
  index("idx_products_seller_popularity").on(table.sellerId, table.popularityScore.desc()),
  index("idx_products_seller_trending").on(table.sellerId, table.trendingScore.desc()),
  index("idx_products_seller_recent").on(table.sellerId, table.lastSoldAt.desc()),
  index("idx_products_quick_search").on(table.sellerId, table.name),
]);

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  buyerId: integer("buyer_id").references(() => users.id).notNull(),
  sellerId: integer("seller_id").references(() => users.id).notNull(),
  productId: integer("product_id").references(() => products.id).notNull(),
  quantity: integer("quantity").notNull(),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  paymentType: varchar("payment_type", { length: 20 }).notNull(),
  paymentStatus: varchar("payment_status", { length: 20 }).notNull(),
  orderStatus: varchar("order_status", { length: 20 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const creditLedger = pgTable("credit_ledger", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id).notNull(),
  buyerId: integer("buyer_id").references(() => users.id).notNull(),
  transactionId: integer("transaction_id").references(() => transactions.id),
  creditAmount: decimal("credit_amount", { precision: 10, scale: 2 }).notNull(),
  paidAmount: decimal("paid_amount", { precision: 10, scale: 2 }).default("0"),
  remainingAmount: decimal("remaining_amount", { precision: 10, scale: 2 }).notNull(),
  dueDate: timestamp("due_date"),
  status: varchar("status", { length: 20 }).notNull(),
  notes: text("notes"),
  
  // Offline sync support for Ghana's unreliable connectivity
  idempotencyKey: varchar("idempotency_key", { length: 100 }).unique(), // Prevents duplicate credit entries
  clientId: varchar("client_id", { length: 50 }), // Which device created this entry
  clientTimestamp: timestamp("client_timestamp"), // When entry was created on device
  syncStatus: syncStatusEnum("sync_status").default('pending'), // pending → synced/failed
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  // Core indexes for credit management
  index("idx_credit_ledger_seller").on(table.sellerId),
  index("idx_credit_ledger_buyer").on(table.buyerId),
  index("idx_credit_ledger_status").on(table.status),
  index("idx_credit_ledger_due_date").on(table.dueDate),
  // Offline sync performance indexes
  index("idx_credit_ledger_sync_status_timestamp").on(table.syncStatus, table.clientTimestamp),
  index("idx_credit_ledger_sync_status").on(table.syncStatus),
]);

// Reference Transaction System - Fatima's referral tracking
export const referenceTransactions = pgTable("reference_transactions", {
  id: serial("id").primaryKey(),
  referenceCode: varchar("reference_code", { length: 12 }).unique().notNull(), // e.g. "EMP240901A", "EMP240902B"
  
  // Core Transaction Details
  buyerId: integer("buyer_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  productType: varchar("product_type", { length: 100 }).notNull(), // "rice", "gari", "tomatoes", etc.
  quantity: varchar("quantity", { length: 50 }), // "5kg", "2 bags", "weekly supply"
  
  // Price Information  
  estimatedPrice: decimal("estimated_price", { precision: 10, scale: 2 }), // Fatima's quoted price
  actualPrice: decimal("actual_price", { precision: 10, scale: 2 }), // Final negotiated price
  priceVariance: decimal("price_variance", { precision: 8, scale: 2 }), // Difference (actual - estimated)
  
  // Status Tracking
  status: referenceTransactionStatusEnum("status").default('pending'),
  
  // Communication Context
  conversationId: varchar("conversation_id", { length: 100 }), // Link to Fatima chat session
  fatimaRecommendation: text("fatima_recommendation"), // What Fatima said to recommend this seller
  buyerRequirements: text("buyer_requirements"), // What buyer told Fatima they needed
  
  // Timing
  referralMadeAt: timestamp("referral_made_at").notNull(), // When Fatima made the connection
  buyerContactedAt: timestamp("buyer_contacted_at"), // When buyer reached out to seller
  negotiationStartedAt: timestamp("negotiation_started_at"), // When serious discussion began
  transactionCompletedAt: timestamp("transaction_completed_at"), // When sale was finalized
  expiresAt: timestamp("expires_at").notNull(), // When reference expires (7 days default)
  
  // Follow-up & Engagement
  followUpsSent: integer("follow_ups_sent").default(0), // How many reminder messages sent
  lastFollowUpAt: timestamp("last_follow_up_at"),
  buyerFeedback: text("buyer_feedback"), // Post-transaction feedback
  sellerFeedback: text("seller_feedback"), // Seller's experience with referral
  
  // Analytics & Learning
  conversionSource: varchar("conversion_source", { length: 50 }).default('fatima_chat'), // fatima_chat, quick_actions, voice_search
  marketConditions: jsonb("market_conditions"), // Market context when referral was made
  competitorPricesShown: jsonb("competitor_prices_shown"), // What alternatives Fatima showed
  
  // Quality Metrics
  referralQualityScore: decimal("referral_quality_score", { precision: 3, scale: 2 }).default('5.0'), // 1-5 based on outcome
  accuracyScore: decimal("accuracy_score", { precision: 3, scale: 2 }), // How accurate was Fatima's price estimate
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_reference_transactions_buyer").on(table.buyerId),
  index("idx_reference_transactions_seller").on(table.sellerId),
  index("idx_reference_transactions_status").on(table.status),
  index("idx_reference_transactions_expires_at").on(table.expiresAt),
  index("idx_reference_transactions_code").on(table.referenceCode),
]);

// Reference Transaction Items - For granular multi-item tracking
export const referenceTransactionItems = pgTable("reference_transaction_items", {
  id: serial("id").primaryKey(),
  referenceTransactionId: integer("reference_transaction_id").references(() => referenceTransactions.id, { onDelete: 'cascade' }).notNull(),
  
  // Item Details
  productName: varchar("product_name", { length: 100 }).notNull(),
  quantity: varchar("quantity", { length: 50 }), // "2kg", "1 bag", etc.
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }), 
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }),
  
  // Item Status
  status: varchar("status", { length: 20 }).default('active'), // active, removed, completed
  removedAt: timestamp("removed_at"),
  removedReason: text("removed_reason"),
  
  // Item-specific tracking
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }), // Can have different sellers per item
  itemReferenceCode: varchar("item_reference_code", { length: 15 }).unique(), // Individual item code like "EMP-250909-X2BW-01"
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_reference_transaction_items_ref_id").on(table.referenceTransactionId),
  index("idx_reference_transaction_items_status").on(table.status),
  index("idx_reference_transaction_items_code").on(table.itemReferenceCode),
]);

// ==================================================================================
// CATALOG-DRIVEN POS SYSTEM - Product Catalog, Cart, and Sales
// Modern Square/Toast-style product selection with Ghana-specific features
// ==================================================================================

// Ghana-specific unit system enum declaration moved above for products table

export const catalogProductStatusEnum = pgEnum('catalog_product_status', ['active', 'inactive', 'archived']);

// Product Catalog - Reusable products for POS system
export const catalogProducts = pgTable("catalog_products", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  
  // Ghana-specific product details
  defaultUnit: productUnitEnum("default_unit").default('piece'),
  defaultPrice: decimal("default_price", { precision: 10, scale: 2 }), // Suggested price
  category: varchar("category", { length: 50 }), // food, household, clothing, etc.
  
  // Searchability and discovery
  tags: text("tags").array().default(sql`'{}'::text[]`), // ["rice", "grain", "staple"]
  searchTerms: text("search_terms"), // Additional searchable terms
  
  // Usage analytics for top products
  usageCount: integer("usage_count").default(0), // How often used across sales
  lastUsed: timestamp("last_used"),
  
  // Status and metadata
  status: catalogProductStatusEnum("status").default('active'),
  createdBy: integer("created_by"), // User who added it
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_catalog_products_name").on(table.name),
  index("idx_catalog_products_category").on(table.category),
  index("idx_catalog_products_usage").on(table.usageCount),
  index("idx_catalog_products_status").on(table.status),
]);

// POS Cart Items - Temporary items being built for a sale (separate from reservation cart)
export const posCartItems = pgTable("pos_cart_items", {
  id: serial("id").primaryKey(),
  sessionId: varchar("session_id", { length: 100 }).notNull(), // Browser session or user ID
  
  // Product reference (can be catalog product or custom)
  catalogProductId: integer("catalog_product_id").references(() => catalogProducts.id),
  customProductName: varchar("custom_product_name", { length: 100 }), // For non-catalog items
  
  // Item details
  quantity: decimal("quantity", { precision: 8, scale: 3 }).default('1'), // Support fractional quantities like 2.5kg
  unit: productUnitEnum("unit").default('piece'),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  
  // Ghana-specific features
  notes: text("notes"), // Special instructions, quality notes
  customDescription: text("custom_description"), // For custom products
  
  // Metadata
  addedAt: timestamp("added_at").defaultNow(),
  expiresAt: timestamp("expires_at").default(sql`now() + interval '2 hours'`), // Auto-cleanup
}, (table) => [
  index("idx_pos_cart_items_session").on(table.sessionId),
  index("idx_pos_cart_items_expires").on(table.expiresAt),
  index("idx_pos_cart_items_catalog_product").on(table.catalogProductId),
]);

// POS Sales - Completed sales with multiple items
export const posSales = pgTable("pos_sales", {
  id: serial("id").primaryKey(),
  saleNumber: varchar("sale_number", { length: 20 }).unique(), // POS-friendly receipt number
  
  // Customer information (optional for quick sales)
  customerPhone: varchar("customer_phone", { length: 20 }),
  customerName: varchar("customer_name", { length: 100 }),
  
  // Sale totals
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  taxAmount: decimal("tax_amount", { precision: 10, scale: 2 }).default('0'),
  discountAmount: decimal("discount_amount", { precision: 10, scale: 2 }).default('0'),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  
  // Payment details
  paymentMethod: paymentMethodEnum("payment_method").notNull(),
  paymentStatus: paymentStatusEnum("payment_status").default('confirmed'),
  
  // Credit terms (for credit sales)
  creditTerms: text("credit_terms"),
  dueDate: date("due_date"),
  
  // Sale metadata
  itemCount: integer("item_count").notNull(),
  sellerId: integer("seller_id").references(() => users.id).notNull(),
  completedBy: integer("completed_by").references(() => users.id), // Staff member who completed sale
  
  // Receipt and tracking
  receiptGenerated: boolean("receipt_generated").default(false),
  receiptUrl: text("receipt_url"), // For digital receipts
  
  // Ghana-specific features
  momoTransactionId: varchar("momo_transaction_id", { length: 50 }), // MTN/Vodafone transaction reference
  region: varchar("region", { length: 50 }), // Greater Accra, Ashanti, etc.
  
  // Offline sync support for Ghana's unreliable connectivity
  idempotencyKey: varchar("idempotency_key", { length: 100 }).unique(), // Prevents duplicate sales during sync
  clientId: varchar("client_id", { length: 50 }), // Which device created this sale
  clientTimestamp: timestamp("client_timestamp"), // When sale was created on device
  syncStatus: syncStatusEnum("sync_status").default('pending'), // pending → synced/failed
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_pos_sales_seller").on(table.sellerId),
  index("idx_pos_sales_date").on(table.createdAt),
  index("idx_pos_sales_payment_method").on(table.paymentMethod),
  index("idx_pos_sales_customer_phone").on(table.customerPhone),
  index("idx_pos_sales_number").on(table.saleNumber),
  // Offline sync performance indexes
  index("idx_pos_sales_sync_status_timestamp").on(table.syncStatus, table.clientTimestamp),
  index("idx_pos_sales_sync_status").on(table.syncStatus),
]);

// POS Sale Items - Individual items within a completed sale
export const posSaleItems = pgTable("pos_sale_items", {
  id: serial("id").primaryKey(),
  saleId: integer("sale_id").references(() => posSales.id, { onDelete: 'cascade' }).notNull(),
  
  // Product reference
  catalogProductId: integer("catalog_product_id").references(() => catalogProducts.id),
  productName: varchar("product_name", { length: 100 }).notNull(), // Captured at sale time
  
  // Item details
  quantity: decimal("quantity", { precision: 8, scale: 3 }).notNull(),
  unit: productUnitEnum("unit").notNull(),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  
  // Item metadata
  notes: text("notes"),
  lineNumber: integer("line_number").notNull(), // Order on receipt
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_pos_sale_items_sale").on(table.saleId),
  index("idx_pos_sale_items_catalog_product").on(table.catalogProductId),
  index("idx_pos_sale_items_line").on(table.saleId, table.lineNumber),
]);

// ====================================================================
// COMPREHENSIVE FINANCIAL SERVICES ADMIN DATA STRUCTURES
// ====================================================================

// Financial Transaction Risk Assessment
export const transactionRiskLevelEnum = pgEnum('transaction_risk_level', ['low', 'medium', 'high', 'critical']);
export const fraudStatusEnum = pgEnum('fraud_status', ['clean', 'suspicious', 'flagged', 'blocked']);
export const amlStatusEnum = pgEnum('aml_status', ['cleared', 'pending', 'flagged', 'blocked']);

// Comprehensive Financial Transactions Table
export const financialTransactions = pgTable("financial_transactions", {
  id: serial("id").primaryKey(),
  
  // Core Transaction Details
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  orderId: integer("order_id").references(() => orders.id, { onDelete: 'cascade' }),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default('GHS'),
  
  // Transaction Classification
  transactionType: transactionTypeEnum("transaction_type").notNull(),
  status: transactionStatusEnum("status").default('pending'),
  provider: paymentProviderEnum("provider").notNull(),
  paymentMethod: paymentMethodEnum("payment_method").notNull(),
  
  // Reference and Tracking
  internalReference: varchar("internal_reference", { length: 50 }).unique().notNull(),
  providerReference: varchar("provider_reference", { length: 100 }),
  customerReference: varchar("customer_reference", { length: 100 }),
  
  // Risk and Compliance
  riskLevel: transactionRiskLevelEnum("risk_level").default('low'),
  fraudStatus: fraudStatusEnum("fraud_status").default('clean'),
  amlStatus: amlStatusEnum("aml_status").default('cleared'),
  
  // Fee Structure
  platformFee: decimal("platform_fee", { precision: 8, scale: 2 }).default('0'),
  providerFee: decimal("provider_fee", { precision: 8, scale: 2 }).default('0'),
  netAmount: decimal("net_amount", { precision: 12, scale: 2 }).notNull(),
  
  // Processing Details
  requestedAt: timestamp("requested_at").defaultNow(),
  processedAt: timestamp("processed_at"),
  completedAt: timestamp("completed_at"),
  failedAt: timestamp("failed_at"),
  
  // Additional Data
  description: text("description"),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
  failureReason: text("failure_reason"),
  
  // Admin Controls
  requiresManualReview: boolean("requires_manual_review").default(false),
  reviewedBy: integer("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  adminNotes: text("admin_notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_financial_transactions_user").on(table.userId),
  index("idx_financial_transactions_status").on(table.status),
  index("idx_financial_transactions_type").on(table.transactionType),
  index("idx_financial_transactions_provider").on(table.provider),
  index("idx_financial_transactions_risk").on(table.riskLevel),
  index("idx_financial_transactions_created").on(table.createdAt),
]);

// Credit Management System
export const creditApplicationStatusEnum = pgEnum('credit_application_status', ['pending', 'under_review', 'approved', 'rejected', 'cancelled']);
export const creditScoreSourceEnum = pgEnum('credit_score_source', ['internal', 'experian', 'ark', 'creditscore_gh']);

export const creditApplications = pgTable("credit_applications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Application Details
  requestedAmount: decimal("requested_amount", { precision: 10, scale: 2 }).notNull(),
  purpose: varchar("purpose", { length: 100 }).notNull(),
  repaymentPeriod: integer("repayment_period").notNull(), // in months
  
  // Status and Processing
  status: creditApplicationStatusEnum("status").default('pending'),
  approvedAmount: decimal("approved_amount", { precision: 10, scale: 2 }),
  approvedRate: decimal("approved_rate", { precision: 5, scale: 2 }), // Interest rate
  
  // Risk Assessment
  creditScore: integer("credit_score"),
  creditScoreSource: creditScoreSourceEnum("credit_score_source"),
  riskAssessment: jsonb("risk_assessment").default(sql`'{}'::jsonb`),
  
  // Review Process
  reviewedBy: integer("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  reviewNotes: text("review_notes"),
  
  // Supporting Documents
  documents: jsonb("documents").default(sql`'[]'::jsonb`),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_credit_applications_user").on(table.userId),
  index("idx_credit_applications_status").on(table.status),
  index("idx_credit_applications_score").on(table.creditScore),
  index("idx_credit_applications_created").on(table.createdAt),
]);

// Financial Analytics Aggregations
export const financialAnalytics = pgTable("financial_analytics", {
  id: serial("id").primaryKey(),
  
  // Time Period
  periodType: varchar("period_type", { length: 10 }).notNull(), // 'daily', 'weekly', 'monthly'
  periodStart: date("period_start").notNull(),
  periodEnd: date("period_end").notNull(),
  
  // Volume Metrics
  totalTransactionCount: integer("total_transaction_count").default(0),
  totalTransactionValue: decimal("total_transaction_value", { precision: 15, scale: 2 }).default('0'),
  successfulTransactionCount: integer("successful_transaction_count").default(0),
  failedTransactionCount: integer("failed_transaction_count").default(0),
  
  // Revenue Metrics
  totalRevenue: decimal("total_revenue", { precision: 12, scale: 2 }).default('0'),
  platformFees: decimal("platform_fees", { precision: 10, scale: 2 }).default('0'),
  providerCosts: decimal("provider_costs", { precision: 10, scale: 2 }).default('0'),
  netRevenue: decimal("net_revenue", { precision: 12, scale: 2 }).default('0'),
  
  // Provider Performance
  providerBreakdown: jsonb("provider_breakdown").default(sql`'{}'::jsonb`), // Performance by provider
  
  // Risk Metrics
  fraudAlerts: integer("fraud_alerts").default(0),
  highRiskTransactions: integer("high_risk_transactions").default(0),
  disputedTransactions: integer("disputed_transactions").default(0),
  
  // Credit Metrics
  newCreditApplications: integer("new_credit_applications").default(0),
  approvedCreditAmount: decimal("approved_credit_amount", { precision: 12, scale: 2 }).default('0'),
  outstandingCreditAmount: decimal("outstanding_credit_amount", { precision: 12, scale: 2 }).default('0'),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_financial_analytics_period").on(table.periodType, table.periodStart),
  uniqueIndex("idx_financial_analytics_unique").on(table.periodType, table.periodStart),
]);

// Fraud Detection Rules
export const fraudRuleActionEnum = pgEnum('fraud_rule_action', ['flag', 'block', 'require_review', 'notify_only']);

export const fraudDetectionRules = pgTable("fraud_detection_rules", {
  id: serial("id").primaryKey(),
  
  // Rule Definition
  ruleName: varchar("rule_name", { length: 100 }).notNull(),
  description: text("description").notNull(),
  ruleConditions: jsonb("rule_conditions").notNull(), // JSON structure defining conditions
  
  // Action and Priority
  action: fraudRuleActionEnum("action").notNull(),
  priority: integer("priority").default(1), // Higher number = higher priority
  
  // Status and Performance
  isActive: boolean("is_active").default(true),
  triggeredCount: integer("triggered_count").default(0),
  lastTriggered: timestamp("last_triggered"),
  
  // Metadata
  createdBy: integer("created_by").references(() => users.id).notNull(),
  updatedBy: integer("updated_by").references(() => users.id),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_fraud_rules_active").on(table.isActive),
  index("idx_fraud_rules_priority").on(table.priority),
]);

// Session storage table (for auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Zod schemas for validation
export const insertUserSchema = createInsertSchema(users).extend({
  password: z.string().min(6).optional() // Add password field for signup
});
export const insertSellerProfileSchema = createInsertSchema(sellerProfiles);
export const insertSellerPaymentMethodSchema = createInsertSchema(sellerPaymentMethods).omit({
  id: true,
  verifiedAt: true,
  createdAt: true,
  updatedAt: true,
});
export const insertBuyerProfileSchema = createInsertSchema(buyerProfiles);

// Account Management Insert Schemas
export const insertUserAccountPreferencesSchema = createInsertSchema(userAccountPreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertAccountAuditLogSchema = createInsertSchema(accountAuditLogs).omit({
  id: true,
  createdAt: true,
});

// Ambassador Chat Schemas will be defined after table definitions

export const insertAmbassadorProfileSchema = createInsertSchema(ambassadorProfiles);
export const insertShopPartnerSchema = createInsertSchema(shopPartners);
export const insertAmbassadorPerformanceMetricsSchema = createInsertSchema(ambassadorPerformanceMetrics);
export const insertAmbassadorSellerFeedbackSchema = createInsertSchema(ambassadorSellerFeedback);
export const insertAmbassadorPerformanceAlertsSchema = createInsertSchema(ambassadorPerformanceAlerts);
export const insertAmbassadorDisputesSchema = createInsertSchema(ambassadorDisputes);
export const insertAmbassadorDisputeActionsSchema = createInsertSchema(ambassadorDisputeActions);
export const insertAmbassadorMediationSessionsSchema = createInsertSchema(ambassadorMediationSessions);
export const insertChannelSchema = createInsertSchema(channels);
export const insertPostSchema = createInsertSchema(posts);
export const insertOrderSchema = createInsertSchema(orders);
export const insertOrderItemSchema = createInsertSchema(orderItems);
export const insertGhanaOrderTrackingSchema = createInsertSchema(ghanaOrderTracking);
export const insertOrderQueueSchema = createInsertSchema(orderQueue);
export const insertOrderNotificationSchema = createInsertSchema(orderNotifications);
export const insertOrderStatusHistorySchema = createInsertSchema(orderStatusHistory);
export const insertMessageSchema = createInsertSchema(messages);

// Ghana Order Tracking Types  
export type GhanaOrderTracking = typeof ghanaOrderTracking.$inferSelect;
export type InsertGhanaOrderTracking = z.infer<typeof insertGhanaOrderTrackingSchema>;

export type OrderQueue = typeof orderQueue.$inferSelect; 
export type InsertOrderQueue = z.infer<typeof insertOrderQueueSchema>;

export type OrderNotification = typeof orderNotifications.$inferSelect;
export type InsertOrderNotification = z.infer<typeof insertOrderNotificationSchema>;

export type OrderStatusHistory = typeof orderStatusHistory.$inferSelect;
export type InsertOrderStatusHistory = z.infer<typeof insertOrderStatusHistorySchema>;
export const insertLedgerEntrySchema = createInsertSchema(ledgerEntries);
export const insertAuctionSchema = createInsertSchema(auctions);
export const insertBidSchema = createInsertSchema(bids);

// POS Catalog System Insert Schemas
export const insertCatalogProductSchema = createInsertSchema(catalogProducts).omit({
  id: true,
  usageCount: true,
  lastUsed: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPosCartItemSchema = createInsertSchema(posCartItems).omit({
  id: true,
  addedAt: true,
  expiresAt: true,
});

export const insertPosSaleSchema = createInsertSchema(posSales).omit({
  id: true,
  saleNumber: true,
  receiptGenerated: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPosSaleItemSchema = createInsertSchema(posSaleItems).omit({
  id: true,
  createdAt: true,
});

// POS Catalog System Types
export type CatalogProduct = typeof catalogProducts.$inferSelect;
export type InsertCatalogProduct = z.infer<typeof insertCatalogProductSchema>;

export type PosCartItem = typeof posCartItems.$inferSelect;
export type InsertPosCartItem = z.infer<typeof insertPosCartItemSchema>;

export type PosSale = typeof posSales.$inferSelect;
export type InsertPosSale = z.infer<typeof insertPosSaleSchema>;

export type PosSaleItem = typeof posSaleItems.$inferSelect;
export type InsertPosSaleItem = z.infer<typeof insertPosSaleItemSchema>;
export const insertSmsVerificationSchema = createInsertSchema(smsVerifications);
export const insertGhanaCardVerificationSchema = createInsertSchema(ghanaCardVerifications);
export const insertMomoAccountSchema = createInsertSchema(momoAccounts);
export const insertMomoTransactionSchema = createInsertSchema(momoTransactions);

// Financial Services Admin Insert Schemas
export const insertFinancialTransactionSchema = createInsertSchema(financialTransactions);
export const insertCreditApplicationSchema = createInsertSchema(creditApplications);
export const insertFinancialAnalyticsSchema = createInsertSchema(financialAnalytics);
export const insertFraudDetectionRuleSchema = createInsertSchema(fraudDetectionRules);
export const insertReferenceTransactionSchema = createInsertSchema(referenceTransactions);
export const insertReferenceTransactionItemSchema = createInsertSchema(referenceTransactionItems);
export const insertSellerRegistrySchema = createInsertSchema(sellerRegistry);
export const insertSellerRegistryProductSchema = createInsertSchema(sellerRegistryProducts);
export const insertRegistryUpgradeSchema = createInsertSchema(registryUpgrades);

// Reference Transaction Types
export type InsertReferenceTransaction = z.infer<typeof insertReferenceTransactionSchema>;
export type ReferenceTransaction = typeof referenceTransactions.$inferSelect;
export type InsertReferenceTransactionItem = z.infer<typeof insertReferenceTransactionItemSchema>;
export type ReferenceTransactionItem = typeof referenceTransactionItems.$inferSelect;

// SELLER MONETIZATION SYSTEM - Revenue Streams for Platform Sustainability

// Seller Listing Promotions - Paid placement for visibility
export const sellerPromotionTypeEnum = pgEnum('seller_promotion_type', ['featured_listing', 'priority_placement', 'hot_deal', 'sponsored_post', 'premium_badge']);
export const sellerPromotionStatusEnum = pgEnum('seller_promotion_status', ['active', 'paused', 'expired', 'pending_payment']);

export const sellerPromotions = pgTable("seller_promotions", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Promotion Details
  promotionType: sellerPromotionTypeEnum("seller_promotion_type").notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  
  // Pricing & Duration
  dailyRate: decimal("daily_rate", { precision: 8, scale: 2 }).notNull(), // GHS per day
  totalCost: decimal("total_cost", { precision: 8, scale: 2 }).notNull(),
  durationDays: integer("duration_days").notNull(),
  
  // Timing
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  autoRenew: boolean("auto_renew").default(false),
  
  // Performance Metrics
  impressions: integer("impressions").default(0),
  clicks: integer("clicks").default(0),
  conversions: integer("conversions").default(0), // Purchases from promotion
  
  // Status & Payment
  status: sellerPromotionStatusEnum("seller_promotion_status").default('pending_payment'),
  paymentMethod: varchar("payment_method", { length: 50 }), // 'mobile_money', 'empawa_coins'
  paidAt: timestamp("paid_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_seller_promotions_seller").on(table.sellerId),
  index("idx_seller_promotions_type_status").on(table.promotionType, table.status),
  index("idx_seller_promotions_dates").on(table.startDate, table.endDate),
]);

// Hot Deals - Time-limited special offers by sellers
export const dealStatusEnum = pgEnum('deal_status', ['scheduled', 'active', 'expired', 'sold_out', 'cancelled']);

export const sellerHotDeals = pgTable("seller_hot_deals", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Deal Details
  productName: varchar("product_name", { length: 200 }).notNull(),
  originalPrice: decimal("original_price", { precision: 8, scale: 2 }).notNull(),
  dealPrice: decimal("deal_price", { precision: 8, scale: 2 }).notNull(),
  discountPercentage: integer("discount_percentage").notNull(),
  
  // Inventory & Limits
  totalQuantity: integer("total_quantity").notNull(),
  quantityRemaining: integer("quantity_remaining").notNull(),
  maxPerBuyer: integer("max_per_buyer").default(5),
  
  // Timing & Urgency
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  flashDuration: integer("flash_duration"), // minutes for flash sales
  
  // Promotional Features
  isFlashSale: boolean("is_flash_sale").default(false),
  isFeatured: boolean("is_featured").default(false), // Extra promotion fee
  promotionFee: decimal("promotion_fee", { precision: 6, scale: 2 }).default('0'), // Extra fee for featuring
  
  // Performance Tracking
  views: integer("views").default(0),
  interested: integer("interested").default(0), // "Interested" button clicks
  reserved: integer("reserved").default(0), // Actual reservations
  sold: integer("sold").default(0),
  
  status: dealStatusEnum("status").default('scheduled'),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_seller_hot_deals_seller").on(table.sellerId),
  index("idx_seller_hot_deals_status").on(table.status),
  index("idx_seller_hot_deals_timing").on(table.startTime, table.endTime),
  index("idx_seller_hot_deals_featured").on(table.isFeatured, table.isFlashSale),
]);

// Seller Revenue Analytics - Track monetization performance
export const sellerRevenueStreams = pgTable("seller_revenue_streams", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Revenue Breakdown (monthly)
  revenueMonth: varchar("revenue_month", { length: 7 }).notNull(), // "2025-09"
  
  // Core Revenue
  productSalesRevenue: decimal("product_sales_revenue", { precision: 12, scale: 2 }).default('0'),
  creditSalesRevenue: decimal("credit_sales_revenue", { precision: 12, scale: 2 }).default('0'),
  
  // Monetization Revenue
  promotionSpend: decimal("promotion_spend", { precision: 10, scale: 2 }).default('0'),
  hotDealsRevenue: decimal("hot_deals_revenue", { precision: 10, scale: 2 }).default('0'),
  featuredListingSpend: decimal("featured_listing_spend", { precision: 10, scale: 2 }).default('0'),
  
  // Performance Metrics
  totalImpressions: integer("total_impressions").default(0),
  totalClicks: integer("total_clicks").default(0),
  conversionRate: decimal("conversion_rate", { precision: 5, scale: 2 }).default('0'), // %
  
  // ROI Calculation
  totalSpend: decimal("total_spend", { precision: 10, scale: 2 }).default('0'),
  returnOnInvestment: decimal("return_on_investment", { precision: 6, scale: 2 }).default('0'), // %
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_seller_revenue_streams_seller_month").on(table.sellerId, table.revenueMonth),
]);

// Seller Credit Assessment for Buyers - Help sellers evaluate buyer creditworthiness
export const buyerCreditAssessments = pgTable("buyer_credit_assessments", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  buyerId: integer("buyer_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Assessment Details
  creditLimit: decimal("credit_limit", { precision: 8, scale: 2 }).notNull(),
  paymentTermsDays: integer("payment_terms_days").notNull(), // 7, 14, 30 days
  riskLevel: varchar("risk_level", { length: 20 }).notNull(), // 'low', 'medium', 'high'
  trustScore: integer("trust_score").notNull(), // 0-100
  
  // Seller Notes
  sellerNotes: text("seller_notes"),
  hasPersonalGuarantee: boolean("has_personal_guarantee").default(false),
  guarantorInfo: jsonb("guarantor_info"), // If personal guarantee exists
  
  // Assessment Factors
  previousTransactions: integer("previous_transactions").default(0),
  averagePaymentDays: decimal("average_payment_days", { precision: 5, scale: 2 }).default('0'),
  latePayments: integer("late_payments").default(0),
  totalCreditGiven: decimal("total_credit_given", { precision: 10, scale: 2 }).default('0'),
  totalRepaid: decimal("total_repaid", { precision: 10, scale: 2 }).default('0'),
  
  // Status
  isActive: boolean("is_active").default(true),
  lastReviewed: timestamp("last_reviewed").defaultNow(),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_buyer_credit_assessments_seller").on(table.sellerId),
  index("idx_buyer_credit_assessments_buyer").on(table.buyerId),
  index("idx_buyer_credit_assessments_risk").on(table.riskLevel),
]);

// Type exports
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

// Account Management Types
export type UserAccountPreferences = typeof userAccountPreferences.$inferSelect;
export type InsertUserAccountPreferences = z.infer<typeof insertUserAccountPreferencesSchema>;
export type AccountAuditLog = typeof accountAuditLogs.$inferSelect;
export type InsertAccountAuditLog = z.infer<typeof insertAccountAuditLogSchema>;
// Ambassador Chat types will be defined after table definitions
export type InsertAmbassadorProfile = z.infer<typeof insertAmbassadorProfileSchema>;
export type InsertShopPartner = z.infer<typeof insertShopPartnerSchema>;
export type InsertAmbassadorPerformanceMetrics = z.infer<typeof insertAmbassadorPerformanceMetricsSchema>;
export type InsertAmbassadorSellerFeedback = z.infer<typeof insertAmbassadorSellerFeedbackSchema>;
export type InsertAmbassadorPerformanceAlerts = z.infer<typeof insertAmbassadorPerformanceAlertsSchema>;
export type InsertAmbassadorDisputes = z.infer<typeof insertAmbassadorDisputesSchema>;
export type InsertAmbassadorDisputeActions = z.infer<typeof insertAmbassadorDisputeActionsSchema>;
export type InsertAmbassadorMediationSessions = z.infer<typeof insertAmbassadorMediationSessionsSchema>;
export type SellerProfile = typeof sellerProfiles.$inferSelect;
export type SellerPaymentMethod = typeof sellerPaymentMethods.$inferSelect;
export type InsertSellerPaymentMethod = z.infer<typeof insertSellerPaymentMethodSchema>;
export type BuyerProfile = typeof buyerProfiles.$inferSelect;
export type AmbassadorProfile = typeof ambassadorProfiles.$inferSelect;

// Smart Shopping Types
export type SmartShoppingActivity = typeof smartShoppingActivity.$inferSelect;
export type InsertSmartShoppingActivity = typeof smartShoppingActivity.$inferInsert;
export type CommunitySmartShoppingStats = typeof communitySmartShoppingStats.$inferSelect;
export type InsertCommunitySmartShoppingStats = typeof communitySmartShoppingStats.$inferInsert;
export type ShopPartner = typeof shopPartners.$inferSelect;
export type AmbassadorPerformanceMetrics = typeof ambassadorPerformanceMetrics.$inferSelect;
export type AmbassadorSellerFeedback = typeof ambassadorSellerFeedback.$inferSelect;
export type AmbassadorPerformanceAlerts = typeof ambassadorPerformanceAlerts.$inferSelect;
export type AmbassadorDisputes = typeof ambassadorDisputes.$inferSelect;
export type AmbassadorDisputeActions = typeof ambassadorDisputeActions.$inferSelect;
export type AmbassadorMediationSessions = typeof ambassadorMediationSessions.$inferSelect;
export type Channel = typeof channels.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type LedgerEntry = typeof ledgerEntries.$inferSelect;
export type CreditProfile = typeof creditProfiles.$inferSelect;
export type Auction = typeof auctions.$inferSelect;
export type AuctionLot = typeof auctionLots.$inferSelect;
export type Bid = typeof bids.$inferSelect;
export type DailyReward = typeof dailyRewards.$inferSelect;
export type Challenge = typeof challenges.$inferSelect;
export type SmsVerification = typeof smsVerifications.$inferSelect;
export type InsertSmsVerification = z.infer<typeof insertSmsVerificationSchema>;
export type GhanaCardVerification = typeof ghanaCardVerifications.$inferSelect;
export type InsertGhanaCardVerification = z.infer<typeof insertGhanaCardVerificationSchema>;
export type MomoAccount = typeof momoAccounts.$inferSelect;
export type InsertMomoAccount = z.infer<typeof insertMomoAccountSchema>;
export type MomoTransaction = typeof momoTransactions.$inferSelect;
export type InsertMomoTransaction = z.infer<typeof insertMomoTransactionSchema>;

// Financial Services Admin Types
export type FinancialTransaction = typeof financialTransactions.$inferSelect;
export type InsertFinancialTransaction = z.infer<typeof insertFinancialTransactionSchema>;
export type CreditApplication = typeof creditApplications.$inferSelect;
export type InsertCreditApplication = z.infer<typeof insertCreditApplicationSchema>;
export type FinancialAnalytics = typeof financialAnalytics.$inferSelect;
export type InsertFinancialAnalytics = z.infer<typeof insertFinancialAnalyticsSchema>;
export type FraudDetectionRule = typeof fraudDetectionRules.$inferSelect;
export type InsertFraudDetectionRule = z.infer<typeof insertFraudDetectionRuleSchema>;

// Seller Registry System Types
export type SellerRegistry = typeof sellerRegistry.$inferSelect;
export type InsertSellerRegistry = typeof sellerRegistry.$inferInsert;
export type SellerRegistryProduct = typeof sellerRegistryProducts.$inferSelect;
export type InsertSellerRegistryProduct = typeof sellerRegistryProducts.$inferInsert;
export type RegistryUpgrade = typeof registryUpgrades.$inferSelect;
export type InsertRegistryUpgrade = typeof registryUpgrades.$inferInsert;

// Cart and Reservation System - UBER-LEVEL SOLUTION
export const cartItems = pgTable("cart_items", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  productName: varchar("product_name", { length: 200 }).notNull(),
  productPrice: decimal("product_price", { precision: 10, scale: 2 }).notNull(),
  quantity: integer("quantity").notNull().default(1),
  unit: varchar("unit", { length: 50 }).notNull(),
  specialInstructions: text("special_instructions"),
  addedAt: timestamp("added_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Cart schema exports
export const insertCartItemSchema = createInsertSchema(cartItems);

export type CartItem = typeof cartItems.$inferSelect;
export type InsertCartItem = z.infer<typeof insertCartItemSchema>;

// Phase 1 Trust System Zod Schemas
export const insertSellerReviewSchema = createInsertSchema(sellerReviews);
export const insertSellerBadgeSchema = createInsertSchema(sellerBadges);
export const insertReservationSchema = createInsertSchema(reservations);
export const insertBuyerTrustScoreSchema = createInsertSchema(buyerTrustScores);

// Reservation System Schemas
export const insertSellerAvailabilitySchema = createInsertSchema(sellerAvailability);
export const insertSellerAvailabilityOverrideSchema = createInsertSchema(sellerAvailabilityOverrides);

// Phase 1 Trust System Types
export type SellerReview = typeof sellerReviews.$inferSelect;
export type InsertSellerReview = z.infer<typeof insertSellerReviewSchema>;
export type SellerBadge = typeof sellerBadges.$inferSelect;
export type InsertSellerBadge = z.infer<typeof insertSellerBadgeSchema>;
export type Reservation = typeof reservations.$inferSelect;
export type InsertReservation = z.infer<typeof insertReservationSchema>;
export type BuyerTrustScore = typeof buyerTrustScores.$inferSelect;
export type InsertBuyerTrustScore = z.infer<typeof insertBuyerTrustScoreSchema>;

// Reservation System Types
export type SellerAvailability = typeof sellerAvailability.$inferSelect;
export type InsertSellerAvailability = z.infer<typeof insertSellerAvailabilitySchema>;
export type SellerAvailabilityOverride = typeof sellerAvailabilityOverrides.$inferSelect;
export type InsertSellerAvailabilityOverride = z.infer<typeof insertSellerAvailabilityOverrideSchema>;

// Price Check & Market Intelligence tables (Core Empawa Feature)
export const canonicalProducts = pgTable("canonical_products", {
  id: varchar("id").primaryKey(), // e.g., 'tomato-fresh', 'rice-local' 
  name: varchar("name", { length: 100 }).notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  aliases: json("aliases").$type<string[]>().default([]),
  standardUnit: varchar("standard_unit", { length: 20 }).default('piece'),
  createdAt: timestamp("created_at").defaultNow(),
});

export const priceData = pgTable("price_data", {
  id: serial("id").primaryKey(),
  productCanonicalId: varchar("product_canonical_id").references(() => canonicalProducts.id).notNull(),
  sellerId: integer("seller_id").references(() => users.id),
  location: varchar("location", { length: 100 }).notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  quantity: integer("quantity").default(1),
  unit: varchar("unit", { length: 20 }).default('piece'),
  source: varchar("source", { length: 20 }).default('listing'), // listing, auction, manual
  createdAt: timestamp("created_at").defaultNow(),
});

export const priceAggregates = pgTable("price_aggregates", {
  id: serial("id").primaryKey(),
  productCanonicalId: varchar("product_canonical_id").references(() => canonicalProducts.id).notNull(),
  location: varchar("location", { length: 100 }).notNull(),
  avgPrice: decimal("avg_price", { precision: 10, scale: 2 }).notNull(),
  minPrice: decimal("min_price", { precision: 10, scale: 2 }).notNull(),
  maxPrice: decimal("max_price", { precision: 10, scale: 2 }).notNull(),
  sampleSize: integer("sample_size").default(0),
  date: date("date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  // Unique constraint for upsert operations
  uniqueProductLocationDate: index("unique_product_location_date").on(table.productCanonicalId, table.location, table.date)
}));

export const priceAlerts = pgTable("price_alerts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  productCanonicalId: varchar("product_canonical_id").references(() => canonicalProducts.id).notNull(),
  location: varchar("location", { length: 100 }).notNull(),
  targetPrice: decimal("target_price", { precision: 10, scale: 2 }).notNull(),
  alertType: varchar("alert_type", { length: 20 }).default('under'), // under, over, change
  isActive: boolean("is_active").default(true),
  lastTriggered: timestamp("last_triggered"),
  createdAt: timestamp("created_at").defaultNow(),
});

// =============================================
// P0 BACKEND INFRASTRUCTURE (Critical moat defense)
// =============================================

// Share & Sell Links (CRITICAL for attribution moat)
export const shareLinks = pgTable("share_links", {
  id: varchar("id", { length: 50 }).primaryKey(), // Server-minted opaque ID
  productId: integer("product_id").references(() => posts.id, { onDelete: 'cascade' }),
  channelId: integer("channel_id").references(() => channels.id, { onDelete: 'cascade' }),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  createdBy: integer("created_by").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  parentShareId: varchar("parent_share_id", { length: 50 }), // For re-share attribution chain
  medium: varchar("medium", { length: 50 }), // whatsapp, tiktok, direct, etc
  clicks: integer("clicks").default(0),
  conversions: integer("conversions").default(0), // Orders placed via this link
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at"), // Optional expiration
});

// Post Likes (P0: Engagement persistence)
export const postLikes = pgTable("post_likes", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").references(() => posts.id, { onDelete: 'cascade' }).notNull(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Post Comments (P0: Engagement persistence)
export const postComments = pgTable("post_comments", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").references(() => posts.id, { onDelete: 'cascade' }).notNull(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  text: text("text").notNull(),
  parentId: integer("parent_id"), // For reply threads
  createdAt: timestamp("created_at").defaultNow(),
});

// Share Analytics (P0: Track attribution performance)
export const shareAnalytics = pgTable("share_analytics", {
  id: serial("id").primaryKey(),
  shareId: varchar("share_id", { length: 50 }).references(() => shareLinks.id, { onDelete: 'cascade' }).notNull(),
  event: varchar("event", { length: 50 }).notNull(), // click, view, conversion, reshare
  userId: integer("user_id").references(() => users.id, { onDelete: 'set null' }),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`), // Additional tracking data
  createdAt: timestamp("created_at").defaultNow(),
});

// Zod schemas for Price Check
export const insertCanonicalProductSchema = createInsertSchema(canonicalProducts);
export const insertPriceDataSchema = createInsertSchema(priceData);
export const insertPriceAggregateSchema = createInsertSchema(priceAggregates);
export const insertPriceAlertSchema = createInsertSchema(priceAlerts);

// P0 INSERT SCHEMAS (Critical for moat defense)
export const insertShareLinkSchema = createInsertSchema(shareLinks);
export const insertPostLikeSchema = createInsertSchema(postLikes);
export const insertPostCommentSchema = createInsertSchema(postComments);
export const insertShareAnalyticsSchema = createInsertSchema(shareAnalytics);
export const insertThreadSchema = createInsertSchema(threads);

// PHASE 3: Smart Catalog Insert Schemas
export const insertProductSchema = createInsertSchema(products).extend({
  // Make optional fields for quick-add functionality
  categoryId: z.number().optional(),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  voiceDescriptionUrl: z.string().optional(),
  // Popularity fields managed server-side
  salesCount: z.number().optional(),
  popularityScore: z.string().optional(),
  trendingScore: z.string().optional(),
}).omit({
  // Auto-generated fields
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
  createdAt: true,
});

// Legacy types (for compatibility)
export type Category = typeof categories.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type CreditLedger = typeof creditLedger.$inferSelect;

// PHASE 3: Smart Catalog Types
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type InsertCategory = z.infer<typeof insertCategorySchema>;

// Smart Catalog Product with usage analytics
export type SmartCatalogProduct = Product & {
  isPopular?: boolean;
  isTrending?: boolean;
  usageThisWeek?: number;
  usageThisMonth?: number;
};

// Price Check types
export type CanonicalProduct = typeof canonicalProducts.$inferSelect;
export type PriceData = typeof priceData.$inferSelect;
export type PriceAggregate = typeof priceAggregates.$inferSelect;
export type PriceAlert = typeof priceAlerts.$inferSelect;
export type InsertPriceData = z.infer<typeof insertPriceDataSchema>;
export type InsertPriceAlert = z.infer<typeof insertPriceAlertSchema>;

// P0 TYPES (Critical for backend endpoints)
export type ShareLink = typeof shareLinks.$inferSelect;
export type PostLike = typeof postLikes.$inferSelect;
export type PostComment = typeof postComments.$inferSelect;

// Enhanced types for visual feed
export type PostWithEngagement = Post & {
  channel: {
    id: number;
    seller: {
      id: number;
      displayName: string;
      handle: string;
      avatarUrl?: string;
      isVerified: boolean;
      location?: string;
    };
  };
  isLiked?: boolean;
  isSaved?: boolean;
  engagement: {
    likes: number;
    comments: number;
    shares: number;
    views: number;
  };
};
export type ShareAnalytics = typeof shareAnalytics.$inferSelect;
export type Thread = typeof threads.$inferSelect;

export type InsertShareLink = z.infer<typeof insertShareLinkSchema>;
export type InsertPostLike = z.infer<typeof insertPostLikeSchema>;
export type InsertPostComment = z.infer<typeof insertPostCommentSchema>;
// Duplicate types removed - defined earlier in file
export type InsertThread = z.infer<typeof insertThreadSchema>;

// Missing share link tracking types for compatibility
export type ShareLinkClick = typeof shareAnalytics.$inferSelect;
export type ShareLinkConversion = typeof shareAnalytics.$inferSelect;
export type InsertShareLinkClick = z.infer<typeof insertShareAnalyticsSchema>;
export type InsertShareLinkConversion = z.infer<typeof insertShareAnalyticsSchema>;

// Missing schema aliases for compatibility
export const insertShareLinkClickSchema = insertShareAnalyticsSchema;
export const insertShareLinkConversionSchema = insertShareAnalyticsSchema;

// =============================================
// =============================================
// MESSAGING SYSTEM SCHEMA
// =============================================

// Conversations between users
export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  buyerId: integer("buyer_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  lastMessageId: integer("last_message_id"),
  lastMessageAt: timestamp("last_message_at"),
  isArchivedByBuyer: boolean("is_archived_by_buyer").default(false),
  isArchivedBySeller: boolean("is_archived_by_seller").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  buyerSellerIdx: index("conversations_buyer_seller_idx").on(table.buyerId, table.sellerId),
}));

// Individual messages within conversations (extending existing messages table)

// Message read receipts for tracking who read what when
export const messageReadReceipts = pgTable("message_read_receipts", {
  id: serial("id").primaryKey(),
  messageId: integer("message_id").references(() => messages.id, { onDelete: 'cascade' }).notNull(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  readAt: timestamp("read_at").defaultNow(),
}, (table) => ({
  messageUserIdx: index("message_read_receipts_message_user_idx").on(table.messageId, table.userId),
}));

// PRIORITY 4: LOGISTICS & DELIVERY SYSTEM
// =============================================

// Additional enums for logistics
export const courierStatusEnum = pgEnum('courier_status', ['offline', 'available', 'busy', 'delivering']);
export const vehicleTypeEnum = pgEnum('vehicle_type', ['motorbike', 'bicycle', 'car', 'tricycle', 'walking']);
export const deliveryStatusEnum = pgEnum('delivery_status', ['requested', 'assigned', 'picked_up', 'in_transit', 'delivered', 'cancelled']);

// Community Couriers - Local driver/rider registration
export const couriers = pgTable("couriers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }),
  courierCode: varchar("courier_code", { length: 20 }).unique().notNull(),
  fullName: varchar("full_name", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  vehicleType: vehicleTypeEnum("vehicle_type").notNull(),
  vehicleDetails: text("vehicle_details"),
  currentLocation: jsonb("current_location"),
  status: courierStatusEnum("status").default('offline'),
  isVerified: boolean("is_verified").default(false),
  rating: decimal("rating", { precision: 3, scale: 2 }).default('5.0'),
  totalDeliveries: integer("total_deliveries").default(0),
  totalEarnings: decimal("total_earnings", { precision: 10, scale: 2 }).default('0'),
  commissionRate: decimal("commission_rate", { precision: 5, scale: 2 }).default('15.0'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Delivery Requests - From buyers/sellers
export const deliveryRequests = pgTable("delivery_requests", {
  id: serial("id").primaryKey(),
  requestCode: varchar("request_code", { length: 20 }).unique().notNull(),
  customerId: integer("customer_id").references(() => users.id).notNull(),
  sellerId: integer("seller_id").references(() => users.id),
  buyerId: integer("buyer_id").references(() => users.id),
  pickupAddress: text("pickup_address").notNull(),
  pickupLocation: jsonb("pickup_location").notNull(),
  pickupContact: varchar("pickup_contact", { length: 20 }).notNull(),
  deliveryAddress: text("delivery_address").notNull(),
  deliveryLocation: jsonb("delivery_location").notNull(),
  deliveryContact: varchar("delivery_contact", { length: 20 }).notNull(),
  packageDescription: text("package_description").notNull(),
  packageValue: decimal("package_value", { precision: 10, scale: 2 }),
  deliveryFee: decimal("delivery_fee", { precision: 8, scale: 2 }).notNull(),
  distance: decimal("distance", { precision: 6, scale: 2 }),
  status: deliveryStatusEnum("status").default('requested'),
  assignedCourierId: integer("assigned_courier_id").references(() => couriers.id),
  assignedAt: timestamp("assigned_at"),
  actualPickupTime: timestamp("actual_pickup_time"),
  actualDeliveryTime: timestamp("actual_delivery_time"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Delivery Tracking - Real-time status updates
export const deliveryTracking = pgTable("delivery_tracking", {
  id: serial("id").primaryKey(),
  deliveryRequestId: integer("delivery_request_id").references(() => deliveryRequests.id, { onDelete: 'cascade' }).notNull(),
  courierId: integer("courier_id").references(() => couriers.id),
  currentLocation: jsonb("current_location").notNull(),
  status: deliveryStatusEnum("status").notNull(),
  statusMessage: text("status_message"),
  estimatedArrival: timestamp("estimated_arrival"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Courier Ratings & Reviews - Two-way rating system
export const courierRatings = pgTable("courier_ratings", {
  id: serial("id").primaryKey(),
  deliveryRequestId: integer("delivery_request_id").references(() => deliveryRequests.id, { onDelete: 'cascade' }).notNull(),
  courierId: integer("courier_id").references(() => couriers.id, { onDelete: 'cascade' }).notNull(),
  customerId: integer("customer_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  courierRating: integer("courier_rating"),
  courierReview: text("courier_review"),
  customerRating: integer("customer_rating"),
  customerReview: text("customer_review"),
  onTimeDelivery: boolean("on_time_delivery"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Courier Payments & Commissions
export const courierPayments = pgTable("courier_payments", {
  id: serial("id").primaryKey(),
  courierId: integer("courier_id").references(() => couriers.id, { onDelete: 'cascade' }).notNull(),
  deliveryRequestId: integer("delivery_request_id").references(() => deliveryRequests.id).notNull(),
  deliveryFee: decimal("delivery_fee", { precision: 8, scale: 2 }).notNull(),
  commissionRate: decimal("commission_rate", { precision: 5, scale: 2 }).notNull(),
  courierEarnings: decimal("courier_earnings", { precision: 8, scale: 2 }).notNull(),
  platformFee: decimal("platform_fee", { precision: 8, scale: 2 }).notNull(),
  status: transactionStatusEnum("status").default('pending'),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// =============================================
// INVENTORY & SUPPLIER MANAGEMENT SYSTEM
// =============================================

// Supplier Profiles - Wholesale suppliers who sell to sellers
export const suppliers = pgTable("suppliers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  companyName: varchar("company_name", { length: 200 }).notNull(),
  contactPerson: varchar("contact_person", { length: 100 }).notNull(),
  businessRegistration: varchar("business_registration", { length: 50 }),
  categories: jsonb("categories").default(sql`'[]'::jsonb`), // Product categories they supply
  location: varchar("location", { length: 100 }),
  phoneNumber: varchar("phone_number", { length: 20 }),
  email: varchar("email", { length: 100 }),
  description: text("description"),
  logo: text("logo_url"),
  status: supplierStatusEnum("status").default('pending'),
  minimumOrderValue: decimal("minimum_order_value", { precision: 10, scale: 2 }).default('0'),
  deliveryRadius: integer("delivery_radius_km").default(0), // Delivery coverage in km
  paymentTerms: text("payment_terms"), // e.g., "Net 30 days", "Cash on delivery"
  businessHours: jsonb("business_hours"), // Operating hours
  isVerified: boolean("is_verified").default(false),
  verifiedAt: timestamp("verified_at"),
  totalOrders: integer("total_orders").default(0),
  ratingAvg: decimal("rating_avg", { precision: 3, scale: 2 }).default('0'),
  ratingCount: integer("rating_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Bulk Products - Products offered by suppliers in wholesale quantities
export const bulkProducts = pgTable("bulk_products", {
  id: serial("id").primaryKey(),
  supplierId: integer("supplier_id").references(() => suppliers.id, { onDelete: 'cascade' }).notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }),
  subCategory: varchar("sub_category", { length: 100 }),
  sku: varchar("sku", { length: 100 }),
  images: jsonb("images").default(sql`'[]'::jsonb`), // Array of image URLs
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  bulkPrice: decimal("bulk_price", { precision: 10, scale: 2 }).notNull(),
  minimumQuantity: integer("minimum_quantity").notNull(),
  availableQuantity: integer("available_quantity").notNull(),
  unit: varchar("unit", { length: 20 }).default('pieces'), // pieces, kg, liters, etc.
  specifications: jsonb("specifications"), // Technical details, dimensions, etc.
  tags: jsonb("tags").default(sql`'[]'::jsonb`), // Search tags
  isActive: boolean("is_active").default(true),
  isPromoted: boolean("is_promoted").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Seller Inventory - Smart inventory tracking for sellers
export const sellerInventory = pgTable("seller_inventory", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  productId: integer("product_id").references(() => products.id, { onDelete: 'cascade' }),
  bulkProductId: integer("bulk_product_id").references(() => bulkProducts.id, { onDelete: 'set null' }), // Link to wholesale source
  name: varchar("name", { length: 200 }).notNull(),
  sku: varchar("sku", { length: 100 }),
  category: varchar("category", { length: 100 }),
  currentQuantity: integer("current_quantity").default(0),
  lowStockThreshold: integer("low_stock_threshold").default(5),
  reorderPoint: integer("reorder_point").default(10),
  costPrice: decimal("cost_price", { precision: 10, scale: 2 }),
  sellingPrice: decimal("selling_price", { precision: 10, scale: 2 }),
  images: jsonb("images").default(sql`'[]'::jsonb`),
  location: varchar("location", { length: 100 }), // Storage location
  status: inventoryStatusEnum("status").default('in_stock'),
  lastRestocked: timestamp("last_restocked"),
  totalSold: integer("total_sold").default(0),
  totalValue: decimal("total_value", { precision: 10, scale: 2 }).default('0'),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Bulk Orders - Orders placed by sellers to suppliers
export const bulkOrders = pgTable("bulk_orders", {
  id: serial("id").primaryKey(),
  orderNumber: varchar("order_number", { length: 50 }).unique().notNull(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  supplierId: integer("supplier_id").references(() => suppliers.id, { onDelete: 'cascade' }).notNull(),
  status: bulkOrderStatusEnum("status").default('pending'),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  commissionAmount: decimal("commission_amount", { precision: 10, scale: 2 }).default('0'),
  commissionRate: decimal("commission_rate", { precision: 5, scale: 2 }).default('5.0'), // Platform commission %
  paymentMethod: paymentMethodEnum("payment_method").default('momo'),
  paymentStatus: transactionStatusEnum("payment_status").default('pending'),
  deliveryAddress: text("delivery_address"),
  deliveryInstructions: text("delivery_instructions"),
  expectedDeliveryDate: date("expected_delivery_date"),
  actualDeliveryDate: date("actual_delivery_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Bulk Order Items - Individual items in a bulk order
export const bulkOrderItems = pgTable("bulk_order_items", {
  id: serial("id").primaryKey(),
  bulkOrderId: integer("bulk_order_id").references(() => bulkOrders.id, { onDelete: 'cascade' }).notNull(),
  bulkProductId: integer("bulk_product_id").references(() => bulkProducts.id, { onDelete: 'cascade' }).notNull(),
  quantity: integer("quantity").notNull(),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  receivedQuantity: integer("received_quantity").default(0),
});

// Inventory Transactions - Track all inventory movements
export const inventoryTransactions = pgTable("inventory_transactions", {
  id: serial("id").primaryKey(),
  inventoryId: integer("inventory_id").references(() => sellerInventory.id, { onDelete: 'cascade' }).notNull(),
  transactionType: varchar("transaction_type", { length: 20 }).notNull(), // 'restock', 'sale', 'adjustment', 'return'
  quantityChanged: integer("quantity_changed").notNull(), // Positive for additions, negative for reductions
  quantityBefore: integer("quantity_before").notNull(),
  quantityAfter: integer("quantity_after").notNull(),
  unitCost: decimal("unit_cost", { precision: 10, scale: 2 }),
  totalValue: decimal("total_value", { precision: 10, scale: 2 }),
  orderId: integer("order_id").references(() => orders.id, { onDelete: 'set null' }), // Link to sale if applicable
  bulkOrderId: integer("bulk_order_id").references(() => bulkOrders.id, { onDelete: 'set null' }), // Link to restock if applicable
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// =============================================
// ADVANCED INVENTORY TRACKING (PHASE 3) 
// =============================================

// Expiry date tracking for perishable goods (critical for Ghana market)
export const inventoryBatches = pgTable("inventory_batches", {
  id: serial("id").primaryKey(),
  inventoryId: integer("inventory_id").references(() => sellerInventory.id, { onDelete: 'cascade' }).notNull(),
  batchNumber: varchar("batch_number", { length: 50 }).notNull(),
  
  // Batch details
  purchaseDate: timestamp("purchase_date").notNull(),
  expiryDate: timestamp("expiry_date"), // Critical for perishables
  supplierBatchId: varchar("supplier_batch_id", { length: 50 }),
  
  // Quantity tracking
  initialQuantity: integer("initial_quantity").notNull(),
  currentQuantity: integer("current_quantity").notNull(),
  reservedQuantity: integer("reserved_quantity").default(0), // For pending orders
  
  // Cost tracking (FIFO/LIFO support)
  unitCost: decimal("unit_cost", { precision: 10, scale: 2 }).notNull(),
  totalCost: decimal("total_cost", { precision: 10, scale: 2 }).notNull(),
  
  // Condition tracking
  qualityGrade: varchar("quality_grade", { length: 20 }).default('good'), // excellent, good, fair, poor
  storageConditions: text("storage_conditions"), // Temperature, humidity notes
  
  // Status
  isActive: boolean("is_active").default(true),
  isExpired: boolean("is_expired").default(false),
  
  // Metadata
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`), // Supplier info, quality notes
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_inventory_batches_inventory").on(table.inventoryId),
  index("idx_inventory_batches_expiry").on(table.expiryDate),
  index("idx_inventory_batches_active").on(table.isActive),
  index("idx_inventory_batches_expired").on(table.isExpired),
  uniqueIndex("idx_inventory_batches_unique").on(table.inventoryId, table.batchNumber),
]);

// Advanced inventory alerts and notifications
export const inventoryAlerts = pgTable("inventory_alerts", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  inventoryId: integer("inventory_id").references(() => sellerInventory.id, { onDelete: 'cascade' }),
  batchId: integer("batch_id").references(() => inventoryBatches.id, { onDelete: 'cascade' }),
  
  // Alert details
  alertType: varchar("alert_type", { length: 30 }).notNull(), // 'low_stock', 'expiry_warning', 'reorder_suggestion', 'overstocking'
  severity: varchar("severity", { length: 20 }).default('medium'), // low, medium, high, critical
  title: varchar("title", { length: 200 }).notNull(),
  message: text("message").notNull(),
  
  // Status
  isRead: boolean("is_read").default(false),
  isActioned: boolean("is_actioned").default(false),
  isDismissed: boolean("is_dismissed").default(false),
  
  // Scheduling
  alertDate: timestamp("alert_date").defaultNow(),
  expiresAt: timestamp("expires_at"),
  
  // Action metadata
  suggestedActions: jsonb("suggested_actions").default(sql`'[]'::jsonb`), // Array of action suggestions
  actionTaken: text("action_taken"), // What the seller did
  actionedAt: timestamp("actioned_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_inventory_alerts_seller").on(table.sellerId),
  index("idx_inventory_alerts_type").on(table.alertType),
  index("idx_inventory_alerts_unread").on(table.isRead),
  index("idx_inventory_alerts_date").on(table.alertDate),
]);

// Inventory analytics and insights
export const inventoryAnalytics = pgTable("inventory_analytics", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  inventoryId: integer("inventory_id").references(() => sellerInventory.id, { onDelete: 'cascade' }),
  
  // Time period
  periodType: varchar("period_type", { length: 20 }).notNull(), // 'daily', 'weekly', 'monthly', 'quarterly'
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  
  // Sales analytics
  unitsSold: integer("units_sold").default(0),
  revenueGenerated: decimal("revenue_generated", { precision: 10, scale: 2 }).default('0'),
  averageSellingPrice: decimal("average_selling_price", { precision: 10, scale: 2 }),
  
  // Inventory performance
  turnoverRate: decimal("turnover_rate", { precision: 6, scale: 4 }), // How fast inventory moves
  daysInStock: integer("days_in_stock"), // Average days to sell
  stockoutDays: integer("stockout_days").default(0), // Days out of stock
  
  // Profitability
  totalCostOfGoodsSold: decimal("total_cost_of_goods_sold", { precision: 10, scale: 2 }).default('0'),
  grossProfit: decimal("gross_profit", { precision: 10, scale: 2 }).default('0'),
  grossMargin: decimal("gross_margin", { precision: 6, scale: 4 }), // Gross profit / revenue
  
  // Waste and losses
  expiredUnits: integer("expired_units").default(0),
  expiredValue: decimal("expired_value", { precision: 10, scale: 2 }).default('0'),
  damagedUnits: integer("damaged_units").default(0),
  damagedValue: decimal("damaged_value", { precision: 10, scale: 2 }).default('0'),
  
  // Demand patterns
  peakSalesDays: jsonb("peak_sales_days").default(sql`'[]'::jsonb`), // ['Monday', 'Friday']
  seasonalTrends: jsonb("seasonal_trends").default(sql`'{}'::jsonb`), // Monthly/seasonal patterns
  
  // Forecasting data
  predictedDemand: integer("predicted_demand"), // Next period prediction
  recommendedStockLevel: integer("recommended_stock_level"),
  recommendedReorderQuantity: integer("recommended_reorder_quantity"),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_inventory_analytics_seller").on(table.sellerId),
  index("idx_inventory_analytics_inventory").on(table.inventoryId),
  index("idx_inventory_analytics_period").on(table.periodType, table.periodStart),
  uniqueIndex("idx_inventory_analytics_unique").on(table.sellerId, table.inventoryId, table.periodType, table.periodStart),
]);

// Supplier Ratings - Sellers rate suppliers
export const supplierRatings = pgTable("supplier_ratings", {
  id: serial("id").primaryKey(),
  supplierId: integer("supplier_id").references(() => suppliers.id, { onDelete: 'cascade' }).notNull(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  bulkOrderId: integer("bulk_order_id").references(() => bulkOrders.id, { onDelete: 'cascade' }),
  rating: integer("rating").notNull(), // 1-5 stars
  productQuality: integer("product_quality"), // 1-5
  deliveryTime: integer("delivery_time"), // 1-5
  communication: integer("communication"), // 1-5
  packaging: integer("packaging"), // 1-5
  review: text("review"),
  wouldRecommend: boolean("would_recommend"),
  createdAt: timestamp("created_at").defaultNow(),
});

// =============================================
// LOGISTICS SCHEMA EXPORTS
// =============================================

export const insertCourierSchema = createInsertSchema(couriers);
export type InsertCourier = z.infer<typeof insertCourierSchema>;
export type Courier = typeof couriers.$inferSelect;

export const insertDeliveryRequestSchema = createInsertSchema(deliveryRequests);
export type InsertDeliveryRequest = z.infer<typeof insertDeliveryRequestSchema>;
export type DeliveryRequest = typeof deliveryRequests.$inferSelect;

export const insertDeliveryTrackingSchema = createInsertSchema(deliveryTracking);
export type InsertDeliveryTracking = z.infer<typeof insertDeliveryTrackingSchema>;
export type DeliveryTracking = typeof deliveryTracking.$inferSelect;

export const insertCourierRatingSchema = createInsertSchema(courierRatings);
export type InsertCourierRating = z.infer<typeof insertCourierRatingSchema>;
export type CourierRating = typeof courierRatings.$inferSelect;

export const insertCourierPaymentSchema = createInsertSchema(courierPayments);
export type InsertCourierPayment = z.infer<typeof insertCourierPaymentSchema>;
export type CourierPayment = typeof courierPayments.$inferSelect;

// =============================================
// MESSAGING SCHEMA EXPORTS
// =============================================

export const insertConversationSchema = createInsertSchema(conversations);
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = typeof conversations.$inferSelect;


export const insertMessageReadReceiptSchema = createInsertSchema(messageReadReceipts);
export type InsertMessageReadReceipt = z.infer<typeof insertMessageReadReceiptSchema>;
export type MessageReadReceipt = typeof messageReadReceipts.$inferSelect;

// =============================================
// INVENTORY & SUPPLIER SCHEMA EXPORTS
// =============================================

export const insertSupplierSchema = createInsertSchema(suppliers);
export type InsertSupplier = z.infer<typeof insertSupplierSchema>;
export type Supplier = typeof suppliers.$inferSelect;

export const insertBulkProductSchema = createInsertSchema(bulkProducts);
export type InsertBulkProduct = z.infer<typeof insertBulkProductSchema>;
export type BulkProduct = typeof bulkProducts.$inferSelect;

export const insertSellerInventorySchema = createInsertSchema(sellerInventory);
export type InsertSellerInventory = z.infer<typeof insertSellerInventorySchema>;
export type SellerInventory = typeof sellerInventory.$inferSelect;

export const insertBulkOrderSchema = createInsertSchema(bulkOrders);
export type InsertBulkOrder = z.infer<typeof insertBulkOrderSchema>;
export type BulkOrder = typeof bulkOrders.$inferSelect;

export const insertBulkOrderItemSchema = createInsertSchema(bulkOrderItems);
export type InsertBulkOrderItem = z.infer<typeof insertBulkOrderItemSchema>;
export type BulkOrderItem = typeof bulkOrderItems.$inferSelect;

// Queue management schema exports
export const insertQueueOrderSchema = createInsertSchema(queueOrders);
export type InsertQueueOrder = z.infer<typeof insertQueueOrderSchema>;
export type QueueOrder = typeof queueOrders.$inferSelect;

export const insertQueueNotificationSchema = createInsertSchema(queueNotifications);
export type InsertQueueNotification = z.infer<typeof insertQueueNotificationSchema>;
export type QueueNotification = typeof queueNotifications.$inferSelect;

export const insertQueueAnalyticsSchema = createInsertSchema(queueAnalytics);
export type InsertQueueAnalytics = z.infer<typeof insertQueueAnalyticsSchema>;
export type QueueAnalytics = typeof queueAnalytics.$inferSelect;

export const insertSellerQRCodeSchema = createInsertSchema(sellerQRCodes);
export type InsertSellerQRCode = z.infer<typeof insertSellerQRCodeSchema>;
export type SellerQRCode = typeof sellerQRCodes.$inferSelect;

export const insertInventoryTransactionSchema = createInsertSchema(inventoryTransactions);
export type InsertInventoryTransaction = z.infer<typeof insertInventoryTransactionSchema>;
export type InventoryTransaction = typeof inventoryTransactions.$inferSelect;

// Advanced inventory schemas
export const insertInventoryBatchSchema = createInsertSchema(inventoryBatches);
export type InsertInventoryBatch = z.infer<typeof insertInventoryBatchSchema>;
export type InventoryBatch = typeof inventoryBatches.$inferSelect;

export const insertInventoryAlertSchema = createInsertSchema(inventoryAlerts);
export type InsertInventoryAlert = z.infer<typeof insertInventoryAlertSchema>;
export type InventoryAlert = typeof inventoryAlerts.$inferSelect;

export const insertInventoryAnalyticsSchema = createInsertSchema(inventoryAnalytics);
export type InsertInventoryAnalytics = z.infer<typeof insertInventoryAnalyticsSchema>;
export type InventoryAnalytics = typeof inventoryAnalytics.$inferSelect;

export const insertSupplierRatingSchema = createInsertSchema(supplierRatings);
export type InsertSupplierRating = z.infer<typeof insertSupplierRatingSchema>;
export type SupplierRating = typeof supplierRatings.$inferSelect;

// =============================================
// PRICE CHECK & CONVERSION LAYER TABLES
// =============================================

// Price Events - Market data with seller attribution
export const priceEvents = pgTable("price_events", {
  id: serial("id").primaryKey(),
  productSlug: varchar("product_slug", { length: 100 }).notNull(),
  city: varchar("city", { length: 50 }).notNull(),
  priceMinor: integer("price_minor").notNull(), // Price in pesewas
  currency: varchar("currency", { length: 3 }).default('GHS'),
  sellerUserId: integer("seller_user_id").references(() => users.id, { onDelete: 'set null' }),
  standId: integer("stand_id"), // References stands.id when available
  source: varchar("source", { length: 50 }).default('user_report'), // 'user_report', 'seller_listing', 'market_survey'
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`), // Additional context
  capturedAt: timestamp("captured_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  productCityIdx: index("price_events_product_city_idx").on(table.productSlug, table.city, table.capturedAt.desc()),
  sellerIdx: index("price_events_seller_idx").on(table.sellerUserId),
  standIdx: index("price_events_stand_idx").on(table.standId),
}));

// Price Alerts V2 - User subscriptions for price changes (conversion layer)
export const priceAlertsV2 = pgTable("price_alerts_v2", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  productSlug: varchar("product_slug", { length: 100 }).notNull(),
  city: varchar("city", { length: 50 }).notNull(),
  targetPriceMinor: integer("target_price_minor").notNull(), // Target price in pesewas
  active: boolean("active").default(true),
  lastNotifiedAt: timestamp("last_notified_at"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  userProductCityIdx: index("price_alerts_v2_user_product_city_idx").on(table.userId, table.productSlug, table.city),
  activeIdx: index("price_alerts_v2_active_idx").on(table.active),
  targetPriceIdx: index("price_alerts_v2_target_price_idx").on(table.targetPriceMinor),
}));

// Notifications - Push/SMS/in-app notification delivery system
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  type: notificationTypeEnum("type").notNull(),
  channel: notificationChannelEnum("channel").notNull(),
  payload: jsonb("payload").default(sql`'{}'::jsonb`),
  status: notificationStatusEnum("status").default('queued'),
  read: boolean("read").default(false),
  error: text("error"),
  createdAt: timestamp("created_at").defaultNow(),
  sentAt: timestamp("sent_at"),
}, (table) => ({
  userCreatedAtIdx: index("notifications_user_created_at_idx").on(table.userId, table.createdAt.desc()),
  statusIdx: index("notifications_status_idx").on(table.status),
  readIdx: index("notifications_read_idx").on(table.read),
}));

// =============================================
// CUSTOMER RELATIONSHIP MANAGEMENT SYSTEM
// =============================================

// Customer Profiles - Enhanced CRM for sellers
export const customerProfiles = pgTable("customer_profiles", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Customer Identity
  customerName: varchar("customer_name", { length: 200 }).notNull(),
  customerPhone: varchar("customer_phone", { length: 20 }),
  customerEmail: varchar("customer_email", { length: 100 }),
  
  // Customer Behavior
  totalPurchases: decimal("total_purchases", { precision: 10, scale: 2 }).default('0'),
  totalTransactions: integer("total_transactions").default(0),
  averageOrderValue: decimal("average_order_value", { precision: 8, scale: 2 }).default('0'),
  lastPurchaseDate: timestamp("last_purchase_date"),
  firstPurchaseDate: timestamp("first_purchase_date"),
  
  // Credit Management
  creditLimit: decimal("credit_limit", { precision: 8, scale: 2 }).default('0'),
  currentCredit: decimal("current_credit", { precision: 8, scale: 2 }).default('0'),
  paymentHistory: jsonb("payment_history").default(sql`'[]'::jsonb`), // [{date, amount, status}]
  creditRating: varchar("credit_rating", { length: 10 }).default('new'), // new, good, excellent, risk
  
  // Communication Preferences
  preferredContactMethod: varchar("preferred_contact_method", { length: 20 }).default('phone'),
  allowsPromotionalMessages: boolean("allows_promotional_messages").default(true),
  lastContactedAt: timestamp("last_contacted_at"),
  
  // Customer Segmentation
  customerType: varchar("customer_type", { length: 20 }).default('regular'), // regular, vip, wholesale, retail
  tags: jsonb("tags").default(sql`'[]'::jsonb`), // ["frequent_buyer", "pays_on_time", "bulk_orders"]
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_customer_profiles_seller").on(table.sellerId),
  index("idx_customer_profiles_phone").on(table.customerPhone),
  index("idx_customer_profiles_total_purchases").on(table.totalPurchases.desc()),
]);

// UNIFIED CUSTOMER IDENTITY SYSTEM
// Global customer profiles that can have multiple phone numbers and work across sellers
export const unifiedCustomerProfiles = pgTable("unified_customer_profiles", {
  id: serial("id").primaryKey(),
  displayName: varchar("display_name", { length: 100 }).notNull(),
  primaryPhone: varchar("primary_phone", { length: 20 }), // Primary contact number
  creditLimit: decimal("credit_limit", { precision: 10, scale: 2 }).default("0.00"), // Credit limit in GHS
  notes: text("notes"), // General notes about this customer
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_unified_customer_profiles_primary_phone").on(table.primaryPhone),
]);

// Phone numbers linked to unified customer profiles for flexible MoMo routing
export const customerPhoneNumbers = pgTable("customer_phone_numbers", {
  id: serial("id").primaryKey(),
  unifiedProfileId: integer("unified_profile_id").references(() => unifiedCustomerProfiles.id, { onDelete: 'cascade' }).notNull(),
  phone: varchar("phone", { length: 20 }).unique().notNull(), // E.164 format +233XXXXXXXXX
  operator: varchar("operator", { length: 20 }).notNull(), // mtn, vodafone, airteltigo, telecel
  isPrimary: boolean("is_primary").default(false), // One primary phone per profile
  verifiedAt: timestamp("verified_at"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_customer_phone_numbers_profile").on(table.unifiedProfileId),
  index("idx_customer_phone_numbers_phone").on(table.phone),
  uniqueIndex("idx_customer_phone_numbers_primary_unique").on(table.unifiedProfileId).where(sql`${table.isPrimary} = true`),
]);

// Unified credit profiles - consolidated across all sellers
export const unifiedCreditProfiles = pgTable("unified_credit_profiles", {
  unifiedProfileId: integer("unified_profile_id").primaryKey().references(() => unifiedCustomerProfiles.id, { onDelete: 'cascade' }),
  trustScore: integer("trust_score").default(50).notNull(), // 0-100
  maxCreditLimit: decimal("max_credit_limit", { precision: 10, scale: 2 }).default('0.00'),
  currentBalance: decimal("current_balance", { precision: 10, scale: 2 }).default('0.00'),
  riskLevel: varchar("risk_level", { length: 20 }).default('medium').notNull(), // low, medium, high
  status: varchar("status", { length: 20 }).default('approved').notNull(), // approved, limited, declined
  totalTransactions: integer("total_transactions").default(0),
  onTimePayments: integer("on_time_payments").default(0),
  latePayments: integer("late_payments").default(0),
  lastTransactionAt: timestamp("last_transaction_at"),
  lastPaymentAt: timestamp("last_payment_at"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Link existing seller-specific customer profiles to unified profiles
export const customerProfileUnifiedLinks = pgTable("customer_profile_unified_links", {
  id: serial("id").primaryKey(),
  customerProfileId: integer("customer_profile_id").references(() => customerProfiles.id, { onDelete: 'cascade' }).notNull(),
  unifiedProfileId: integer("unified_profile_id").references(() => unifiedCustomerProfiles.id, { onDelete: 'cascade' }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_customer_profile_unified_links_customer").on(table.customerProfileId),
  index("idx_customer_profile_unified_links_unified").on(table.unifiedProfileId),
]);
export const salesAnalytics = pgTable("sales_analytics", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Time Period
  analyticsPeriod: varchar("analytics_period", { length: 20 }).notNull(), // daily, weekly, monthly
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  
  // Sales Metrics
  totalSales: decimal("total_sales", { precision: 12, scale: 2 }).default('0'),
  totalTransactions: integer("total_transactions").default(0),
  cashSales: decimal("cash_sales", { precision: 10, scale: 2 }).default('0'),
  creditSales: decimal("credit_sales", { precision: 10, scale: 2 }).default('0'),
  averageTransactionValue: decimal("average_transaction_value", { precision: 8, scale: 2 }).default('0'),
  
  // Customer Metrics
  newCustomers: integer("new_customers").default(0),
  returningCustomers: integer("returning_customers").default(0),
  totalUniqueCustomers: integer("total_unique_customers").default(0),
  
  // Product Performance
  topSellingProducts: jsonb("top_selling_products").default(sql`'[]'::jsonb`), // [{product, quantity, revenue}]
  productCategorySales: jsonb("product_category_sales").default(sql`'{}'::jsonb`), // {food: 500, household: 200}
  
  // Payment & Credit
  outstandingCredit: decimal("outstanding_credit", { precision: 10, scale: 2 }).default('0'),
  paymentsReceived: decimal("payments_received", { precision: 10, scale: 2 }).default('0'),
  overdueAmount: decimal("overdue_amount", { precision: 8, scale: 2 }).default('0'),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_sales_analytics_seller").on(table.sellerId),
  index("idx_sales_analytics_period").on(table.analyticsPeriod, table.periodStart),
]);

// Payment Tracking - Mobile money and payment confirmations
export const paymentTracking = pgTable("payment_tracking", {
  id: serial("id").primaryKey(),
  transactionId: integer("transaction_id").references(() => transactions.id, { onDelete: 'cascade' }),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  customerId: integer("customer_id").references(() => customerProfiles.id, { onDelete: 'set null' }),
  
  // Payment Details
  paymentMethod: varchar("payment_method", { length: 30 }).notNull(), // mtn_momo, vodafone_cash, cash, bank_transfer
  paymentReference: varchar("payment_reference", { length: 100 }), // Mobile money reference
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default('GHS'),
  
  // Payment Status
  status: varchar("status", { length: 20 }).default('pending'), // pending, confirmed, failed, cancelled
  confirmationCode: varchar("confirmation_code", { length: 50 }),
  confirmedAt: timestamp("confirmed_at"),
  confirmationSource: varchar("confirmation_source", { length: 30 }), // sms, api, manual
  
  // SMS & Notification
  smsConfirmationSent: boolean("sms_confirmation_sent").default(false),
  customerNotified: boolean("customer_notified").default(false),
  remindersSent: integer("reminders_sent").default(0),
  lastReminderAt: timestamp("last_reminder_at"),
  
  // Metadata
  paymentNotes: text("payment_notes"),
  failureReason: text("failure_reason"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_payment_tracking_seller").on(table.sellerId),
  index("idx_payment_tracking_transaction").on(table.transactionId),
  index("idx_payment_tracking_reference").on(table.paymentReference),
  index("idx_payment_tracking_status").on(table.status),
]);

// SMS Communications - Track all seller-customer communications
export const smsComms = pgTable("sms_communications", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  customerId: integer("customer_id").references(() => customerProfiles.id, { onDelete: 'set null' }),
  
  // Message Details
  messageType: varchar("message_type", { length: 30 }).notNull(), // transaction_confirm, payment_reminder, promotional, custom
  phoneNumber: varchar("phone_number", { length: 20 }).notNull(),
  messageContent: text("message_content").notNull(),
  
  // Delivery Status
  status: varchar("status", { length: 20 }).default('queued'), // queued, sent, delivered, failed
  sentAt: timestamp("sent_at"),
  deliveredAt: timestamp("delivered_at"),
  failureReason: text("failure_reason"),
  
  // Context
  relatedTransactionId: integer("related_transaction_id").references(() => transactions.id, { onDelete: 'set null' }),
  campaignId: varchar("campaign_id", { length: 50 }),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_sms_comms_seller").on(table.sellerId),
  index("idx_sms_comms_phone").on(table.phoneNumber),
  index("idx_sms_comms_status").on(table.status),
  index("idx_sms_comms_type").on(table.messageType),
]);

// =============================================
// FIELD DATA COLLECTION SYSTEM - Professional Market Intelligence Network
export const fieldDataCollectors = pgTable("field_data_collectors", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  collectorId: varchar("collector_id", { length: 20 }).unique().notNull(), // e.g., "FDC-001-ACC"
  status: collectorStatusEnum("status").default('training'),
  territoryAssignment: jsonb("territory_assignment").default(sql`'[]'::jsonb`), // Array of market/region assignments
  performanceScore: decimal("performance_score", { precision: 3, scale: 2 }).default('0'),
  totalSubmissions: integer("total_submissions").default(0),
  verifiedSubmissions: integer("verified_submissions").default(0),
  rejectedSubmissions: integer("rejected_submissions").default(0),
  lastActiveAt: timestamp("last_active_at"),
  trainingCompletedAt: timestamp("training_completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  userIdx: index("field_collectors_user_idx").on(table.userId),
  statusIdx: index("field_collectors_status_idx").on(table.status),
  performanceIdx: index("field_collectors_performance_idx").on(table.performanceScore.desc()),
}));

export const fieldDataSubmissions = pgTable("field_data_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  collectorId: integer("collector_id").references(() => fieldDataCollectors.id, { onDelete: 'cascade' }).notNull(),
  productSlug: varchar("product_slug", { length: 100 }).notNull(),
  productName: varchar("product_name", { length: 200 }).notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  marketName: varchar("market_name", { length: 100 }).notNull(),
  stallLocation: varchar("stall_location", { length: 100 }), // "Block A, Stall 23"
  city: varchar("city", { length: 50 }).notNull(),
  region: varchar("region", { length: 50 }).notNull(),
  priceMinor: integer("price_minor").notNull(), // Price in pesewas
  currency: varchar("currency", { length: 3 }).default('GHS'),
  quantity: varchar("quantity", { length: 50 }), // "1kg", "1 paint bucket", "1 tuber"
  quality: varchar("quality", { length: 50 }), // "premium", "standard", "low"
  gpsLat: decimal("gps_lat", { precision: 10, scale: 8 }).notNull(),
  gpsLng: decimal("gps_lng", { precision: 11, scale: 8 }).notNull(),
  gpsAccuracy: decimal("gps_accuracy", { precision: 5, scale: 2 }), // meters
  photoUrls: jsonb("photo_urls").default(sql`'[]'::jsonb`), // Array of photo URLs
  voiceNoteUrl: text("voice_note_url"), // Optional voice note in local language
  additionalNotes: text("additional_notes"),
  status: fieldDataStatusEnum("status").default('pending'),
  verifiedBy: integer("verified_by").references(() => users.id, { onDelete: 'set null' }),
  verifiedAt: timestamp("verified_at"),
  rejectionReason: text("rejection_reason"),
  validationScore: decimal("validation_score", { precision: 3, scale: 2 }), // Automated quality score
  submittedAt: timestamp("submitted_at").defaultNow(),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`), // Device info, network quality, etc.
}, (table) => ({
  collectorIdx: index("field_submissions_collector_idx").on(table.collectorId),
  productCityIdx: index("field_submissions_product_city_idx").on(table.productSlug, table.city, table.submittedAt.desc()),
  statusIdx: index("field_submissions_status_idx").on(table.status),
  locationIdx: index("field_submissions_location_idx").on(table.gpsLat, table.gpsLng),
  validationIdx: index("field_submissions_validation_idx").on(table.validationScore.desc()),
}));

export const fieldDataValidations = pgTable("field_data_validations", {
  id: serial("id").primaryKey(),
  submissionId: varchar("submission_id").references(() => fieldDataSubmissions.id, { onDelete: 'cascade' }).notNull(),
  validationType: varchar("validation_type", { length: 50 }).notNull(), // 'gps_check', 'photo_analysis', 'price_range', 'duplicate_detection'
  validationResult: varchar("validation_result", { length: 20 }).notNull(), // 'pass', 'fail', 'warning'
  validationData: jsonb("validation_data").default(sql`'{}'::jsonb`),
  confidence: decimal("confidence", { precision: 3, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  submissionIdx: index("field_validations_submission_idx").on(table.submissionId),
  typeResultIdx: index("field_validations_type_result_idx").on(table.validationType, table.validationResult),
}));

export const fieldDataPerformanceMetrics = pgTable("field_data_performance_metrics", {
  id: serial("id").primaryKey(),
  collectorId: integer("collector_id").references(() => fieldDataCollectors.id, { onDelete: 'cascade' }).notNull(),
  metricDate: date("metric_date").notNull(),
  submissionsCount: integer("submissions_count").default(0),
  verifiedCount: integer("verified_count").default(0),
  rejectedCount: integer("rejected_count").default(0),
  avgValidationScore: decimal("avg_validation_score", { precision: 3, scale: 2 }),
  territoryCoverage: decimal("territory_coverage", { precision: 5, scale: 2 }), // Percentage of assigned territory covered
  responseTime: integer("response_time"), // Average minutes to submit after assignment
  uniqueMarketsVisited: integer("unique_markets_visited").default(0),
  qualityScore: decimal("quality_score", { precision: 3, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  collectorDateIdx: index("field_performance_collector_date_idx").on(table.collectorId, table.metricDate.desc()),
  qualityIdx: index("field_performance_quality_idx").on(table.qualityScore.desc()),
}));

// Analytics Events - Comprehensive event tracking
export const analyticsEvents = pgTable("analytics_events", {
  id: serial("id").primaryKey(),
  event: varchar("event", { length: 100 }).notNull(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'set null' }),
  anonRef: varchar("anon_ref", { length: 50 }), // Anonymous user reference
  payload: jsonb("payload").default(sql`'{}'::jsonb`), // Event-specific data
  sessionId: varchar("session_id", { length: 100 }),
  userAgent: text("user_agent"),
  ipAddress: varchar("ip_address", { length: 45 }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  eventIdx: index("analytics_events_event_idx").on(table.event),
  createdAtIdx: index("analytics_events_created_at_idx").on(table.createdAt.desc()),
  userIdx: index("analytics_events_user_idx").on(table.userId),
  anonRefIdx: index("analytics_events_anon_ref_idx").on(table.anonRef),
}));

// Anonymous Coins Buffer - Temporarily store coins for anonymous users
export const coinsAnonBuffer = pgTable("coins_anon_buffer", {
  id: serial("id").primaryKey(),
  anonRef: varchar("anon_ref", { length: 50 }).notNull(), // Short anonymous reference
  coins: integer("coins").default(0),
  reason: varchar("reason", { length: 100 }), // 'price_check', 'share', 'visit'
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`), // Additional context
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  anonRefIdx: index("coins_anon_buffer_anon_ref_idx").on(table.anonRef),
  createdAtIdx: index("coins_anon_buffer_created_at_idx").on(table.createdAt),
}));

// =============================================
// DIGITAL SAFE - AUTO-SAVINGS & GOAL SETTING
// =============================================

export const savingsGoalStatusEnum = pgEnum('savings_goal_status', ['active', 'completed', 'paused', 'cancelled']);
export const autoSavingsFrequencyEnum = pgEnum('auto_savings_frequency', ['daily', 'weekly', 'monthly', 'per_sale']);
export const savingsTransactionTypeEnum = pgEnum('savings_transaction_type', ['deposit', 'withdrawal', 'auto_save', 'goal_completion_bonus', 'interest']);

// Savings Goals - User-defined financial targets
export const savingsGoals = pgTable("savings_goals", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  title: varchar("title", { length: 100 }).notNull(),
  description: text("description"),
  targetAmount: decimal("target_amount", { precision: 10, scale: 2 }).notNull(),
  currentAmount: decimal("current_amount", { precision: 10, scale: 2 }).default('0.00'),
  targetDate: date("target_date"),
  status: savingsGoalStatusEnum("status").default('active'),
  category: varchar("category", { length: 50 }), // 'emergency', 'business', 'personal', 'family'
  imageUrl: text("image_url"), // Goal visualization image
  isPublic: boolean("is_public").default(false), // Share progress with community
  milestoneRewards: jsonb("milestone_rewards").default(sql`'[]'::jsonb`), // Gamification rewards at 25%, 50%, 75%
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Auto-Savings Rules - Automated saving behaviors
export const autoSavingsRules = pgTable("auto_savings_rules", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  goalId: integer("goal_id").references(() => savingsGoals.id, { onDelete: 'cascade' }),
  ruleName: varchar("rule_name", { length: 100 }).notNull(),
  frequency: autoSavingsFrequencyEnum("frequency").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }), // Fixed amount
  percentage: decimal("percentage", { precision: 5, scale: 2 }), // Percentage of sale/income
  triggerCondition: varchar("trigger_condition", { length: 100 }), // 'after_sale', 'daily_at_6pm', 'weekly_friday'
  isActive: boolean("is_active").default(true),
  lastTriggered: timestamp("last_triggered"),
  totalSaved: decimal("total_saved", { precision: 10, scale: 2 }).default('0.00'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Savings Transactions - All savings deposits/withdrawals
export const savingsTransactions = pgTable("savings_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  goalId: integer("goal_id").references(() => savingsGoals.id, { onDelete: 'set null' }),
  autoSavingsRuleId: integer("auto_savings_rule_id").references(() => autoSavingsRules.id, { onDelete: 'set null' }),
  type: savingsTransactionTypeEnum("type").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  description: text("description"),
  mobileMoneyReference: varchar("mobile_money_reference", { length: 100 }), // For actual MoMo transactions
  balanceBefore: decimal("balance_before", { precision: 10, scale: 2 }).notNull(),
  balanceAfter: decimal("balance_after", { precision: 10, scale: 2 }).notNull(),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`), // Additional context (sale_id, rule_trigger, etc.)
  createdAt: timestamp("created_at").defaultNow(),
});

// =============================================
// DISPUTES & TRUST MANAGEMENT SYSTEM
// =============================================

// Disputes - Order dispute management with auto-resolution rules
export const disputes = pgTable("disputes", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id, { onDelete: 'cascade' }).notNull(),
  buyerId: integer("buyer_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  type: disputeTypeEnum("type").notNull(),
  status: disputeStatusEnum("status").default('filed'),
  
  // Dispute Details
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  buyerEvidence: jsonb("buyer_evidence").default(sql`'[]'::jsonb`), // Images, screenshots, documents
  sellerEvidence: jsonb("seller_evidence").default(sql`'[]'::jsonb`),
  
  // Auto-Resolution & Rules Engine
  autoRule: disputeRuleEnum("auto_rule"), // Applied auto-rule if any
  autoRuleAppliedAt: timestamp("auto_rule_applied_at"),
  evidenceDeadline: timestamp("evidence_deadline"), // 72 hours from filing
  
  // Resolution & Impact
  resolution: disputeResolutionEnum("resolution"),
  resolutionNotes: text("resolution_notes"),
  refundAmount: decimal("refund_amount", { precision: 10, scale: 2 }),
  
  // Credit Score Impact
  buyerCreditImpact: integer("buyer_credit_impact").default(0), // +/- credit score change
  sellerCreditImpact: integer("seller_credit_impact").default(0),
  creditImpactApplied: boolean("credit_impact_applied").default(false),
  
  // Admin & Escalation
  assignedOpUserId: integer("assigned_op_user_id").references(() => users.id, { onDelete: 'set null' }),
  escalationLevel: integer("escalation_level").default(0), // 0=auto, 1=ops, 2=senior
  
  // Timestamps
  filedAt: timestamp("filed_at").defaultNow(),
  respondedAt: timestamp("responded_at"), // When seller responds
  resolvedAt: timestamp("resolved_at"),
  closedAt: timestamp("closed_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  orderIdx: index("disputes_order_idx").on(table.orderId),
  buyerIdx: index("disputes_buyer_idx").on(table.buyerId),
  sellerIdx: index("disputes_seller_idx").on(table.sellerId),
  statusIdx: index("disputes_status_idx").on(table.status),
  typeIdx: index("disputes_type_idx").on(table.type),
  filedAtIdx: index("disputes_filed_at_idx").on(table.filedAt.desc()),
}));

// Dispute Messages - Communication thread for disputes
export const disputeMessages = pgTable("dispute_messages", {
  id: serial("id").primaryKey(),
  disputeId: integer("dispute_id").references(() => disputes.id, { onDelete: 'cascade' }).notNull(),
  senderId: integer("sender_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  senderRole: varchar("sender_role", { length: 20 }).notNull(), // buyer, seller, ops
  
  messageType: varchar("message_type", { length: 30 }).default('text'), // text, evidence, system
  content: text("content"),
  evidenceUrls: jsonb("evidence_urls").default(sql`'[]'::jsonb`), // Supporting documents/images
  
  isSystemMessage: boolean("is_system_message").default(false),
  systemEvent: varchar("system_event", { length: 50 }), // 'dispute_filed', 'evidence_submitted', 'auto_resolved'
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  disputeIdx: index("dispute_messages_dispute_idx").on(table.disputeId),
  createdAtIdx: index("dispute_messages_created_at_idx").on(table.createdAt.desc()),
}));

// Dispute Rules - Auto-resolution configuration
export const disputeRules = pgTable("dispute_rules", {
  id: serial("id").primaryKey(),
  type: disputeTypeEnum("type").notNull(),
  condition: varchar("condition", { length: 100 }).notNull(), // seller_rating_below_3, order_value_under_50, etc
  rule: disputeRuleEnum("rule").notNull(),
  isActive: boolean("is_active").default(true),
  priority: integer("priority").default(1), // Higher = first applied
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`), // Additional rule parameters
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  typeIdx: index("dispute_rules_type_idx").on(table.type),
  activeIdx: index("dispute_rules_active_idx").on(table.isActive),
  priorityIdx: index("dispute_rules_priority_idx").on(table.priority.desc()),
}));

// Digital Safe User Settings - Personal safe configuration
export const digitalSafeSettings = pgTable("digital_safe_settings", {
  userId: integer("user_id").primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  totalSavingsBalance: decimal("total_savings_balance", { precision: 10, scale: 2 }).default('0.00'),
  autoSavingsEnabled: boolean("auto_savings_enabled").default(true),
  notificationsEnabled: boolean("notifications_enabled").default(true),
  weeklyGoalReminders: boolean("weekly_goal_reminders").default(true),
  defaultAutoSavePercentage: decimal("default_auto_save_percentage", { precision: 5, scale: 2 }).default('5.00'), // 5% of sales
  mobileMoneyLinked: boolean("mobile_money_linked").default(false),
  mobileMoneyProvider: varchar("mobile_money_provider", { length: 50 }), // 'mtn_momo', 'vodafone_cash'
  mobileMoneyNumber: varchar("mobile_money_number", { length: 20 }),
  securityPin: varchar("security_pin", { length: 6 }), // Encrypted PIN for withdrawals
  lastWithdrawal: timestamp("last_withdrawal"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Savings Milestones - Gamification achievements
export const savingsMilestones = pgTable("savings_milestones", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  goalId: integer("goal_id").references(() => savingsGoals.id, { onDelete: 'cascade' }).notNull(),
  milestoneType: varchar("milestone_type", { length: 50 }).notNull(), // '25_percent', 'first_week', 'streak_30_days'
  title: varchar("title", { length: 100 }).notNull(),
  description: text("description"),
  rewardAmount: decimal("reward_amount", { precision: 10, scale: 2 }), // Bonus amount
  rewardCoins: integer("reward_coins"), // Empawa Coins reward
  badgeIcon: varchar("badge_icon", { length: 50 }), // Achievement badge
  achievedAt: timestamp("achieved_at").defaultNow(),
});

// Zod schemas for Digital Safe
export const insertSavingsGoalSchema = createInsertSchema(savingsGoals);
export type InsertSavingsGoal = z.infer<typeof insertSavingsGoalSchema>;
export type SavingsGoal = typeof savingsGoals.$inferSelect;

export const insertAutoSavingsRuleSchema = createInsertSchema(autoSavingsRules);
export type InsertAutoSavingsRule = z.infer<typeof insertAutoSavingsRuleSchema>;
export type AutoSavingsRule = typeof autoSavingsRules.$inferSelect;

export const insertSavingsTransactionSchema = createInsertSchema(savingsTransactions);
export type InsertSavingsTransaction = z.infer<typeof insertSavingsTransactionSchema>;
export type SavingsTransaction = typeof savingsTransactions.$inferSelect;

export const insertDigitalSafeSettingsSchema = createInsertSchema(digitalSafeSettings);
export type InsertDigitalSafeSettings = z.infer<typeof insertDigitalSafeSettingsSchema>;
export type DigitalSafeSettings = typeof digitalSafeSettings.$inferSelect;

export const insertSavingsMilestoneSchema = createInsertSchema(savingsMilestones);
export type InsertSavingsMilestone = z.infer<typeof insertSavingsMilestoneSchema>;
export type SavingsMilestone = typeof savingsMilestones.$inferSelect;

// =============================================
// PRICE CHECK & CONVERSION LAYER SCHEMA EXPORTS
// =============================================

export const insertPriceEventSchema = createInsertSchema(priceEvents);
export type InsertPriceEvent = z.infer<typeof insertPriceEventSchema>;
export type PriceEvent = typeof priceEvents.$inferSelect;

export const insertPriceAlertV2Schema = createInsertSchema(priceAlertsV2);
export type InsertPriceAlertV2 = z.infer<typeof insertPriceAlertV2Schema>;
export type PriceAlertV2 = typeof priceAlertsV2.$inferSelect;

export const insertAnalyticsEventSchema = createInsertSchema(analyticsEvents);
export type InsertAnalyticsEvent = z.infer<typeof insertAnalyticsEventSchema>;
export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;

export const insertCoinsAnonBufferSchema = createInsertSchema(coinsAnonBuffer);
export type InsertCoinsAnonBuffer = z.infer<typeof insertCoinsAnonBufferSchema>;
export type CoinsAnonBuffer = typeof coinsAnonBuffer.$inferSelect;

export const insertNotificationSchema = createInsertSchema(notifications);
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

// =============================================
// DISPUTES SCHEMA EXPORTS
// =============================================

export const insertDisputeSchema = createInsertSchema(disputes);
export type InsertDispute = z.infer<typeof insertDisputeSchema>;
export type Dispute = typeof disputes.$inferSelect;

export const insertDisputeMessageSchema = createInsertSchema(disputeMessages);
export type InsertDisputeMessage = z.infer<typeof insertDisputeMessageSchema>;
export type DisputeMessage = typeof disputeMessages.$inferSelect;

export const insertDisputeRuleSchema = createInsertSchema(disputeRules);
export type InsertDisputeRule = z.infer<typeof insertDisputeRuleSchema>;
export type DisputeRule = typeof disputeRules.$inferSelect;

// =============================================
// OPS CONSOLE SCHEMA TABLES
// =============================================

// Roles table for RBAC
export const roles = pgTable("roles", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).unique().notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User roles mapping for RBAC
export const userRoles = pgTable("user_roles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  roleId: integer("role_id").references(() => roles.id, { onDelete: 'cascade' }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_user_roles_user_id").on(table.userId),
  index("idx_user_roles_role_id").on(table.roleId),
]);

// Ops audit logs for all privileged actions
export const opsAuditLogs = pgTable("ops_audit_logs", {
  id: serial("id").primaryKey(),
  actorUserId: integer("actor_user_id").references(() => users.id).notNull(),
  actorRole: varchar("actor_role", { length: 50 }).notNull(),
  action: auditActionEnum("action").notNull(),
  resourceType: varchar("resource_type", { length: 100 }).notNull(),
  resourceId: varchar("resource_id", { length: 100 }).notNull(),
  beforeJson: jsonb("before_json"),
  afterJson: jsonb("after_json"),
  reason: text("reason"),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  actingSessionId: integer("acting_session_id"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_ops_audit_logs_actor").on(table.actorUserId),
  index("idx_ops_audit_logs_action").on(table.action),
  index("idx_ops_audit_logs_resource").on(table.resourceType, table.resourceId),
  index("idx_ops_audit_logs_created").on(table.createdAt),
]);

// Scoped acting sessions for limited user impersonation
export const actingSessions = pgTable("acting_sessions", {
  id: serial("id").primaryKey(),
  issuerUserId: integer("issuer_user_id").references(() => users.id).notNull(),
  targetUserId: integer("target_user_id").references(() => users.id).notNull(),
  scope: jsonb("scope").notNull(), // { "can_create_order": true, "can_create_ledger_entry": true }
  expiresAt: timestamp("expires_at").notNull(),
  reason: text("reason").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_acting_sessions_issuer").on(table.issuerUserId),
  index("idx_acting_sessions_target").on(table.targetUserId),
  index("idx_acting_sessions_expires").on(table.expiresAt),
]);

// Ambassador referrals (separate from legacy referrals)
export const opsReferrals = pgTable("ops_referrals", {
  id: serial("id").primaryKey(),
  referrerUserId: integer("referrer_user_id").references(() => users.id).notNull(),
  refereeUserId: integer("referee_user_id").references(() => users.id).notNull(),
  channel: referralChannelEnum("channel").notNull(),
  code: varchar("code", { length: 50 }).unique().notNull(),
  rewardStatus: referralStatusEnum("reward_status").default('pending'),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_ops_referrals_referrer").on(table.referrerUserId),
  index("idx_ops_referrals_code").on(table.code),
]);

// Enhanced disputes table for ops console
export const opsDisputes = pgTable("ops_disputes", {
  id: serial("id").primaryKey(),
  raiserUserId: integer("raiser_user_id").references(() => users.id).notNull(),
  orderId: integer("order_id").references(() => orders.id),
  ledgerEntryId: integer("ledger_entry_id").references(() => ledgerEntries.id),
  category: disputeCategoryEnum("category").notNull(),
  status: opsDisputeStatusEnum("status").default('open'),
  evidenceJson: jsonb("evidence_json"), // receipts, screenshots metadata
  resolutionJson: jsonb("resolution_json"), // outcome & credits/debits
  affectsCredit: boolean("affects_credit").default(false),
  assignedToUserId: integer("assigned_to_user_id").references(() => users.id),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_ops_disputes_raiser").on(table.raiserUserId),
  index("idx_ops_disputes_status").on(table.status),
  index("idx_ops_disputes_created").on(table.createdAt),
]);

// Price records for market intelligence
export const priceRecords = pgTable("price_records", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").references(() => products.id),
  sellerId: integer("seller_id").references(() => users.id),
  locationPlaceCode: varchar("location_place_code", { length: 50 }),
  priceMinor: integer("price_minor").notNull(), // store in pesewas
  source: priceSourceEnum("source").notNull(),
  observedAt: timestamp("observed_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_price_records_product").on(table.productId),
  index("idx_price_records_location").on(table.locationPlaceCode),
  index("idx_price_records_observed").on(table.observedAt),
]);

// KYC records for verification queue
export const kycRecords = pgTable("kyc_records", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  method: kycMethodEnum("method").notNull(),
  status: kycStatusEnum("status").default('pending'),
  fieldsJson: jsonb("fields_json"), // last4, doc number hash, etc.
  verifiedAt: timestamp("verified_at"),
  reviewedByUserId: integer("reviewed_by_user_id").references(() => users.id),
  rejectionReason: text("rejection_reason"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_kyc_records_user").on(table.userId),
  index("idx_kyc_records_status").on(table.status),
  index("idx_kyc_records_method").on(table.method),
]);

// =============================================
// OPS CONSOLE SCHEMA EXPORTS
// =============================================

export const insertRoleSchema = createInsertSchema(roles);
export type InsertRole = z.infer<typeof insertRoleSchema>;
export type Role = typeof roles.$inferSelect;

export const insertUserRoleSchema = createInsertSchema(userRoles);
export type InsertUserRole = z.infer<typeof insertUserRoleSchema>;
export type UserRole = typeof userRoles.$inferSelect;

export const insertOpsAuditLogSchema = createInsertSchema(opsAuditLogs);
export type InsertOpsAuditLog = z.infer<typeof insertOpsAuditLogSchema>;
export type OpsAuditLog = typeof opsAuditLogs.$inferSelect;

export const insertActingSessionSchema = createInsertSchema(actingSessions);
export type InsertActingSession = z.infer<typeof insertActingSessionSchema>;
export type ActingSession = typeof actingSessions.$inferSelect;

export const insertOpsReferralSchema = createInsertSchema(opsReferrals);
export type InsertOpsReferral = z.infer<typeof insertOpsReferralSchema>;
export type OpsReferral = typeof opsReferrals.$inferSelect;

export const insertOpsDisputeSchema = createInsertSchema(opsDisputes);
export type InsertOpsDispute = z.infer<typeof insertOpsDisputeSchema>;
export type OpsDispute = typeof opsDisputes.$inferSelect;

export const insertPriceRecordSchema = createInsertSchema(priceRecords);
export type InsertPriceRecord = z.infer<typeof insertPriceRecordSchema>;
export type PriceRecord = typeof priceRecords.$inferSelect;

export const insertKycRecordSchema = createInsertSchema(kycRecords);

// =============================================
// SELLER REGISTRY & KYC ADMIN MANAGEMENT TABLES
// =============================================

// Admin KYC Review Management - Enhanced tracking for admin console
export const sellerKYCReviews = pgTable("seller_kyc_reviews", {
  id: serial("id").primaryKey(),
  kycRecordId: integer("kyc_record_id").references(() => kycRecords.id, { onDelete: 'cascade' }).notNull(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Review Process
  reviewStatus: kycStatusEnum("review_status").default('pending'),
  assignedReviewerId: integer("assigned_reviewer_id").references(() => users.id),
  assignedAt: timestamp("assigned_at"),
  reviewStartedAt: timestamp("review_started_at"),
  reviewCompletedAt: timestamp("review_completed_at"),
  
  // Ghana Card Specific Fields
  ghanaCardNumber: varchar("ghana_card_number", { length: 50 }),
  ghanaCardName: varchar("ghana_card_name", { length: 200 }),
  ghanaCardDateOfBirth: varchar("ghana_card_date_of_birth", { length: 10 }),
  ghanaCardPhotoUrl: text("ghana_card_photo_url"),
  ghanaCardBackPhotoUrl: text("ghana_card_back_photo_url"),
  
  // Verification Results
  documentsValid: boolean("documents_valid"),
  identityConfirmed: boolean("identity_confirmed"),
  addressVerified: boolean("address_verified"),
  phoneNumberVerified: boolean("phone_number_verified"),
  
  // Admin Notes & Decision
  adminNotes: text("admin_notes"),
  internalFlags: jsonb("internal_flags").default(sql`'{}'::jsonb`), // {"suspicious": false, "needs_escalation": false}
  approvalDecision: varchar("approval_decision", { length: 20 }), // 'approved', 'rejected', 'needs_more_info'
  rejectionReason: text("rejection_reason"),
  
  // Review Metrics
  reviewDurationMinutes: integer("review_duration_minutes"),
  riskScore: integer("risk_score"), // 0-100, higher = riskier
  confidenceScore: integer("confidence_score"), // 0-100, higher = more confident
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_seller_kyc_reviews_kyc_record").on(table.kycRecordId),
  index("idx_seller_kyc_reviews_seller").on(table.sellerId),
  index("idx_seller_kyc_reviews_status").on(table.reviewStatus),
  index("idx_seller_kyc_reviews_reviewer").on(table.assignedReviewerId),
]);

// Enhanced Registry Upgrade Admin Management
export const sellerRegistryUpgradeReviews = pgTable("seller_registry_upgrade_reviews", {
  id: serial("id").primaryKey(),
  upgradeId: integer("upgrade_id").references(() => registryUpgrades.id, { onDelete: 'cascade' }).notNull(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Admin Review Process
  adminReviewStatus: upgradeStatusEnum("admin_review_status").default('pending'),
  assignedAdminId: integer("assigned_admin_id").references(() => users.id),
  adminAssignedAt: timestamp("admin_assigned_at"),
  adminReviewStartedAt: timestamp("admin_review_started_at"),
  adminReviewCompletedAt: timestamp("admin_review_completed_at"),
  
  // Upgrade Requirements Checklist
  businessVerificationComplete: boolean("business_verification_complete").default(false),
  locationVerificationComplete: boolean("location_verification_complete").default(false),
  ambassadorEndorsementRequired: boolean("ambassador_endorsement_required").default(false),
  ambassadorEndorsementReceived: boolean("ambassador_endorsement_received").default(false),
  kycLevelSufficient: boolean("kyc_level_sufficient").default(false),
  
  // Location & Ambassador Details
  verifiedMarketLocation: varchar("verified_market_location", { length: 150 }),
  gpsCoordinatesConfirmed: boolean("gps_coordinates_confirmed").default(false),
  endorsingAmbassadorId: integer("endorsing_ambassador_id").references(() => users.id),
  ambassadorEndorsementDate: timestamp("ambassador_endorsement_date"),
  ambassadorNotes: text("ambassador_notes"),
  
  // Admin Decision & Notes
  adminDecision: varchar("admin_decision", { length: 20 }), // 'approved', 'rejected', 'needs_ambassador_visit'
  adminNotes: text("admin_notes"),
  adminRejectionReason: text("admin_rejection_reason"),
  
  // Tier-Specific Requirements
  premiumQRCodeEnabled: boolean("premium_qr_code_enabled").default(false),
  premiumCoordinationEnabled: boolean("premium_coordination_enabled").default(false),
  sellerCodeAssigned: varchar("seller_code_assigned", { length: 20 }),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_registry_upgrade_reviews_upgrade").on(table.upgradeId),
  index("idx_registry_upgrade_reviews_seller").on(table.sellerId),
  index("idx_registry_upgrade_reviews_admin").on(table.assignedAdminId),
  index("idx_registry_upgrade_reviews_ambassador").on(table.endorsingAmbassadorId),
]);

// Ghana Card Document Management
export const ghanaCardDocuments = pgTable("ghana_card_documents", {
  id: serial("id").primaryKey(),
  kycReviewId: integer("kyc_review_id").references(() => sellerKYCReviews.id, { onDelete: 'cascade' }).notNull(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Document Details
  documentType: varchar("document_type", { length: 50 }).notNull(), // 'ghana_card_front', 'ghana_card_back', 'selfie_with_card'
  originalFileName: varchar("original_file_name", { length: 255 }),
  fileUrl: text("file_url").notNull(),
  fileSize: integer("file_size"), // bytes
  mimeType: varchar("mime_type", { length: 100 }),
  
  // Upload & Processing
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  processedAt: timestamp("processed_at"),
  processingStatus: varchar("processing_status", { length: 20 }).default('pending'), // 'pending', 'processed', 'failed'
  
  // OCR & Extraction Results
  extractedText: text("extracted_text"),
  ocrConfidenceScore: decimal("ocr_confidence_score", { precision: 5, scale: 2 }),
  extractedCardNumber: varchar("extracted_card_number", { length: 50 }),
  extractedName: varchar("extracted_name", { length: 200 }),
  extractedDateOfBirth: varchar("extracted_date_of_birth", { length: 10 }),
  
  // Admin Review
  adminVerified: boolean("admin_verified"),
  adminVerifiedAt: timestamp("admin_verified_at"),
  adminVerifiedBy: integer("admin_verified_by").references(() => users.id),
  adminNotes: text("admin_notes"),
  
  // Quality & Flags
  imageQualityScore: integer("image_quality_score"), // 0-100
  documentFlags: jsonb("document_flags").default(sql`'[]'::jsonb`), // ["blurry", "poor_lighting", "damaged"]
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_ghana_card_docs_kyc_review").on(table.kycReviewId),
  index("idx_ghana_card_docs_seller").on(table.sellerId),
  index("idx_ghana_card_docs_type").on(table.documentType),
]);

// Ambassador Assignment & Coordination
export const ambassadorAssignments = pgTable("ambassador_assignments", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  ambassadorId: integer("ambassador_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Assignment Details
  assignmentType: varchar("assignment_type", { length: 50 }).notNull(), // 'registry_verification', 'ongoing_support', 'tier_upgrade', 'problem_resolution'
  assignmentStatus: varchar("assignment_status", { length: 20 }).default('active'), // 'active', 'completed', 'reassigned', 'escalated'
  priority: varchar("priority", { length: 10 }).default('normal'), // 'low', 'normal', 'high', 'urgent'
  
  // Assignment Context
  registryUpgradeId: integer("registry_upgrade_id").references(() => registryUpgrades.id),
  kycReviewId: integer("kyc_review_id").references(() => sellerKYCReviews.id),
  assignmentReason: text("assignment_reason"),
  specialInstructions: text("special_instructions"),
  
  // Tracking
  assignedAt: timestamp("assigned_at").defaultNow(),
  assignedBy: integer("assigned_by").references(() => users.id), // Admin who made the assignment
  expectedCompletionDate: timestamp("expected_completion_date"),
  actualCompletionDate: timestamp("actual_completion_date"),
  
  // Results & Feedback
  assignmentOutcome: varchar("assignment_outcome", { length: 50 }), // 'successful', 'failed', 'partial', 'escalated'
  ambassadorNotes: text("ambassador_notes"),
  sellerFeedback: text("seller_feedback"),
  adminFeedback: text("admin_feedback"),
  
  // Performance Metrics
  contactAttempts: integer("contact_attempts").default(0),
  successfulContacts: integer("successful_contacts").default(0),
  responseTimeHours: integer("response_time_hours"),
  completionTimeHours: integer("completion_time_hours"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_ambassador_assignments_seller").on(table.sellerId),
  index("idx_ambassador_assignments_ambassador").on(table.ambassadorId),
  index("idx_ambassador_assignments_type").on(table.assignmentType),
  index("idx_ambassador_assignments_status").on(table.assignmentStatus),
]);

// Seller Registry Admin Activity Log
export const sellerRegistryAdminLogs = pgTable("seller_registry_admin_logs", {
  id: serial("id").primaryKey(),
  adminUserId: integer("admin_user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  targetSellerId: integer("target_seller_id").references(() => users.id, { onDelete: 'cascade' }),
  
  // Action Details
  actionType: varchar("action_type", { length: 50 }).notNull(), // 'kyc_review', 'upgrade_approval', 'tier_change', 'ambassador_assignment'
  actionSubtype: varchar("action_subtype", { length: 50 }), // 'approved', 'rejected', 'reassigned'
  description: text("description").notNull(),
  
  // Context References
  kycReviewId: integer("kyc_review_id").references(() => sellerKYCReviews.id),
  upgradeReviewId: integer("upgrade_review_id").references(() => sellerRegistryUpgradeReviews.id),
  ambassadorAssignmentId: integer("ambassador_assignment_id").references(() => ambassadorAssignments.id),
  
  // Action Data
  beforeState: jsonb("before_state"),
  afterState: jsonb("after_state"),
  changedFields: jsonb("changed_fields").default(sql`'[]'::jsonb`),
  
  // Admin Context
  adminRole: varchar("admin_role", { length: 50 }),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_registry_admin_logs_admin").on(table.adminUserId),
  index("idx_registry_admin_logs_seller").on(table.targetSellerId),
  index("idx_registry_admin_logs_action").on(table.actionType),
  index("idx_registry_admin_logs_created").on(table.createdAt),
]);

// =============================================
// DATA INGESTION & QUALITY GOVERNANCE ADMIN TABLES
// Administrative control over sophisticated data ingestion infrastructure
// =============================================

// Data Ingestion System Configuration
export const dataIngestionAdminSettings = pgTable("data_ingestion_admin_settings", {
  id: serial("id").primaryKey(),
  
  // Configuration Key-Value System
  configKey: ingestionConfigKeyEnum("config_key").notNull(),
  configValue: text("config_value").notNull(),
  configValueType: varchar("config_value_type", { length: 20 }).default('string'), // 'string', 'number', 'boolean', 'json'
  
  // Configuration Metadata
  description: text("description").notNull(),
  category: varchar("category", { length: 50 }).notNull(), // 'quality', 'performance', 'alerts', 'retention'
  isActive: boolean("is_active").default(true),
  requiresRestart: boolean("requires_restart").default(false),
  
  // Validation & Constraints
  validationRules: jsonb("validation_rules").default(sql`'{}'::jsonb`), // {"min": 0, "max": 100, "type": "number"}
  defaultValue: text("default_value"),
  allowedValues: jsonb("allowed_values").default(sql`'[]'::jsonb`), // For enum-like configs
  
  // Admin Management
  modifiedBy: integer("modified_by").references(() => users.id).notNull(),
  approvedBy: integer("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  
  // Change History
  previousValue: text("previous_value"),
  changeReason: text("change_reason"),
  effectiveFrom: timestamp("effective_from").defaultNow(),
  effectiveUntil: timestamp("effective_until"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  uniqueIndex("idx_ingestion_settings_config_key").on(table.configKey),
  index("idx_ingestion_settings_category").on(table.category),
  index("idx_ingestion_settings_active").on(table.isActive),
  index("idx_ingestion_settings_modified_by").on(table.modifiedBy),
]);

// Quality Control Review Workflows
export const qualityControlReviews = pgTable("quality_control_reviews", {
  id: serial("id").primaryKey(),
  
  // Reference to Submission
  submissionId: varchar("submission_id", { length: 100 }).notNull(), // From UnifiedIngestionApi
  idempotencyKey: varchar("idempotency_key", { length: 100 }).notNull(),
  
  // Submission Details
  productSlug: varchar("product_slug", { length: 100 }).notNull(),
  productName: varchar("product_name", { length: 200 }).notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  marketName: varchar("market_name", { length: 200 }).notNull(),
  collectorId: varchar("collector_id", { length: 100 }).notNull(),
  source: varchar("source", { length: 50 }).notNull(), // sms, whatsapp, voice, etc.
  
  // Quality Assessment
  initialQualityScore: integer("initial_quality_score"), // 0-100
  anomalyFlags: jsonb("anomaly_flags").default(sql`'[]'::jsonb`), // ["price_spike", "geo_suspicious"]
  riskLevel: varchar("risk_level", { length: 20 }), // low, medium, high, critical
  requiresManualReview: boolean("requires_manual_review").default(false),
  
  // Review Process
  reviewStatus: qualityReviewStatusEnum("review_status").default('pending'),
  assignedReviewerId: integer("assigned_reviewer_id").references(() => users.id),
  assignedAt: timestamp("assigned_at"),
  reviewStartedAt: timestamp("review_started_at"),
  reviewCompletedAt: timestamp("review_completed_at"),
  
  // Review Decision
  reviewDecision: qualityReviewDecisionEnum("review_decision"),
  finalQualityScore: integer("final_quality_score"), // Admin-adjusted score
  reviewerNotes: text("reviewer_notes"),
  evidenceAttachments: jsonb("evidence_attachments").default(sql`'[]'::jsonb`), // URLs to supporting docs
  
  // Admin Actions
  adminOverride: boolean("admin_override").default(false),
  overrideReason: text("override_reason"),
  escalatedBy: integer("escalated_by").references(() => users.id),
  escalatedAt: timestamp("escalated_at"),
  
  // Review Metrics
  reviewDurationMinutes: integer("review_duration_minutes"),
  reviewComplexity: varchar("review_complexity", { length: 20 }), // simple, moderate, complex
  followUpRequired: boolean("follow_up_required").default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  uniqueIndex("idx_quality_reviews_submission").on(table.submissionId),
  index("idx_quality_reviews_status").on(table.reviewStatus),
  index("idx_quality_reviews_reviewer").on(table.assignedReviewerId),
  index("idx_quality_reviews_risk_level").on(table.riskLevel),
  index("idx_quality_reviews_product").on(table.productSlug),
  index("idx_quality_reviews_created").on(table.createdAt),
]);

// Enterprise API Key Administration
export const apiKeyAdministration = pgTable("api_key_administration", {
  id: serial("id").primaryKey(),
  
  // API Key Reference
  apiKeyId: integer("api_key_id").references(() => apiKeys.id, { onDelete: 'cascade' }).notNull(),
  keyPrefix: varchar("key_prefix", { length: 20 }).notNull(), // First 12 chars of key
  
  // Enterprise Management
  organizationName: varchar("organization_name", { length: 200 }),
  contactEmail: varchar("contact_email", { length: 200 }),
  billingContactEmail: varchar("billing_contact_email", { length: 200 }),
  technicalContactEmail: varchar("technical_contact_email", { length: 200 }),
  
  // Advanced Permissions & Scoping
  permissions: jsonb("permissions").default(sql`'[]'::jsonb`), // ["price_data", "analytics", "bulk_export"]
  dataScopes: jsonb("data_scopes").default(sql`'{}'::jsonb`), // {"regions": ["greater_accra"], "products": ["tomato", "onion"]}
  geographicRestrictions: jsonb("geographic_restrictions").default(sql`'{}'::jsonb`), // IP allowlists, country restrictions
  
  // Usage Analytics & Monitoring
  usageLimits: jsonb("usage_limits").default(sql`'{}'::jsonb`), // {"daily": 100000, "monthly": 2000000}
  currentUsage: jsonb("current_usage").default(sql`'{}'::jsonb`), // Real-time usage counters
  usageAlerts: jsonb("usage_alerts").default(sql`'{}'::jsonb`), // Alert thresholds and contacts
  
  // Billing & Subscription
  subscriptionTier: varchar("subscription_tier", { length: 50 }).default('free'),
  billingPlan: varchar("billing_plan", { length: 50 }), // 'pay_per_use', 'monthly', 'annual'
  monthlySpend: decimal("monthly_spend", { precision: 10, scale: 2 }).default('0.00'),
  billingStatus: varchar("billing_status", { length: 30 }).default('active'), // active, suspended, overdue
  
  // Security & Compliance
  ipWhitelist: jsonb("ip_whitelist").default(sql`'[]'::jsonb`), // Allowed IP addresses
  webhookEndpoints: jsonb("webhook_endpoints").default(sql`'[]'::jsonb`), // For real-time notifications
  encryptionRequired: boolean("encryption_required").default(false),
  dataRetentionDays: integer("data_retention_days").default(90),
  
  // Admin Management
  accountManagerId: integer("account_manager_id").references(() => users.id),
  isEnterpriseClient: boolean("is_enterprise_client").default(false),
  customSlaTerms: text("custom_sla_terms"),
  supportPriority: varchar("support_priority", { length: 20 }).default('standard'), // standard, priority, enterprise
  
  // Status & Lifecycle
  provisioningStatus: varchar("provisioning_status", { length: 30 }).default('active'),
  activationDate: timestamp("activation_date").defaultNow(),
  suspensionDate: timestamp("suspension_date"),
  suspensionReason: text("suspension_reason"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  uniqueIndex("idx_api_key_admin_key_id").on(table.apiKeyId),
  index("idx_api_key_admin_organization").on(table.organizationName),
  index("idx_api_key_admin_tier").on(table.subscriptionTier),
  index("idx_api_key_admin_billing_status").on(table.billingStatus),
  index("idx_api_key_admin_manager").on(table.accountManagerId),
]);

// Source Validation Rules Management
export const sourceValidationRules = pgTable("source_validation_rules", {
  id: serial("id").primaryKey(),
  
  // Rule Definition
  ruleName: varchar("rule_name", { length: 100 }).notNull(),
  ruleType: sourceValidationRuleTypeEnum("rule_type").notNull(),
  description: text("description").notNull(),
  
  // Rule Conditions
  conditions: jsonb("conditions").notNull(), // Complex rule conditions as JSON
  // Examples:
  // geo_bounds: {"markets": ["makola_market"], "radius_meters": 500}
  // price_range: {"product": "tomato", "min_price": 1.0, "max_price": 15.0}
  // collector_reputation: {"min_accuracy_score": 80, "min_submissions": 10}
  
  // Rule Actions
  action: validationRuleActionEnum("action").notNull(),
  actionParams: jsonb("action_params").default(sql`'{}'::jsonb`), // Action-specific parameters
  
  // Targeting & Scope
  appliesToSources: jsonb("applies_to_sources").default(sql`'["all"]'::jsonb`), // ["sms", "whatsapp"] or ["all"]
  appliesToProducts: jsonb("applies_to_products").default(sql`'["all"]'::jsonb`), // Product slugs or ["all"]
  appliesToMarkets: jsonb("applies_to_markets").default(sql`'["all"]'::jsonb`), // Market names or ["all"]
  appliesToCollectors: jsonb("applies_to_collectors").default(sql`'["all"]'::jsonb`), // Collector IDs or ["all"]
  
  // Rule Metadata
  priority: integer("priority").default(100), // Lower number = higher priority
  isActive: boolean("is_active").default(true),
  effectiveFrom: timestamp("effective_from").defaultNow(),
  effectiveUntil: timestamp("effective_until"),
  
  // Performance & Monitoring
  executionTimeoutMs: integer("execution_timeout_ms").default(5000),
  maxRetries: integer("max_retries").default(3),
  lastExecutedAt: timestamp("last_executed_at"),
  executionCount: integer("execution_count").default(0),
  successCount: integer("success_count").default(0),
  errorCount: integer("error_count").default(0),
  
  // Admin Management
  createdBy: integer("created_by").references(() => users.id).notNull(),
  approvedBy: integer("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  uniqueIndex("idx_validation_rules_name").on(table.ruleName),
  index("idx_validation_rules_type").on(table.ruleType),
  index("idx_validation_rules_active").on(table.isActive),
  index("idx_validation_rules_priority").on(table.priority),
  index("idx_validation_rules_created_by").on(table.createdBy),
]);

// Ingestion Admin Activity Audit Log
export const ingestionAuditLogs = pgTable("ingestion_audit_logs", {
  id: serial("id").primaryKey(),
  
  // Admin Actor
  adminUserId: integer("admin_user_id").references(() => users.id, { onDelete: 'set null' }),
  adminEmail: varchar("admin_email", { length: 200 }),
  adminRole: varchar("admin_role", { length: 50 }),
  
  // Action Details
  action: ingestionAuditActionEnum("action").notNull(),
  actionCategory: varchar("action_category", { length: 50 }).notNull(), // 'configuration', 'quality_control', 'api_management', 'validation'
  description: text("description").notNull(),
  
  // Target Resources
  targetResourceType: varchar("target_resource_type", { length: 50 }), // 'submission', 'api_key', 'config', 'rule'
  targetResourceId: varchar("target_resource_id", { length: 100 }), // ID of affected resource
  targetResourceName: varchar("target_resource_name", { length: 200 }), // Human-readable name
  
  // Change Details
  beforeState: jsonb("before_state"), // Resource state before change
  afterState: jsonb("after_state"), // Resource state after change
  changedFields: jsonb("changed_fields").default(sql`'[]'::jsonb`), // List of modified fields
  
  // Context & Metadata
  sessionId: varchar("session_id", { length: 100 }),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  requestId: varchar("request_id", { length: 100 }), // For tracing
  
  // Impact Assessment
  affectedSubmissions: integer("affected_submissions").default(0),
  affectedApiKeys: integer("affected_api_keys").default(0),
  affectedRules: integer("affected_rules").default(0),
  estimatedImpact: varchar("estimated_impact", { length: 30 }), // 'low', 'medium', 'high', 'critical'
  
  // Compliance & Security
  complianceNote: text("compliance_note"), // For regulatory compliance
  securityRiskLevel: varchar("security_risk_level", { length: 20 }), // 'low', 'medium', 'high'
  approvalRequired: boolean("approval_required").default(false),
  approvedBy: integer("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_ingestion_audit_admin").on(table.adminUserId),
  index("idx_ingestion_audit_action").on(table.action),
  index("idx_ingestion_audit_category").on(table.actionCategory),
  index("idx_ingestion_audit_resource_type").on(table.targetResourceType),
  index("idx_ingestion_audit_created").on(table.createdAt),
  index("idx_ingestion_audit_impact").on(table.estimatedImpact),
]);

// =============================================
// COVERAGE VALIDATION ADMIN GOVERNANCE TABLES
// Administrative control over comprehensive coverage validation infrastructure
// =============================================

// Coverage Validation System Configuration
export const coverageValidationAdminSettings = pgTable("coverage_validation_admin_settings", {
  id: serial("id").primaryKey(),
  
  // Configuration Key-Value System
  configKey: coverageValidationConfigKeyEnum("config_key").notNull(),
  configValue: text("config_value").notNull(),
  configValueType: varchar("config_value_type", { length: 20 }).default('string'), // 'string', 'number', 'boolean', 'json'
  
  // Configuration Metadata
  description: text("description").notNull(),
  category: varchar("category", { length: 50 }).notNull(), // 'coverage', 'validation', 'ci_cd', 'qa_workflow', 'automation'
  isActive: boolean("is_active").default(true),
  requiresRestart: boolean("requires_restart").default(false),
  
  // Validation & Constraints
  validationRules: jsonb("validation_rules").default(sql`'{}'::jsonb`), // {"min": 0, "max": 100, "type": "number"}
  defaultValue: text("default_value"),
  allowedValues: jsonb("allowed_values").default(sql`'[]'::jsonb`), // For enum-like configs
  
  // Environment & Scope
  environmentScope: varchar("environment_scope", { length: 50 }).default('all'), // 'development', 'testing', 'staging', 'production', 'all'
  featureScope: jsonb("feature_scope").default(sql`'["all"]'::jsonb`), // Feature areas affected
  
  // Admin Management
  modifiedBy: integer("modified_by").references(() => users.id).notNull(),
  approvedBy: integer("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  
  // Change History
  previousValue: text("previous_value"),
  changeReason: text("change_reason"),
  effectiveFrom: timestamp("effective_from").defaultNow(),
  effectiveUntil: timestamp("effective_until"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  uniqueIndex("idx_coverage_settings_config_key").on(table.configKey),
  index("idx_coverage_settings_category").on(table.category),
  index("idx_coverage_settings_active").on(table.isActive),
  index("idx_coverage_settings_environment").on(table.environmentScope),
  index("idx_coverage_settings_modified_by").on(table.modifiedBy),
]);

// System Coverage Analysis Management
export const systemCoverageAnalysis: any = pgTable("system_coverage_analysis", {
  id: serial("id").primaryKey(),
  
  // Analysis Identification
  analysisId: varchar("analysis_id", { length: 100 }).notNull(), // Unique analysis run ID
  analysisType: varchar("analysis_type", { length: 50 }).notNull(), // 'manual', 'scheduled', 'ci_triggered', 'emergency'
  analysisScope: varchar("analysis_scope", { length: 50 }).notNull(), // 'full_system', 'capability_specific', 'domain_specific', 'incremental'
  
  // Coverage Metrics
  totalCapabilities: integer("total_capabilities").notNull(),
  activeCapabilities: integer("active_capabilities").notNull(),
  testCoverage: decimal("test_coverage", { precision: 5, scale: 2 }), // Percentage
  branchCoverage: decimal("branch_coverage", { precision: 5, scale: 2 }), // Percentage
  functionCoverage: decimal("function_coverage", { precision: 5, scale: 2 }), // Percentage
  overallCoverageScore: decimal("overall_coverage_score", { precision: 5, scale: 2 }).notNull(),
  
  // Analysis Status
  analysisStatus: coverageAnalysisStatusEnum("analysis_status").default('pending'),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  analysisTimeSeconds: integer("analysis_time_seconds"),
  
  // Coverage Assessment
  coverageIssues: jsonb("coverage_issues").default(sql`'[]'::jsonb`), // Issues identified
  missingCapabilities: jsonb("missing_capabilities").default(sql`'[]'::jsonb`), // Gaps in coverage
  riskLevel: varchar("risk_level", { length: 20 }), // low, medium, high, critical
  qualityGateStatus: varchar("quality_gate_status", { length: 20 }), // passed, failed, warning
  
  // Domain-specific Coverage
  domainCoverageBreakdown: jsonb("domain_coverage_breakdown").default(sql`'{}'::jsonb`), // Coverage by domain
  channelCoverageBreakdown: jsonb("channel_coverage_breakdown").default(sql`'{}'::jsonb`), // Coverage by channel
  regionCoverageBreakdown: jsonb("region_coverage_breakdown").default(sql`'{}'::jsonb`), // Coverage by region
  
  // Trends & Comparison
  previousAnalysisId: varchar("previous_analysis_id", { length: 100 }).references((): any => systemCoverageAnalysis.analysisId),
  coverageTrend: varchar("coverage_trend", { length: 20 }), // 'improving', 'stable', 'declining', 'critical'
  trendPercentageChange: decimal("trend_percentage_change", { precision: 5, scale: 2 }),
  
  // Admin Context
  triggeredBy: integer("triggered_by").references(() => users.id),
  triggeredBySystem: varchar("triggered_by_system", { length: 100 }), // 'ci_pipeline', 'scheduled_job', 'admin_manual'
  environmentContext: varchar("environment_context", { length: 50 }),
  
  // Report Generation
  reportGenerated: boolean("report_generated").default(false),
  reportUrl: varchar("report_url", { length: 500 }),
  reportFormat: varchar("report_format", { length: 20 }), // 'html', 'json', 'pdf', 'csv'
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  uniqueIndex("idx_coverage_analysis_id").on(table.analysisId),
  index("idx_coverage_analysis_type").on(table.analysisType),
  index("idx_coverage_analysis_status").on(table.analysisStatus),
  index("idx_coverage_analysis_score").on(table.overallCoverageScore),
  index("idx_coverage_analysis_triggered_by").on(table.triggeredBy),
  index("idx_coverage_analysis_started").on(table.startedAt),
]);

// Automated Validation Configuration Management
export const automatedValidationConfiguration = pgTable("automated_validation_configuration", {
  id: serial("id").primaryKey(),
  
  // Validation Rule Definition
  ruleName: varchar("rule_name", { length: 100 }).notNull(),
  ruleType: varchar("rule_type", { length: 50 }).notNull(), // 'coverage_threshold', 'quality_gate', 'capability_requirement', 'integration_test'
  description: text("description").notNull(),
  
  // Rule Configuration
  ruleConditions: jsonb("rule_conditions").notNull(), // Complex validation conditions
  // Examples:
  // coverage_threshold: {"min_coverage": 80, "domains": ["messaging"], "enforcement_level": "strict"}
  // quality_gate: {"max_critical_issues": 0, "max_major_issues": 5, "coverage_threshold": 85}
  // capability_requirement: {"required_capabilities": ["sms_messaging"], "health_check_required": true}
  
  // Rule Actions & Enforcement
  ruleAction: varchar("rule_action", { length: 50 }).notNull(), // 'block', 'warn', 'log', 'escalate', 'auto_fix'
  enforcementLevel: varchar("enforcement_level", { length: 20 }).default('strict'), // 'strict', 'warn', 'advisory'
  actionParams: jsonb("action_params").default(sql`'{}'::jsonb`), // Action-specific parameters
  
  // Targeting & Scope
  appliesToEnvironments: jsonb("applies_to_environments").default(sql`'["all"]'::jsonb`), // ["development", "staging"] or ["all"]
  appliesToCapabilities: jsonb("applies_to_capabilities").default(sql`'["all"]'::jsonb`), // Capability IDs or ["all"]
  appliesToDomains: jsonb("applies_to_domains").default(sql`'["all"]'::jsonb`), // Domain names or ["all"]
  appliesToChannels: jsonb("applies_to_channels").default(sql`'["all"]'::jsonb`), // Channel names or ["all"]
  
  // Rule Status & Lifecycle
  ruleStatus: validationRuleStatusEnum("rule_status").default('active'),
  priority: integer("priority").default(100), // Lower number = higher priority
  effectiveFrom: timestamp("effective_from").defaultNow(),
  effectiveUntil: timestamp("effective_until"),
  
  // Performance & Monitoring
  executionTimeoutMs: integer("execution_timeout_ms").default(30000),
  maxRetries: integer("max_retries").default(2),
  lastExecutedAt: timestamp("last_executed_at"),
  executionCount: integer("execution_count").default(0),
  successCount: integer("success_count").default(0),
  failureCount: integer("failure_count").default(0),
  
  // Exception Handling
  allowExceptions: boolean("allow_exceptions").default(false),
  exceptionApprovalRequired: boolean("exception_approval_required").default(true),
  exceptionExpiryDays: integer("exception_expiry_days").default(30),
  
  // Admin Management
  createdBy: integer("created_by").references(() => users.id).notNull(),
  approvedBy: integer("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  lastModifiedBy: integer("last_modified_by").references(() => users.id),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  uniqueIndex("idx_validation_config_name").on(table.ruleName),
  index("idx_validation_config_type").on(table.ruleType),
  index("idx_validation_config_status").on(table.ruleStatus),
  index("idx_validation_config_priority").on(table.priority),
  index("idx_validation_config_created_by").on(table.createdBy),
]);

// CI/CD Check Administration
export const ciCheckAdministration = pgTable("ci_check_administration", {
  id: serial("id").primaryKey(),
  
  // CI Check Configuration
  checkName: varchar("check_name", { length: 100 }).notNull(),
  checkType: varchar("check_type", { length: 50 }).notNull(), // 'coverage_gate', 'security_scan', 'integration_test', 'performance_test', 'quality_gate'
  description: text("description").notNull(),
  
  // Pipeline Integration
  pipelineStages: jsonb("pipeline_stages").default(sql`'[]'::jsonb`), // Stages where check runs
  triggerConditions: jsonb("trigger_conditions").default(sql`'{}'::jsonb`), // When check should execute
  executionOrder: integer("execution_order").default(100), // Order within pipeline stage
  
  // Check Configuration
  checkParameters: jsonb("check_parameters").notNull(), // Check-specific configuration
  // Examples:
  // coverage_gate: {"min_coverage": 80, "fail_on_decrease": true, "coverage_types": ["line", "branch"]}
  // security_scan: {"scan_level": "strict", "allowed_vulnerabilities": {"high": 0, "medium": 2}}
  // integration_test: {"test_suites": ["api", "integration"], "parallel_execution": true}
  
  // Status & Control
  checkStatus: ciCheckStatusEnum("check_status").default('enabled'),
  isRequired: boolean("is_required").default(true),
  allowBypass: boolean("allow_bypass").default(false),
  bypassApprovalRequired: boolean("bypass_approval_required").default(true),
  
  // Execution Configuration
  timeoutMinutes: integer("timeout_minutes").default(30),
  retryAttempts: integer("retry_attempts").default(2),
  parallelExecution: boolean("parallel_execution").default(false),
  resourceRequirements: jsonb("resource_requirements").default(sql`'{}'::jsonb`), // CPU, memory, etc.
  
  // Environment & Scope
  environmentRestrictions: jsonb("environment_restrictions").default(sql`'[]'::jsonb`), // Which environments this applies to
  branchPatterns: jsonb("branch_patterns").default(sql`'["main", "master", "develop"]'::jsonb`), // Git branch patterns
  fileChangePatterns: jsonb("file_change_patterns").default(sql`'[]'::jsonb`), // Only run if certain files changed
  
  // Monitoring & Alerting
  failureNotificationChannels: jsonb("failure_notification_channels").default(sql`'[]'::jsonb`), // ['email', 'slack', 'teams']
  successMetrics: jsonb("success_metrics").default(sql`'{}'::jsonb`), // What constitutes success
  performanceThresholds: jsonb("performance_thresholds").default(sql`'{}'::jsonb`), // Performance expectations
  
  // History & Tracking
  lastExecutedAt: timestamp("last_executed_at"),
  executionCount: integer("execution_count").default(0),
  successRate: decimal("success_rate", { precision: 5, scale: 2 }),
  averageExecutionTimeMinutes: decimal("average_execution_time_minutes", { precision: 8, scale: 2 }),
  
  // Admin Management
  createdBy: integer("created_by").references(() => users.id).notNull(),
  approvedBy: integer("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  lastModifiedBy: integer("last_modified_by").references(() => users.id),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  uniqueIndex("idx_ci_check_name").on(table.checkName),
  index("idx_ci_check_type").on(table.checkType),
  index("idx_ci_check_status").on(table.checkStatus),
  index("idx_ci_check_required").on(table.isRequired),
  index("idx_ci_check_created_by").on(table.createdBy),
]);

// Quality Assurance Governance Workflows
export const qualityAssuranceGovernance = pgTable("quality_assurance_governance", {
  id: serial("id").primaryKey(),
  
  // QA Workflow Definition
  workflowName: varchar("workflow_name", { length: 100 }).notNull(),
  workflowType: varchar("workflow_type", { length: 50 }).notNull(), // 'code_review', 'test_approval', 'release_gate', 'security_review', 'compliance_check'
  description: text("description").notNull(),
  
  // Workflow Configuration
  workflowSteps: jsonb("workflow_steps").notNull(), // Ordered list of workflow steps
  // Example:
  // [{"step": "automated_tests", "required": true}, {"step": "peer_review", "required": true, "min_reviewers": 2}]
  
  approvalRequirements: jsonb("approval_requirements").notNull(), // Who can approve at each step
  // Example:
  // {"peer_review": {"roles": ["senior_developer", "tech_lead"], "min_approvals": 2}}
  
  // Quality Standards
  qualityStandards: jsonb("quality_standards").notNull(), // Quality criteria and thresholds
  // Example:
  // {"code_coverage": {"min": 80}, "complexity": {"max": 10}, "security_issues": {"max": 0}}
  
  qualityCriteria: jsonb("quality_criteria").default(sql`'[]'::jsonb`), // Specific quality checks
  escalationRules: jsonb("escalation_rules").default(sql`'{}'::jsonb`), // When and how to escalate
  
  // Workflow Status & Control
  workflowStatus: qaWorkflowStatusEnum("workflow_status").default('active'),
  isEnforced: boolean("is_enforced").default(true),
  allowEmergencyBypass: boolean("allow_emergency_bypass").default(false),
  emergencyBypassApprovalRequired: boolean("emergency_bypass_approval_required").default(true),
  
  // Scope & Applicability
  appliesToComponents: jsonb("applies_to_components").default(sql`'["all"]'::jsonb`), // Component/capability IDs
  appliesToChangeTypes: jsonb("applies_to_change_types").default(sql`'["all"]'::jsonb`), // Types of changes
  appliesToEnvironments: jsonb("applies_to_environments").default(sql`'["production"]'::jsonb`), // Target environments
  minimumChangeSize: varchar("minimum_change_size", { length: 20 }), // 'trivial', 'minor', 'major', 'critical'
  
  // SLA & Performance
  slaHours: integer("sla_hours").default(24), // Expected completion time
  escalationTimeoutHours: integer("escalation_timeout_hours").default(48),
  autoApprovalEnabled: boolean("auto_approval_enabled").default(false),
  autoApprovalCriteria: jsonb("auto_approval_criteria").default(sql`'{}'::jsonb`),
  
  // Monitoring & Metrics
  completionRate: decimal("completion_rate", { precision: 5, scale: 2 }),
  averageCompletionTimeHours: decimal("average_completion_time_hours", { precision: 8, scale: 2 }),
  escalationRate: decimal("escalation_rate", { precision: 5, scale: 2 }),
  lastExecutedAt: timestamp("last_executed_at"),
  executionCount: integer("execution_count").default(0),
  
  // Admin Management
  createdBy: integer("created_by").references(() => users.id).notNull(),
  approvedBy: integer("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  lastModifiedBy: integer("last_modified_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  nextReviewDue: timestamp("next_review_due"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  uniqueIndex("idx_qa_governance_name").on(table.workflowName),
  index("idx_qa_governance_type").on(table.workflowType),
  index("idx_qa_governance_status").on(table.workflowStatus),
  index("idx_qa_governance_enforced").on(table.isEnforced),
  index("idx_qa_governance_created_by").on(table.createdBy),
]);

// Coverage Validation Admin Activity Audit Log
export const coverageValidationAuditLogs = pgTable("coverage_validation_audit_logs", {
  id: serial("id").primaryKey(),
  
  // Admin Actor
  adminUserId: integer("admin_user_id").references(() => users.id, { onDelete: 'set null' }),
  adminEmail: varchar("admin_email", { length: 200 }),
  adminRole: varchar("admin_role", { length: 50 }),
  
  // Action Details
  action: coverageValidationAuditActionEnum("action").notNull(),
  actionCategory: varchar("action_category", { length: 50 }).notNull(), // 'configuration', 'validation', 'ci_cd', 'qa_workflow', 'coverage_analysis'
  description: text("description").notNull(),
  
  // Target Resources
  targetResourceType: varchar("target_resource_type", { length: 50 }), // 'coverage_analysis', 'validation_rule', 'ci_check', 'qa_workflow'
  targetResourceId: varchar("target_resource_id", { length: 100 }), // ID of affected resource
  targetResourceName: varchar("target_resource_name", { length: 200 }), // Human-readable name
  
  // Change Details
  beforeState: jsonb("before_state"), // Resource state before change
  afterState: jsonb("after_state"), // Resource state after change
  changedFields: jsonb("changed_fields").default(sql`'[]'::jsonb`), // List of modified fields
  
  // Context & Metadata
  sessionId: varchar("session_id", { length: 100 }),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  requestId: varchar("request_id", { length: 100 }), // For tracing
  environmentContext: varchar("environment_context", { length: 50 }),
  
  // Impact Assessment
  affectedCapabilities: integer("affected_capabilities").default(0),
  affectedValidationRules: integer("affected_validation_rules").default(0),
  affectedCiChecks: integer("affected_ci_checks").default(0),
  affectedQaWorkflows: integer("affected_qa_workflows").default(0),
  estimatedImpact: varchar("estimated_impact", { length: 30 }), // 'low', 'medium', 'high', 'critical'
  
  // Coverage & Quality Context
  coverageImpact: jsonb("coverage_impact").default(sql`'{}'::jsonb`), // Coverage metrics before/after
  qualityImpact: jsonb("quality_impact").default(sql`'{}'::jsonb`), // Quality metrics impact
  riskAssessment: varchar("risk_assessment", { length: 20 }), // 'low', 'medium', 'high', 'critical'
  
  // Compliance & Security
  complianceNote: text("compliance_note"), // For regulatory compliance
  securityRiskLevel: varchar("security_risk_level", { length: 20 }), // 'low', 'medium', 'high'
  approvalRequired: boolean("approval_required").default(false),
  approvedBy: integer("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_coverage_audit_admin").on(table.adminUserId),
  index("idx_coverage_audit_action").on(table.action),
  index("idx_coverage_audit_category").on(table.actionCategory),
  index("idx_coverage_audit_resource_type").on(table.targetResourceType),
  index("idx_coverage_audit_created").on(table.createdAt),
  index("idx_coverage_audit_impact").on(table.estimatedImpact),
  index("idx_coverage_audit_risk").on(table.riskAssessment),
]);

// Schema exports for new admin tables
export const insertSellerKYCReviewSchema = createInsertSchema(sellerKYCReviews);
export const insertSellerRegistryUpgradeReviewSchema = createInsertSchema(sellerRegistryUpgradeReviews);
export const insertGhanaCardDocumentSchema = createInsertSchema(ghanaCardDocuments);
export const insertAmbassadorAssignmentSchema = createInsertSchema(ambassadorAssignments);
export const insertSellerRegistryAdminLogSchema = createInsertSchema(sellerRegistryAdminLogs);
export type InsertKycRecord = z.infer<typeof insertKycRecordSchema>;
export type KycRecord = typeof kycRecords.$inferSelect;

// Channel types for social commerce

export const insertChannelFollowSchema = createInsertSchema(channelFollows);
export type InsertChannelFollow = z.infer<typeof insertChannelFollowSchema>;
export type ChannelFollow = typeof channelFollows.$inferSelect;

// ========== TRAINING & SUPPORT SYSTEM ==========

// Enums for training system
export const tutorialTypeEnum = pgEnum('tutorial_type', ['onboarding', 'feature', 'mobile_money', 'ambassador', 'safety']);
export const tutorialStatusEnum = pgEnum('tutorial_status', ['not_started', 'in_progress', 'completed', 'skipped']);
export const supportPriorityEnum = pgEnum('support_priority', ['low', 'medium', 'high', 'urgent']);
export const supportStatusEnum = pgEnum('support_status', ['open', 'in_progress', 'waiting_user', 'resolved', 'closed']);
export const supportCategoryEnum = pgEnum('support_category', ['technical', 'payment', 'account', 'product_listing', 'mobile_money', 'dispute', 'general']);
export const helpContentTypeEnum = pgEnum('help_content_type', ['article', 'video', 'interactive', 'faq']);
export const certificationStatusEnum = pgEnum('certification_status', ['not_started', 'in_progress', 'passed', 'failed', 'expired']);

// Tutorials - Interactive training modules
export const tutorials = pgTable("tutorials", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  type: tutorialTypeEnum("type").notNull(),
  targetRole: userRoleEnum("target_role").notNull(), // seller, buyer, ambassador
  techComfortLevel: techComfortEnum("tech_comfort_level"), // Filter by user's comfort
  language: varchar("language", { length: 10 }).default('en'),
  steps: jsonb("steps").notNull(), // Array of tutorial steps with content
  estimatedDuration: integer("estimated_duration"), // Minutes
  prerequisites: jsonb("prerequisites").default(sql`'[]'::jsonb`), // Required tutorials to complete first
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User Tutorial Progress - Track completion and progress
export const userTutorialProgress = pgTable("user_tutorial_progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  tutorialId: integer("tutorial_id").references(() => tutorials.id, { onDelete: 'cascade' }).notNull(),
  status: tutorialStatusEnum("status").default('not_started'),
  currentStep: integer("current_step").default(0),
  completedSteps: jsonb("completed_steps").default(sql`'[]'::jsonb`), // Array of completed step indices
  timeSpent: integer("time_spent").default(0), // Total minutes spent
  lastAccessed: timestamp("last_accessed").defaultNow(),
  completedAt: timestamp("completed_at"),
  feedback: jsonb("feedback"), // User feedback on tutorial quality
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  userTutorialIdx: index().on(table.userId, table.tutorialId),
}));

// Removed duplicate supportTickets table - using comprehensive version in Support Management section

// Support Messages - Conversation thread for tickets
export const supportMessages = pgTable("support_messages", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticket_id").references(() => supportTickets.id, { onDelete: 'cascade' }).notNull(),
  senderId: integer("sender_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  content: text("content").notNull(),
  isInternal: boolean("is_internal").default(false), // Only visible to ops team
  attachments: jsonb("attachments").default(sql`'[]'::jsonb`), // File URLs
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  ticketIdIdx: index().on(table.ticketId),
}));

// Help Content - Knowledge base articles
export const helpContent = pgTable("help_content", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  content: text("content").notNull(),
  contentType: helpContentTypeEnum("content_type").notNull(),
  category: supportCategoryEnum("category").notNull(),
  targetRole: userRoleEnum("target_role"), // null = all roles
  language: varchar("language", { length: 10 }).default('en'),
  tags: jsonb("tags").default(sql`'[]'::jsonb`), // Searchable tags
  videoUrl: text("video_url"), // For video tutorials
  interactiveSteps: jsonb("interactive_steps"), // For interactive guides
  isPublished: boolean("is_published").default(false),
  viewCount: integer("view_count").default(0),
  helpfulVotes: integer("helpful_votes").default(0),
  unhelpfulVotes: integer("unhelpful_votes").default(0),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  categoryIdx: index().on(table.category),
  languageIdx: index().on(table.language),
}));

// Ambassador Certifications - Training programs for ambassadors
export const ambassadorCertifications = pgTable("ambassador_certifications", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  requiredTutorials: jsonb("required_tutorials").notNull(), // Array of tutorial IDs
  requiredScore: integer("required_score").default(80), // Minimum passing score
  validityPeriod: integer("validity_period").default(365), // Days before recertification needed
  certificateTemplateUrl: text("certificate_template_url"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User Certifications - Track user certification progress
export const userCertifications = pgTable("user_certifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  certificationId: integer("certification_id").references(() => ambassadorCertifications.id, { onDelete: 'cascade' }).notNull(),
  status: certificationStatusEnum("status").default('not_started'),
  score: integer("score"),
  attempts: integer("attempts").default(0),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  expiresAt: timestamp("expires_at"),
  certificateUrl: text("certificate_url"), // Generated certificate
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  userCertIdx: index().on(table.userId, table.certificationId),
}));

// Onboarding Progress - Track user onboarding journey
export const userOnboarding = pgTable("user_onboarding", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  role: userRoleEnum("role").notNull(),
  currentStep: varchar("current_step", { length: 50 }).notNull(), // e.g., "phone_verification", "first_product"
  completedSteps: jsonb("completed_steps").default(sql`'[]'::jsonb`), // Array of completed step names
  skippedSteps: jsonb("skipped_steps").default(sql`'[]'::jsonb`), // Array of skipped step names
  isCompleted: boolean("is_completed").default(false),
  completedAt: timestamp("completed_at"),
  abandonedAt: timestamp("abandoned_at"), // If user stopped onboarding
  welcomeTutorialShown: boolean("welcome_tutorial_shown").default(false),
  productTourCompleted: boolean("product_tour_completed").default(false),
  mobileMoneySetup: boolean("mobile_money_setup").default(false),
  firstTransactionCompleted: boolean("first_transaction_completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  userIdIdx: index().on(table.userId),
}));

// Feature Usage Analytics - Track feature adoption for training insights
export const featureUsageAnalytics = pgTable("feature_usage_analytics", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  featureName: varchar("feature_name", { length: 100 }).notNull(),
  action: varchar("action", { length: 50 }).notNull(), // e.g., "viewed", "used", "completed"
  sessionId: varchar("session_id", { length: 100 }),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`), // Additional context
  timestamp: timestamp("timestamp").defaultNow(),
}, (table) => ({
  userFeatureIdx: index().on(table.userId, table.featureName),
  timestampIdx: index().on(table.timestamp),
}));

// Training Content Performance - Track which content helps users most
export const trainingPerformance = pgTable("training_performance", {
  id: serial("id").primaryKey(),
  contentId: integer("content_id").notNull(), // tutorial_id or help_content_id
  contentType: varchar("content_type", { length: 20 }).notNull(), // "tutorial" or "help_content"
  completionRate: decimal("completion_rate", { precision: 5, scale: 2 }),
  averageTime: integer("average_time"), // Minutes
  userSatisfaction: decimal("user_satisfaction", { precision: 3, scale: 2 }), // 1-5 rating
  dropoffStep: integer("dropoff_step"), // Where users commonly abandon
  improvementSuggestions: jsonb("improvement_suggestions").default(sql`'[]'::jsonb`),
  lastCalculated: timestamp("last_calculated").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Training & Support Schema exports
export const insertTutorialSchema = createInsertSchema(tutorials);
export type InsertTutorial = z.infer<typeof insertTutorialSchema>;
export type Tutorial = typeof tutorials.$inferSelect;

export const insertUserTutorialProgressSchema = createInsertSchema(userTutorialProgress);
export type InsertUserTutorialProgress = z.infer<typeof insertUserTutorialProgressSchema>;
export type UserTutorialProgress = typeof userTutorialProgress.$inferSelect;

// Removed duplicate types - using comprehensive versions in Support Management section

export const insertSupportMessageSchema = createInsertSchema(supportMessages);
export type InsertSupportMessage = z.infer<typeof insertSupportMessageSchema>;
export type SupportMessage = typeof supportMessages.$inferSelect;

export const insertHelpContentSchema = createInsertSchema(helpContent);
export type InsertHelpContent = z.infer<typeof insertHelpContentSchema>;
export type HelpContent = typeof helpContent.$inferSelect;

export const insertAmbassadorCertificationSchema = createInsertSchema(ambassadorCertifications);
export type InsertAmbassadorCertification = z.infer<typeof insertAmbassadorCertificationSchema>;
export type AmbassadorCertification = typeof ambassadorCertifications.$inferSelect;

export const insertUserCertificationSchema = createInsertSchema(userCertifications);
export type InsertUserCertification = z.infer<typeof insertUserCertificationSchema>;
export type UserCertification = typeof userCertifications.$inferSelect;

export const insertUserOnboardingSchema = createInsertSchema(userOnboarding);
export type InsertUserOnboarding = z.infer<typeof insertUserOnboardingSchema>;
export type UserOnboarding = typeof userOnboarding.$inferSelect;

export const insertFeatureUsageAnalyticsSchema = createInsertSchema(featureUsageAnalytics);
export type InsertFeatureUsageAnalytics = z.infer<typeof insertFeatureUsageAnalyticsSchema>;
export type FeatureUsageAnalytics = typeof featureUsageAnalytics.$inferSelect;

export const insertTrainingPerformanceSchema = createInsertSchema(trainingPerformance);
export type InsertTrainingPerformance = z.infer<typeof insertTrainingPerformanceSchema>;
export type TrainingPerformance = typeof trainingPerformance.$inferSelect;

export const insertUserRatingSchema = createInsertSchema(userRatings);
export type InsertUserRating = z.infer<typeof insertUserRatingSchema>;
export type UserRating = typeof userRatings.$inferSelect;

// Field Data Collection Types
export const insertFieldDataCollectorSchema = createInsertSchema(fieldDataCollectors);
export type InsertFieldDataCollector = z.infer<typeof insertFieldDataCollectorSchema>;
export type FieldDataCollector = typeof fieldDataCollectors.$inferSelect;

export const insertFieldDataSubmissionSchema = createInsertSchema(fieldDataSubmissions);
export type InsertFieldDataSubmission = z.infer<typeof insertFieldDataSubmissionSchema>;
export type FieldDataSubmission = typeof fieldDataSubmissions.$inferSelect;

export const insertFieldDataValidationSchema = createInsertSchema(fieldDataValidations);
export type InsertFieldDataValidation = z.infer<typeof insertFieldDataValidationSchema>;
export type FieldDataValidation = typeof fieldDataValidations.$inferSelect;

export const insertFieldDataPerformanceMetricSchema = createInsertSchema(fieldDataPerformanceMetrics);
export type InsertFieldDataPerformanceMetric = z.infer<typeof insertFieldDataPerformanceMetricSchema>;
export type FieldDataPerformanceMetric = typeof fieldDataPerformanceMetrics.$inferSelect;

// =============================================
// SELLER ONBOARDING CHECKLIST SYSTEM - A2 FEATURE
// =============================================

// Seller Setup Steps - Checklist for ambassador-guided onboarding
export const sellerSetupStepEnum = pgEnum('seller_setup_step', [
  'phone_verification', 'profile_creation', 'shop_photos', 'product_listing', 
  'payment_setup', 'delivery_preferences', 'first_sale', 'inventory_setup'
]);

export const sellerOnboardingChecklist = pgTable("seller_onboarding_checklist", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  ambassadorId: integer("ambassador_id").references(() => users.id, { onDelete: 'set null' }),
  
  // Progress Tracking
  currentStep: sellerSetupStepEnum("current_step").default('phone_verification'),
  completedSteps: jsonb("completed_steps").notNull().default(sql`'[]'::jsonb`), // ["phone_verification", "profile_creation"]
  blockedSteps: jsonb("blocked_steps").default(sql`'[]'::jsonb`), // Steps with issues
  
  // Progress Metrics
  progressPercentage: integer("progress_percentage").default(0), // 0-100
  estimatedCompletionDays: integer("estimated_completion_days").default(7),
  
  // Assistance Tracking
  lastAssistanceAt: timestamp("last_assistance_at"),
  assistanceRequiredSince: timestamp("assistance_required_since"), // SLA timer
  urgencyLevel: varchar("urgency_level", { length: 20 }).default('normal'), // normal, high, critical
  
  // Status
  isCompleted: boolean("is_completed").default(false),
  completedAt: timestamp("completed_at"),
  abandonedAt: timestamp("abandoned_at"),
  
  // Notes
  notes: text("notes"),
  blockerReasons: jsonb("blocker_reasons").default(sql`'[]'::jsonb`),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  index: {
    "idx_seller_onboarding_seller": index("idx_seller_onboarding_seller").on(table.sellerId),
    "idx_seller_onboarding_ambassador": index("idx_seller_onboarding_ambassador").on(table.ambassadorId),
    "idx_seller_onboarding_status": index("idx_seller_onboarding_status").on(table.isCompleted),
    "idx_seller_onboarding_assistance": index("idx_seller_onboarding_assistance").on(table.assistanceRequiredSince),
  }
}));

// Contact Templates for One-Tap Assistance
export const contactTemplateTypeEnum = pgEnum('contact_template_type', [
  'whatsapp_intro', 'whatsapp_followup', 'sms_welcome', 'sms_reminder', 
  'call_script', 'setup_help', 'technical_support', 'motivation'
]);

export const assistanceContactTemplates = pgTable("assistance_contact_templates", {
  id: serial("id").primaryKey(),
  templateType: contactTemplateTypeEnum("template_type").notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  
  // Template Content
  whatsappTemplate: text("whatsapp_template"),
  smsTemplate: text("sms_template"),
  callScript: text("call_script"),
  
  // Personalization Variables  
  variables: jsonb("variables").default(sql`'[]'::jsonb`), // ["seller_name", "step_name", "progress_percent"]
  
  // Usage Context
  targetStep: sellerSetupStepEnum("target_step"), // Which setup step this template is for
  triggerConditions: jsonb("trigger_conditions").default(sql`'{}'::jsonb`), // When to suggest this template
  
  // Metadata
  isActive: boolean("is_active").default(true),
  usageCount: integer("usage_count").default(0),
  successRate: decimal("success_rate", { precision: 5, scale: 2 }).default(sql`'0.00'`),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// SLA Tracking for Assistance Actions
export const assistanceSLATiers = pgTable("assistance_sla_tiers", {
  id: serial("id").primaryKey(),
  setupStep: sellerSetupStepEnum("setup_step").notNull(),
  
  // SLA Timing (in hours)
  responseTimeTarget: integer("response_time_target").notNull(), // hours to first response
  resolutionTimeTarget: integer("resolution_time_target").notNull(), // hours to resolve issue
  escalationTime: integer("escalation_time").notNull(), // hours before escalation
  
  // Priority Levels
  normalPriority: boolean("normal_priority").default(true),
  highPriority: boolean("high_priority").default(false),
  criticalPriority: boolean("critical_priority").default(false),
  
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Enhanced Assistance Action Tracking with SLA
export const assistanceActionSLA = pgTable("assistance_action_sla", {
  id: serial("id").primaryKey(),
  assistanceActionId: integer("assistance_action_id").references(() => ambassadorAssistanceActions.id, { onDelete: 'cascade' }).notNull(),
  
  // SLA Tracking
  slaStartTime: timestamp("sla_start_time").notNull(),
  responseDeadline: timestamp("response_deadline").notNull(),
  resolutionDeadline: timestamp("resolution_deadline").notNull(),
  escalationDeadline: timestamp("escalation_deadline").notNull(),
  
  // Actual Performance
  firstResponseAt: timestamp("first_response_at"),
  resolvedAt: timestamp("resolved_at"),
  escalatedAt: timestamp("escalated_at"),
  
  // SLA Status
  responseSlaMet: boolean("response_sla_met"),
  resolutionSlaMet: boolean("resolution_sla_met"),
  overallSlaMet: boolean("overall_sla_met"),
  
  // Performance Metrics
  responseTimeMinutes: integer("response_time_minutes"),
  resolutionTimeMinutes: integer("resolution_time_minutes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Seller Onboarding Checklist Types
export const insertSellerOnboardingChecklistSchema = createInsertSchema(sellerOnboardingChecklist).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSellerOnboardingChecklist = z.infer<typeof insertSellerOnboardingChecklistSchema>;
export type SellerOnboardingChecklist = typeof sellerOnboardingChecklist.$inferSelect;

// Contact Templates Types
export const insertAssistanceContactTemplateSchema = createInsertSchema(assistanceContactTemplates).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAssistanceContactTemplate = z.infer<typeof insertAssistanceContactTemplateSchema>;
export type AssistanceContactTemplate = typeof assistanceContactTemplates.$inferSelect;

// SLA Types
export const insertAssistanceSLATierSchema = createInsertSchema(assistanceSLATiers).omit({ id: true, createdAt: true });
export type InsertAssistanceSLATier = z.infer<typeof insertAssistanceSLATierSchema>;
export type AssistanceSLATier = typeof assistanceSLATiers.$inferSelect;

export const insertAssistanceActionSLASchema = createInsertSchema(assistanceActionSLA).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAssistanceActionSLA = z.infer<typeof insertAssistanceActionSLASchema>;
export type AssistanceActionSLA = typeof assistanceActionSLA.$inferSelect;

// =============================================
// ENTERPRISE INTELLIGENCE PLATFORM (EIP) SCHEMA
// =============================================

// Enterprise enums
export const enterpriseOrgTypeEnum = pgEnum('enterprise_org_type', [
  'bank', 'fintech', 'government', 'ngo', 'corporation', 'research_institution', 'development_agency'
]);

export const enterpriseRoleEnum = pgEnum('enterprise_role', [
  'bank_analyst', 'bank_manager', 'bank_admin',
  'gov_analyst', 'gov_policy_maker', 'ngo_researcher', 'ngo_program_manager',
  'corp_analyst', 'corp_supply_chain', 'corp_executive',
  'eip_admin', 'eip_support'
]);

// Removed duplicate subscriptionTierEnum - using Ghana-specific version from line 37

export const dataPermissionEnum = pgEnum('data_permission', [
  'price_trends', 'price_volatility', 'price_forecasting',
  'market_analytics', 'regional_comparisons', 'seasonal_patterns',
  'supply_chain_flows', 'inventory_analytics', 'distribution_patterns',
  'credit_insights', 'lending_analytics', 'financial_inclusion_metrics',
  'inflation_indicators', 'economic_trends', 'consumer_behavior',
  'raw_data_export', 'bulk_analytics_export', 'api_access'
]);

// Enterprise Organizations
export const enterpriseOrganizations = pgTable("enterprise_organizations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 200 }).notNull(),
  type: enterpriseOrgTypeEnum("type").notNull(),
  country: varchar("country", { length: 2 }).notNull(), // ISO 2-letter code
  registrationNumber: varchar("registration_number", { length: 100 }),
  
  // Primary contact
  primaryContactName: varchar("primary_contact_name", { length: 100 }).notNull(),
  primaryContactEmail: varchar("primary_contact_email", { length: 255 }).notNull(),
  primaryContactPhone: varchar("primary_contact_phone", { length: 20 }),
  primaryContactTitle: varchar("primary_contact_title", { length: 100 }).notNull(),
  
  // Subscription & Billing
  subscriptionTier: subscriptionTierEnum("subscription_tier").notNull(),
  contractStartDate: timestamp("contract_start_date").notNull(),
  contractEndDate: timestamp("contract_end_date").notNull(),
  isActive: boolean("is_active").default(true),
  
  // API Configuration
  apiKeyHash: varchar("api_key_hash", { length: 255 }),
  rateLimit: integer("rate_limit").default(1000), // requests per hour
  
  // Compliance
  dataRetentionDays: integer("data_retention_days").default(365),
  allowsDataExport: boolean("allows_data_export").default(false),
  gdprCompliant: boolean("gdpr_compliant").default(true),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Enterprise Users
export const enterpriseUsers = pgTable("enterprise_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id, { onDelete: 'cascade' }).notNull(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  role: enterpriseRoleEnum("role").notNull(),
  
  // Account Status
  isActive: boolean("is_active").default(true),
  emailVerified: boolean("email_verified").default(false),
  emailVerifiedAt: timestamp("email_verified_at"),
  lastLoginAt: timestamp("last_login_at"),
  
  // Security
  mfaEnabled: boolean("mfa_enabled").default(false),
  mfaSecret: varchar("mfa_secret", { length: 32 }),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Enterprise Permissions (Many-to-Many)
export const enterpriseUserPermissions = pgTable("enterprise_user_permissions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => enterpriseUsers.id, { onDelete: 'cascade' }).notNull(),
  permission: dataPermissionEnum("permission").notNull(),
  grantedAt: timestamp("granted_at").defaultNow(),
  grantedBy: varchar("granted_by").references(() => enterpriseUsers.id),
});

// Enterprise Sessions
export const enterpriseSessions = pgTable("enterprise_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => enterpriseUsers.id, { onDelete: 'cascade' }).notNull(),
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id, { onDelete: 'cascade' }).notNull(),
  
  // Tokens
  accessToken: varchar("access_token", { length: 500 }).notNull(),
  refreshToken: varchar("refresh_token", { length: 500 }).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  
  // Security Context
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// API Usage Tracking
export const enterpriseApiUsage = pgTable("enterprise_api_usage", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id, { onDelete: 'cascade' }).notNull(),
  userId: varchar("user_id").references(() => enterpriseUsers.id, { onDelete: 'set null' }),
  
  // Request Details
  endpoint: varchar("endpoint", { length: 200 }).notNull(),
  method: varchar("method", { length: 10 }).notNull(),
  requestCount: integer("request_count").default(1),
  dataVolumeBytes: integer("data_volume_bytes").default(0),
  
  // Performance
  responseTime: integer("response_time"), // milliseconds
  success: boolean("success").default(true),
  errorCode: varchar("error_code", { length: 50 }),
  
  timestamp: timestamp("timestamp").defaultNow(),
}, (table) => [
  index("idx_api_usage_org_time").on(table.organizationId, table.timestamp),
  index("idx_api_usage_endpoint").on(table.endpoint),
]);

// Enterprise Audit Log
export const enterpriseAuditLog = pgTable("enterprise_audit_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id, { onDelete: 'cascade' }).notNull(),
  userId: varchar("user_id").references(() => enterpriseUsers.id, { onDelete: 'set null' }),
  
  // Action Details
  action: varchar("action", { length: 100 }).notNull(), // 'LOGIN', 'DATA_EXPORT', 'API_CALL'
  resource: varchar("resource", { length: 100 }), // 'PRICE_DATA', 'MARKET_ANALYTICS'
  resourceId: varchar("resource_id", { length: 100 }),
  
  // Context
  details: jsonb("details"),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  
  timestamp: timestamp("timestamp").defaultNow(),
}, (table) => [
  index("idx_audit_org_time").on(table.organizationId, table.timestamp),
  index("idx_audit_action").on(table.action),
]);

// Enterprise Schema Types
export const insertEnterpriseOrganizationSchema = createInsertSchema(enterpriseOrganizations);
export type InsertEnterpriseOrganization = z.infer<typeof insertEnterpriseOrganizationSchema>;
export type EnterpriseOrganization = typeof enterpriseOrganizations.$inferSelect;

export const insertEnterpriseUserSchema = createInsertSchema(enterpriseUsers);
export type InsertEnterpriseUser = z.infer<typeof insertEnterpriseUserSchema>;
export type EnterpriseUser = typeof enterpriseUsers.$inferSelect;

export const insertEnterpriseUserPermissionSchema = createInsertSchema(enterpriseUserPermissions);
export type InsertEnterpriseUserPermission = z.infer<typeof insertEnterpriseUserPermissionSchema>;
export type EnterpriseUserPermission = typeof enterpriseUserPermissions.$inferSelect;

export const insertEnterpriseSessionSchema = createInsertSchema(enterpriseSessions);
export type InsertEnterpriseSession = z.infer<typeof insertEnterpriseSessionSchema>;
export type EnterpriseSession = typeof enterpriseSessions.$inferSelect;

export const insertEnterpriseApiUsageSchema = createInsertSchema(enterpriseApiUsage);
export type InsertEnterpriseApiUsage = z.infer<typeof insertEnterpriseApiUsageSchema>;
export type EnterpriseApiUsage = typeof enterpriseApiUsage.$inferSelect;

export const insertEnterpriseAuditLogSchema = createInsertSchema(enterpriseAuditLog);
export type InsertEnterpriseAuditLog = z.infer<typeof insertEnterpriseAuditLogSchema>;
export type EnterpriseAuditLog = typeof enterpriseAuditLog.$inferSelect;

// ============================================================================
// GHANA PRICE INTELLIGENCE DATA AUTHORITY SCHEMA
// Core strength: Ground-truth field data collection
// ============================================================================

// Ghana Markets - Our field collection network
export const priceIntelligenceMarkets = pgTable("price_intelligence_markets", {
  id: varchar("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(), // "Kejetia Market", "Circle Market"
  region: varchar("region", { length: 50 }).notNull(), // "Greater Accra", "Ashanti", "Northern"
  city: varchar("city", { length: 50 }).notNull(), // "Kumasi", "Accra", "Tamale"
  gpsLatitude: decimal("gps_latitude", { precision: 10, scale: 8 }), // Precise location
  gpsLongitude: decimal("gps_longitude", { precision: 11, scale: 8 }),
  marketType: varchar("market_type", { length: 30 }).notNull(), // "central", "district", "border"
  operatingDays: jsonb("operating_days").default('[\"mon\",\"tue\",\"wed\",\"thu\",\"fri\",\"sat\"]'),
  isActive: boolean("is_active").default(true),
  lastDataCollection: timestamp("last_data_collection"),
  dataQualityScore: decimal("data_quality_score", { precision: 3, scale: 2 }).default('0'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_pi_markets_region").on(table.region),
  index("idx_pi_markets_active").on(table.isActive),
  index("idx_pi_markets_last_collection").on(table.lastDataCollection),
]);

// Ghana Commodities - What we track across markets
export const priceIntelligenceCommodities = pgTable("price_intelligence_commodities", {
  id: varchar("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(), // "Rice", "Maize", "Palm Oil"
  localName: varchar("local_name", { length: 100 }), // "Emo", "Abele", "Ngo" (local language names)
  category: varchar("category", { length: 50 }).notNull(), // "grains", "vegetables", "oils", "proteins"
  standardUnit: varchar("standard_unit", { length: 20 }).notNull(), // "kg", "bag", "liter"
  alternativeUnits: jsonb("alternative_units").default(sql`'[]'::jsonb`), // [{"unit":"bag","kgEquivalent":50}]
  seasonalityPattern: varchar("seasonality_pattern", { length: 50 }), // "harvest_sep_dec", "year_round"
  isPolicyRelevant: boolean("is_policy_relevant").default(false), // Key for inflation monitoring
  isActive: boolean("is_active").default(true),
  trackingPriority: integer("tracking_priority").default(5), // 1-10, higher = more important
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_pi_commodities_category").on(table.category),
  index("idx_pi_commodities_policy_relevant").on(table.isPolicyRelevant),
  index("idx_pi_commodities_priority").on(table.trackingPriority),
]);

// Field Price Observations - Our competitive advantage
export const priceIntelligenceObservations = pgTable("price_intelligence_observations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  marketId: varchar("market_id").references(() => priceIntelligenceMarkets.id).notNull(),
  commodityId: varchar("commodity_id").references(() => priceIntelligenceCommodities.id).notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  unit: varchar("unit", { length: 20 }).notNull(),
  
  // Field collection metadata - our strength
  collectorId: varchar("collector_id", { length: 50 }).notNull(), // field team member
  collectorName: varchar("collector_name", { length: 100 }), // for quality tracking
  collectionMethod: varchar("collection_method", { length: 30 }).default('field_visit'), // field_visit, phone_survey
  vendorCount: integer("vendor_count"), // how many vendors surveyed for this price
  priceRange: jsonb("price_range"), // {"min": 4.20, "max": 4.80, "mode": 4.50}
  
  // Quality and validation
  qualityScore: decimal("quality_score", { precision: 3, scale: 2 }).default('5.0'), // 1-5 based on collection quality
  isValidated: boolean("is_validated").default(false), // reviewed by supervisor
  validatedBy: varchar("validated_by", { length: 50 }),
  validatedAt: timestamp("validated_at"),
  
  // Context data
  marketCondition: varchar("market_condition", { length: 50 }), // "busy", "slow", "normal"
  weatherCondition: varchar("weather_condition", { length: 30 }), // affects pricing
  notes: text("notes"), // field collector observations
  
  // Timing
  observedAt: timestamp("observed_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_pi_obs_market_commodity_date").on(table.marketId, table.commodityId, table.observedAt),
  index("idx_pi_obs_collector").on(table.collectorId),
  index("idx_pi_obs_validated").on(table.isValidated),
  index("idx_pi_obs_quality").on(table.qualityScore),
]);

// Field Collectors - Our ground truth advantage
export const priceIntelligenceCollectors = pgTable("price_intelligence_collectors", {
  id: varchar("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  phoneNumber: varchar("phone_number", { length: 20 }).notNull(),
  assignedMarkets: jsonb("assigned_markets").notNull(), // array of market IDs
  assignedCommodities: jsonb("assigned_commodities"), // specific commodities if specialized
  
  // Performance metrics
  totalObservations: integer("total_observations").default(0),
  averageQualityScore: decimal("average_quality_score", { precision: 3, scale: 2 }).default('5.0'),
  punctualityRate: decimal("punctuality_rate", { precision: 4, scale: 2 }).default('100'), // % on-time collections
  
  // Status
  isActive: boolean("is_active").default(true),
  lastActiveDate: timestamp("last_active_date"),
  hiredAt: timestamp("hired_at").defaultNow(),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_pi_collectors_active").on(table.isActive),
  index("idx_pi_collectors_quality").on(table.averageQualityScore),
]);

// Enterprise Data Access - Subscription management
export const priceIntelligenceSubscriptions = pgTable("price_intelligence_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationName: varchar("organization_name", { length: 200 }).notNull(),
  orgType: varchar("org_type", { length: 50 }).notNull(), // "central_bank", "ministry", "cooperative", "research"
  contactEmail: varchar("contact_email", { length: 150 }).notNull(),
  
  // Subscription tier
  tier: varchar("tier", { length: 30 }).notNull(), // "basic", "premium", "enterprise"
  monthlyFeeUSD: decimal("monthly_fee_usd", { precision: 8, scale: 2 }).notNull(),
  
  // Data access permissions
  allowedMarkets: jsonb("allowed_markets").default(sql`'[]'::jsonb`), // empty = all markets
  allowedCommodities: jsonb("allowed_commodities").default(sql`'[]'::jsonb`), // empty = all commodities
  allowHistoricalYears: integer("allow_historical_years").default(1), // how far back
  allowRealTimeAccess: boolean("allow_real_time_access").default(false),
  allowBulkExport: boolean("allow_bulk_export").default(false),
  
  // API limits
  dailyApiLimit: integer("daily_api_limit").default(1000),
  
  // Status
  isActive: boolean("is_active").default(true),
  activatedAt: timestamp("activated_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_pi_subscriptions_org_type").on(table.orgType),
  index("idx_pi_subscriptions_tier").on(table.tier),
  index("idx_pi_subscriptions_active").on(table.isActive),
]);

// API Usage Tracking for subscription management
export const priceIntelligenceApiUsage = pgTable("price_intelligence_api_usage", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subscriptionId: varchar("subscription_id").references(() => priceIntelligenceSubscriptions.id).notNull(),
  endpoint: varchar("endpoint", { length: 100 }).notNull(), // "/api/prices/current", "/api/markets"
  requestCount: integer("request_count").default(0),
  dataPointsServed: integer("data_points_served").default(0), // number of price records returned
  usageDate: timestamp("usage_date").notNull(), // daily aggregation
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_pi_api_usage_subscription_date").on(table.subscriptionId, table.usageDate),
  index("idx_pi_api_usage_endpoint").on(table.endpoint),
]);

// Price Intelligence Schema Types
export type PriceIntelligenceMarket = typeof priceIntelligenceMarkets.$inferSelect;
export type PriceIntelligenceCommodity = typeof priceIntelligenceCommodities.$inferSelect;
export type PriceIntelligenceObservation = typeof priceIntelligenceObservations.$inferSelect;
export type PriceIntelligenceCollector = typeof priceIntelligenceCollectors.$inferSelect;
export type PriceIntelligenceSubscription = typeof priceIntelligenceSubscriptions.$inferSelect;
export type PriceIntelligenceApiUsage = typeof priceIntelligenceApiUsage.$inferSelect;

export type InsertPriceIntelligenceMarket = typeof priceIntelligenceMarkets.$inferInsert;
export type InsertPriceIntelligenceCommodity = typeof priceIntelligenceCommodities.$inferInsert;
export type InsertPriceIntelligenceObservation = typeof priceIntelligenceObservations.$inferInsert;
export type InsertPriceIntelligenceCollector = typeof priceIntelligenceCollectors.$inferInsert;
export type InsertPriceIntelligenceSubscription = typeof priceIntelligenceSubscriptions.$inferInsert;
export type InsertPriceIntelligenceApiUsage = typeof priceIntelligenceApiUsage.$inferInsert;

// Data API Interfaces for our strength-based approach
export interface PriceDataRequest {
  markets?: string[]; // filter by market IDs
  commodities?: string[]; // filter by commodity IDs
  regions?: string[]; // filter by region names
  startDate?: string; // ISO date string
  endDate?: string; // ISO date string
  includeQualityMetrics?: boolean; // include data quality scores
  groupBy?: 'day' | 'week' | 'market' | 'commodity';
  limit?: number; // max records to return
}

// Market Coverage Response - showcases our data authority
export interface MarketCoverageResponse {
  totalMarkets: number;
  activeMarkets: number;
  regionsActive: string[];
  dataQualityAverage: number;
  lastUpdateTime: string;
  fieldCollectorsActive: number;
  marketDetails: Array<{
    id: string;
    name: string;
    region: string;
    lastCollection: string;
    qualityScore: number;
    observationsCount: number;
  }>;
}

// Price Data Response - our competitive advantage
export interface PriceDataResponse {
  data: Array<{
    market: string;
    marketRegion: string;
    commodity: string;
    price: number;
    unit: string;
    observedAt: string;
    qualityScore: number;
    collectorName?: string; // only for premium/enterprise tiers
  }>;
  metadata: {
    totalRecords: number;
    dateRange: { start: string; end: string };
    averageQualityScore: number;
    dataFreshness: string; // "real-time", "daily", "weekly"
  };
}

// =============================================
// PRICING TIERS CONFIGURATION FOR DATA AUTHORITY
// Revenue Target: $150K-400K annual subscriptions  
// =============================================

// Pricing Tier Configuration Interface
export interface PricingTierConfig {
  tier: 'basic' | 'professional' | 'enterprise';
  monthlyPrice: number;
  annualPrice: number;
  features: {
    dailyApiLimit: number;
    monthlyDataExportLimitGB: number;
    concurrentConnections: number;
    historicalYears: number;
    realTimeAccess: boolean;
    bulkExport: boolean;
    customReports: boolean;
    webhooks: boolean;
    dedicatedSupport: boolean;
    minQualityScore: number;
  };
  sla: {
    uptimePercent: number;
    responseTimeMs: number;
    dataFreshnessMinutes: number;
  };
}

// Pre-defined Pricing Tiers for Ghana Price Intelligence Authority
export const PRICING_TIERS: Record<string, PricingTierConfig> = {
  basic: {
    tier: 'basic',
    monthlyPrice: 15000, // $15K USD monthly
    annualPrice: 150000, // $150K USD annually (17% discount)
    features: {
      dailyApiLimit: 5000,
      monthlyDataExportLimitGB: 10,
      concurrentConnections: 3,
      historicalYears: 1,
      realTimeAccess: true,
      bulkExport: false,
      customReports: false,
      webhooks: false,
      dedicatedSupport: false,
      minQualityScore: 70.0,
    },
    sla: {
      uptimePercent: 99.5,
      responseTimeMs: 500,
      dataFreshnessMinutes: 60,
    },
  },
  professional: {
    tier: 'professional',
    monthlyPrice: 25000, // $25K USD monthly  
    annualPrice: 250000, // $250K USD annually (17% discount)
    features: {
      dailyApiLimit: 15000,
      monthlyDataExportLimitGB: 50,
      concurrentConnections: 10,
      historicalYears: 3,
      realTimeAccess: true,
      bulkExport: true,
      customReports: true,
      webhooks: true,
      dedicatedSupport: false,
      minQualityScore: 80.0,
    },
    sla: {
      uptimePercent: 99.8,
      responseTimeMs: 300,
      dataFreshnessMinutes: 30,
    },
  },
  enterprise: {
    tier: 'enterprise',
    monthlyPrice: 35000, // $35K USD monthly
    annualPrice: 350000, // $350K USD annually (17% discount)
    features: {
      dailyApiLimit: 50000,
      monthlyDataExportLimitGB: 200,
      concurrentConnections: 25,
      historicalYears: 5,
      realTimeAccess: true,
      bulkExport: true,
      customReports: true,
      webhooks: true,
      dedicatedSupport: true,
      minQualityScore: 90.0,
    },
    sla: {
      uptimePercent: 99.9,
      responseTimeMs: 200,
      dataFreshnessMinutes: 15,
    },
  },
};

// ============================================================================
// ENTERPRISE API MANAGEMENT SYSTEM - Ghana Price Intelligence Authority
// ============================================================================

// API Management Enums (using unique names to avoid conflicts)
export const apiSubscriptionTierEnum = pgEnum('api_subscription_tier', ['free', 'professional', 'enterprise']);
export const apiSubscriptionStatusEnum = pgEnum('api_subscription_status', ['active', 'cancelled', 'suspended']);
export const apiBillingCycleEnum = pgEnum('api_billing_cycle', ['monthly', 'annual']);
export const priceAlertTypeEnum = pgEnum('price_alert_type', ['price_change', 'volatility', 'trend_reversal', 'market_anomaly']);
export const apiNotificationMethodEnum = pgEnum('api_notification_method', ['email', 'webhook', 'sms']);

// API Keys Management Table
export const apiKeys = pgTable("api_keys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: integer("user_id").references(() => users.id).notNull(),
  keyName: varchar("key_name").notNull(),
  keyHash: varchar("key_hash").notNull(), // Store hashed version for security
  keyPrefix: varchar("key_prefix", { length: 12 }).notNull(), // Show first 12 chars (gpa_live_12ab...)
  subscriptionTier: apiSubscriptionTierEnum("subscription_tier").default("free").notNull(),
  dailyLimit: integer("daily_limit").default(1000).notNull(),
  minuteLimit: integer("minute_limit").default(60).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  lastUsed: timestamp("last_used"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at"),
  // IP whitelist for enterprise clients
  allowedIps: jsonb("allowed_ips").default(sql`'[]'::jsonb`), // ["192.168.1.1", "10.0.0.0/24"]
  // Permissions for fine-grained access control
  permissions: jsonb("permissions").default('["price_data", "market_data"]'), // Endpoint permissions
});

// API Usage Tracking for Analytics & Billing
export const apiUsage = pgTable("api_usage", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  apiKeyId: varchar("api_key_id").references(() => apiKeys.id).notNull(),
  endpoint: varchar("endpoint").notNull(),
  method: varchar("method").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  responseTime: integer("response_time"), // milliseconds
  statusCode: integer("status_code").notNull(),
  ipAddress: varchar("ip_address"),
  userAgent: varchar("user_agent"),
  requestSize: integer("request_size"), // bytes
  responseSize: integer("response_size"), // bytes
  // Business-specific tracking
  dataPointsReturned: integer("data_points_returned"), // Number of price records returned
  marketsCovered: integer("markets_covered"), // Number of markets in response
  commoditiesRequested: jsonb("commodities_requested").default(sql`'[]'::jsonb`), // Track what data was requested
}, (table) => [
  index("idx_api_usage_key_timestamp").on(table.apiKeyId, table.timestamp),
  index("idx_api_usage_endpoint").on(table.endpoint),
  index("idx_api_usage_timestamp").on(table.timestamp),
]);

// Subscription Management
export const subscriptions = pgTable("subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: integer("user_id").references(() => users.id).notNull(),
  tier: apiSubscriptionTierEnum("tier").notNull(),
  status: apiSubscriptionStatusEnum("status").default("active").notNull(),
  billingCycle: apiBillingCycleEnum("billing_cycle").default("monthly").notNull(),
  pricePerMonth: integer("price_per_month").notNull(), // in cents (e.g., 15000 = $150)
  // Payment processing (Ghana Mobile Money)
  // Stripe fields removed - using MTN Mobile Money and Vodafone Cash instead
  currentPeriodStart: timestamp("current_period_start").notNull(),
  currentPeriodEnd: timestamp("current_period_end").notNull(),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").default(false).notNull(),
  // Enterprise features
  customDailyLimit: integer("custom_daily_limit"), // Override default tier limits
  customMinuteLimit: integer("custom_minute_limit"),
  dedicatedSupport: boolean("dedicated_support").default(false),
  slaGuarantee: decimal("sla_guarantee", { precision: 4, scale: 2 }), // 99.95% uptime
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Real-time Price Alert Subscriptions (Premium Feature)
export const alertSubscriptions = pgTable("alert_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: integer("user_id").references(() => users.id).notNull(),
  // Alert targeting
  marketId: varchar("market_id"), // Specific market or null for all
  commodityId: varchar("commodity_id"), // Specific commodity or null for all
  region: varchar("region"), // Geographic filter
  alertType: priceAlertTypeEnum("alert_type").notNull(),
  // Alert thresholds (stored as JSON for flexibility)
  threshold: jsonb("threshold").notNull(), // {"percentage": 10, "timeframe": "1h", "direction": "increase"}
  notificationMethod: apiNotificationMethodEnum("notification_method").notNull(),
  webhookUrl: varchar("webhook_url"),
  emailAddress: varchar("email_address"),
  smsNumber: varchar("sms_number"),
  // Alert management
  isActive: boolean("is_active").default(true).notNull(),
  triggerCount: integer("trigger_count").default(0),
  lastTriggered: timestamp("last_triggered"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Webhook Delivery Tracking (Enterprise Feature)
export const webhookDeliveries = pgTable("webhook_deliveries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  alertSubscriptionId: varchar("alert_subscription_id").references(() => alertSubscriptions.id),
  webhookUrl: varchar("webhook_url").notNull(),
  payload: jsonb("payload").notNull(),
  httpStatus: integer("http_status"),
  responseTime: integer("response_time"), // milliseconds
  responseBody: text("response_body"),
  deliveryAttempts: integer("delivery_attempts").default(1),
  isDelivered: boolean("is_delivered").default(false),
  lastAttemptAt: timestamp("last_attempt_at").defaultNow(),
  nextRetryAt: timestamp("next_retry_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Enterprise Client Management
export const enterpriseClients = pgTable("enterprise_clients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: integer("user_id").references(() => users.id).notNull(),
  // Company information
  companyName: varchar("company_name").notNull(),
  contactPerson: varchar("contact_person").notNull(),
  contactEmail: varchar("contact_email").notNull(),
  contactPhone: varchar("contact_phone"),
  industry: varchar("industry"), // "banking", "agriculture", "insurance", "research"
  // Contract details
  contractStart: timestamp("contract_start").notNull(),
  contractEnd: timestamp("contract_end").notNull(),
  annualValue: integer("annual_value").notNull(), // in cents
  // Technical requirements
  technicalContact: varchar("technical_contact"),
  technicalEmail: varchar("technical_email"),
  ipWhitelist: jsonb("ip_whitelist").default(sql`'[]'::jsonb`),
  customEndpoints: jsonb("custom_endpoints").default(sql`'[]'::jsonb`), // Custom API endpoints
  // Support level
  supportTier: varchar("support_tier").default("standard"), // "standard", "priority", "dedicated"
  accountManager: varchar("account_manager"), // Staff member assigned
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ============================================================================
// API MANAGEMENT TYPES & RESPONSES
// ============================================================================

// API Management Types
export type ApiKey = typeof apiKeys.$inferSelect;
export type InsertApiKey = typeof apiKeys.$inferInsert;
export type ApiUsage = typeof apiUsage.$inferSelect;
export type InsertApiUsage = typeof apiUsage.$inferInsert;
export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;
export type AlertSubscription = typeof alertSubscriptions.$inferSelect;
export type InsertAlertSubscription = typeof alertSubscriptions.$inferInsert;
export type WebhookDelivery = typeof webhookDeliveries.$inferSelect;
export type InsertWebhookDelivery = typeof webhookDeliveries.$inferInsert;
export type EnterpriseClient = typeof enterpriseClients.$inferSelect;
export type InsertEnterpriseClient = typeof enterpriseClients.$inferInsert;

// API Response Interfaces (matching EODHD standards)
export interface ApiKeyResponse {
  id: string;
  keyName: string;
  keyPrefix: string; // gpa_live_12ab... (first 12 chars)
  subscriptionTier: string;
  dailyLimit: number;
  minuteLimit: number;
  isActive: boolean;
  lastUsed?: string;
  createdAt: string;
  expiresAt?: string;
  permissions: string[];
}

export interface UsageStatsResponse {
  totalRequests: number;
  requestsToday: number;
  requestsThisMonth: number;
  averageResponseTime: number;
  errorRate: number; // percentage
  dataPointsServed: number; // Total price observations delivered
  topEndpoints: Array<{
    endpoint: string;
    count: number;
    avgResponseTime: number;
  }>;
  dailyUsage: Array<{
    date: string;
    requests: number;
    dataPoints: number;
  }>;
  usage30Days: Array<{
    date: string;
    requests: number;
  }>;
}

export interface SubscriptionDetailsResponse {
  tier: 'free' | 'professional' | 'enterprise';
  status: 'active' | 'cancelled' | 'suspended';
  billingCycle: 'monthly' | 'annual';
  pricePerMonth: number; // in dollars
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  features: {
    dailyApiLimit: number;
    minuteApiLimit: number;
    historicalDataAccess: boolean;
    realTimeStreaming: boolean;
    customAlerts: boolean;
    prioritySupport: boolean;
    webhookSupport: boolean;
    bulkDownloads: boolean;
    slaGuarantee?: string; // "99.95%" for enterprise
  };
}

// Market Coverage Response (replacing debug endpoint for production)
export interface MarketCoverageResponse {
  markets: {
    total: number;
    active: number;
    regions: number;
    lastUpdated: string;
  };
  commodities: {
    total: number;
    categories: string[];
  };
  dataPoints: {
    total: number;
    today: number;
    thisWeek: number;
    averagePerDay: number;
  };
  coverage: {
    geographical: string[]; // ["Greater Accra", "Ashanti", "Northern"]
    marketTypes: string[]; // ["wholesale", "retail", "farmgate"]
  };
  dataQuality: {
    averageQualityScore: number; // 0-100
    verificationRate: number; // percentage
    freshnessScore: number; // how recent is the data
  };
}

// Customer Management System Types
export const insertCustomerProfileSchema = createInsertSchema(customerProfiles);
export type InsertCustomerProfile = z.infer<typeof insertCustomerProfileSchema>;
export type CustomerProfile = typeof customerProfiles.$inferSelect;

export const insertSalesAnalyticsSchema = createInsertSchema(salesAnalytics);
export type InsertSalesAnalytics = z.infer<typeof insertSalesAnalyticsSchema>;
export type SalesAnalytics = typeof salesAnalytics.$inferSelect;

// Multi-Item Sales Schema Extensions
export const saleItems = pgTable("sale_items", {
  id: serial("id").primaryKey(),
  ledgerEntryId: integer("ledger_entry_id").references(() => ledgerEntries.id, { onDelete: 'cascade' }).notNull(),
  productName: varchar("product_name", { length: 100 }).notNull(),
  quantity: integer("quantity").notNull().default(1),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_sale_items_ledger_entry").on(table.ledgerEntryId),
]);

export const insertSaleItemsSchema = createInsertSchema(saleItems);
export type InsertSaleItems = z.infer<typeof insertSaleItemsSchema>;
export type SaleItems = typeof saleItems.$inferSelect;

// Multi-Item Sale Creation Schema (for API)
export const multiItemSaleSchema = z.object({
  customerName: z.string().min(1, "Customer name is required"),
  customerPhone: z.string().optional(),
  paymentType: z.enum(['cash', 'mobile_money', 'credit']).default('mobile_money'),
  items: z.array(z.object({
    productName: z.string().min(1, "Product name is required"),
    quantity: z.number().min(1, "Quantity must be at least 1").default(1),
    unitPrice: z.number().min(0.01, "Unit price must be greater than 0"),
    totalPrice: z.number().min(0.01, "Total price must be greater than 0")
  })).min(1, "At least one item is required"),
  description: z.string().optional(),
  dueDate: z.string().optional(), // For credit sales
});

export type MultiItemSale = z.infer<typeof multiItemSaleSchema>;

export const insertPaymentTrackingSchema = createInsertSchema(paymentTracking);
export type InsertPaymentTracking = z.infer<typeof insertPaymentTrackingSchema>;
export type PaymentTracking = typeof paymentTracking.$inferSelect;

export const insertSmsCommsSchema = createInsertSchema(smsComms);
export type InsertSmsComms = z.infer<typeof insertSmsCommsSchema>;
export type SmsComms = typeof smsComms.$inferSelect;

// ===============================================
// PHASE 4: CUSTOMER INVITATION SYSTEM - VIRAL CUSTOMER ONBOARDING
// ===============================================

// Customer Invitation Status Enum
export const invitationStatusEnum = pgEnum('invitation_status', ['pending', 'used', 'expired']);

// Customer Invitations Table - For viral customer acquisition through reference codes
export const customerInvitations = pgTable("customer_invitations", {
  id: serial("id").primaryKey(),
  
  // Invitation Details
  invitationCode: varchar("invitation_code", { length: 12 }).unique().notNull(), // "INV240901A"
  referenceTransactionId: integer("reference_transaction_id").references(() => referenceTransactions.id, { onDelete: 'cascade' }),
  
  // Invitation Source (who sent the invitation)
  inviterId: integer("inviter_id").references(() => users.id, { onDelete: 'cascade' }).notNull(), // seller or existing customer
  inviterType: varchar("inviter_type", { length: 20 }).notNull(), // 'seller', 'customer'
  
  // Invitation Target (who is being invited)
  inviteePhone: varchar("invitee_phone", { length: 20 }).notNull(),
  inviteeName: varchar("invitee_name", { length: 100 }),
  
  // Invitation Details
  message: text("message"), // custom invitation message
  incentiveOffered: varchar("incentive_offered", { length: 100 }), // "10% discount", "free delivery"
  incentiveAmount: decimal("incentive_amount", { precision: 10, scale: 2 }), // monetary value of incentive
  
  // Status Tracking
  status: invitationStatusEnum("status").default('pending'),
  invitedAt: timestamp("invited_at").defaultNow(),
  usedAt: timestamp("used_at"),
  expiresAt: timestamp("expires_at"), // invitations can expire
  
  // Conversion Tracking
  convertedUserId: integer("converted_user_id").references(() => users.id), // if invitation was used successfully
  conversionValue: decimal("conversion_value", { precision: 10, scale: 2 }), // value of first purchase
  
  // Channel Tracking
  invitationChannel: varchar("invitation_channel", { length: 20 }).default('sms'), // 'sms', 'whatsapp', 'share_link'
  
  // Metadata
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`), // extra data like utm params, etc
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_customer_invitations_phone").on(table.inviteePhone),
  index("idx_customer_invitations_code").on(table.invitationCode),
  index("idx_customer_invitations_inviter").on(table.inviterId),
  index("idx_customer_invitations_status").on(table.status),
]);

// Customer Invitation Schema for validation
export const insertCustomerInvitationSchema = createInsertSchema(customerInvitations);
export type InsertCustomerInvitation = z.infer<typeof insertCustomerInvitationSchema>;
export type CustomerInvitation = typeof customerInvitations.$inferSelect;

// =====================================
// POS SYSTEM - PRODUCT CATALOG
// =====================================

// POS Product Categories - Separate from legacy categories for POS optimization
export const posProductCategoryEnum = pgEnum('pos_product_category', ['food', 'household', 'clothing', 'electronics', 'personal_care', 'other']);
export const posProductSyncStatusEnum = pgEnum('pos_product_sync_status', ['synced', 'pending', 'failed', 'conflict']);

// POS Product Catalog - Enhanced for multi-location, pricing tiers, offline sync
export const posProductCatalog = pgTable("pos_product_catalog", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Basic Product Information
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  category: posProductCategoryEnum("category").notNull().default('other'),
  sku: varchar("sku", { length: 50 }), // Optional SKU for inventory management
  barcode: varchar("barcode", { length: 100 }), // For barcode scanning (future POS feature)
  
  // Pricing Tiers - Ghana market cash vs credit pricing
  cashPrice: decimal("cash_price", { precision: 10, scale: 2 }).notNull(),
  creditPrice: decimal("credit_price", { precision: 10, scale: 2 }), // Higher price for credit sales
  unitOfMeasure: varchar("unit_of_measure", { length: 20 }).default('piece'), // kg, bag, piece, bunch
  
  // Product Attributes
  isActive: boolean("is_active").default(true),
  isPerishable: boolean("is_perishable").default(false), // For stock rotation alerts
  shelfLifeDays: integer("shelf_life_days"), // For perishable items
  
  // Visual & Audio
  imageUrl: text("image_url"),
  voiceDescriptionUrl: text("voice_description_url"), // Traditional market voice descriptions
  color: varchar("color", { length: 20 }), // For quick visual identification
  
  // Offline Sync & Versioning
  syncStatus: posProductSyncStatusEnum("sync_status").default('synced'),
  lastSyncedAt: timestamp("last_synced_at").defaultNow(),
  version: integer("version").default(1), // For conflict resolution
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_pos_products_seller").on(table.sellerId),
  index("idx_pos_products_category").on(table.category),
  index("idx_pos_products_active").on(table.isActive),
  index("idx_pos_products_sync").on(table.syncStatus),
]);

// POS Location Inventory - Multi-location inventory management
export const posLocationInventory = pgTable("pos_location_inventory", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").references(() => posProductCatalog.id, { onDelete: 'cascade' }).notNull(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Location Information
  locationId: varchar("location_id", { length: 50 }).notNull(), // References seller locations
  locationName: varchar("location_name", { length: 100 }).notNull(), // "Kejetia Market", "Circle Shop"
  
  // Inventory Management
  currentStock: integer("current_stock").default(0),
  lowStockThreshold: integer("low_stock_threshold").default(5),
  reorderPoint: integer("reorder_point").default(10),
  maxCapacity: integer("max_capacity"), // Maximum stock for this location
  
  // Location-Specific Pricing (overrides base pricing if set)
  locationCashPrice: decimal("location_cash_price", { precision: 10, scale: 2 }), // Location-specific cash price
  locationCreditPrice: decimal("location_credit_price", { precision: 10, scale: 2 }), // Location-specific credit price
  
  // Stock Tracking
  stockAlerts: jsonb("stock_alerts").default(sql`'[]'::jsonb`), // [{'type': 'low_stock', 'threshold': 5, 'notified': false}]
  lastStockUpdate: timestamp("last_stock_update").defaultNow(),
  stockMovements: jsonb("stock_movements").default(sql`'[]'::jsonb`), // Recent stock in/out for quick reference
  
  // Performance Analytics
  averageDailySales: decimal("average_daily_sales", { precision: 8, scale: 2 }).default('0'),
  lastSaleDate: timestamp("last_sale_date"),
  totalSoldThisMonth: integer("total_sold_this_month").default(0),
  
  // Offline Sync
  syncStatus: posProductSyncStatusEnum("sync_status").default('synced'),
  lastSyncedAt: timestamp("last_synced_at").defaultNow(),
  version: integer("version").default(1),
  
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_pos_inventory_product").on(table.productId),
  index("idx_pos_inventory_seller").on(table.sellerId),
  index("idx_pos_inventory_location").on(table.locationId),
  index("idx_pos_inventory_stock").on(table.currentStock),
  index("idx_pos_inventory_sync").on(table.syncStatus),
]);

// POS Quick Sale Presets - For rapid POS operations
export const posQuickSalePresets = pgTable("pos_quick_sale_presets", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  locationId: varchar("location_id", { length: 50 }).notNull(),
  
  // Preset Details
  presetName: varchar("preset_name", { length: 100 }).notNull(), // "Breakfast Combo", "Rice & Stew"
  description: text("description"),
  
  // Products & Pricing
  products: jsonb("products").notNull(), // [{productId: 1, quantity: 2, price: 5.00}, ...]
  totalCashPrice: decimal("total_cash_price", { precision: 10, scale: 2 }).notNull(),
  totalCreditPrice: decimal("total_credit_price", { precision: 10, scale: 2 }),
  
  // Quick Access
  sortOrder: integer("sort_order").default(0),
  color: varchar("color", { length: 20 }), // For visual identification
  icon: varchar("icon", { length: 50 }), // Icon name for UI
  
  // Usage Analytics
  timesUsed: integer("times_used").default(0),
  lastUsedAt: timestamp("last_used_at"),
  
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_pos_presets_seller").on(table.sellerId),
  index("idx_pos_presets_location").on(table.locationId),
  index("idx_pos_presets_active").on(table.isActive),
  index("idx_pos_presets_usage").on(table.timesUsed),
]);

// POS Sync Log - Track offline sync operations for debugging
export const posSyncLog = pgTable("pos_sync_log", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Sync Operation Details
  entityType: varchar("entity_type", { length: 50 }).notNull(), // 'product', 'inventory', 'preset'
  entityId: integer("entity_id").notNull(),
  operation: varchar("operation", { length: 20 }).notNull(), // 'create', 'update', 'delete'
  
  // Sync Status
  status: posProductSyncStatusEnum("status").notNull(),
  errorMessage: text("error_message"),
  conflictData: jsonb("conflict_data"), // Store conflict information for resolution
  
  // Timing
  attemptedAt: timestamp("attempted_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  retryCount: integer("retry_count").default(0),
  
  // Metadata
  deviceId: varchar("device_id", { length: 100 }), // Track which device made the sync
  syncBatchId: varchar("sync_batch_id", { length: 50 }), // Group related sync operations
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_pos_sync_seller").on(table.sellerId),
  index("idx_pos_sync_status").on(table.status),
  index("idx_pos_sync_entity").on(table.entityType, table.entityId),
  index("idx_pos_sync_attempted").on(table.attemptedAt),
]);

// =============================================
// RETAIL POS PRODUCT VARIANTS SYSTEM (PHASE 3)
// =============================================

// Variant attribute types for retail products
export const variantAttributeTypeEnum = pgEnum('variant_attribute_type', [
  'size',           // S, M, L, XL, 32, 34, 36, etc.
  'color',          // Red, Blue, Black, etc.
  'style',          // Classic, Modern, Traditional, etc.
  'material',       // Cotton, Silk, Leather, etc.
  'pattern',        // Solid, Striped, Floral, etc.
  'brand',          // Nike, Adidas, Local brands, etc.
  'model',          // iPhone 13, Samsung A54, etc.
  'capacity',       // 64GB, 128GB, 256GB, etc.
  'flavor',         // Vanilla, Chocolate, Strawberry, etc.
  'grade'           // Premium, Standard, Budget, etc.
]);

// Product variant attributes - flexible attribute system
export const posProductVariantAttributes = pgTable("pos_product_variant_attributes", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Attribute Definition
  attributeType: variantAttributeTypeEnum("attribute_type").notNull(),
  attributeName: varchar("attribute_name", { length: 100 }).notNull(), // "Size", "Color", "Style"
  attributeValue: varchar("attribute_value", { length: 100 }).notNull(), // "Large", "Red", "Classic"
  
  // Display Properties
  displayOrder: integer("display_order").default(0), // Order in UI
  colorHex: varchar("color_hex", { length: 7 }), // #FF0000 for color attributes
  icon: varchar("icon", { length: 50 }), // Icon name for visual representation
  
  // Business Rules
  isActive: boolean("is_active").default(true),
  isDefault: boolean("is_default").default(false), // Default option for this attribute type
  
  // Pricing Impact
  priceAdjustment: decimal("price_adjustment", { precision: 8, scale: 2 }).default('0'), // +/- price modifier
  priceAdjustmentType: varchar("price_adjustment_type", { length: 20 }).default('fixed'), // 'fixed' or 'percentage'
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_variant_attributes_seller").on(table.sellerId),
  index("idx_variant_attributes_type").on(table.attributeType),
  index("idx_variant_attributes_active").on(table.isActive),
  uniqueIndex("idx_variant_attributes_unique").on(table.sellerId, table.attributeType, table.attributeValue),
]);

// Product variants - specific combinations of attributes for products
export const posProductVariants = pgTable("pos_product_variants", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").references(() => posProductCatalog.id, { onDelete: 'cascade' }).notNull(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Variant Identification
  variantSku: varchar("variant_sku", { length: 100 }), // Unique SKU for this variant
  variantName: varchar("variant_name", { length: 200 }).notNull(), // "Red Large Classic"
  variantDescription: text("variant_description"), // Optional detailed description
  
  // Attribute Combination - Using JSONB for better performance and simplicity
  attributes: jsonb("attributes").notNull(), // {"size": "large", "color": "red", "style": "classic"}
  
  // Pricing Override (inherits from base product if not set)
  cashPrice: decimal("cash_price", { precision: 10, scale: 2 }), // Override base product cash price
  creditPrice: decimal("credit_price", { precision: 10, scale: 2 }), // Override base product credit price
  costPrice: decimal("cost_price", { precision: 10, scale: 2 }), // Purchase/wholesale cost for profit tracking
  
  // Visual & Physical Properties
  imageUrl: text("image_url"), // Variant-specific image
  barcode: varchar("barcode", { length: 100 }), // Variant-specific barcode
  weight: decimal("weight", { precision: 8, scale: 3 }), // For shipping calculations
  dimensions: jsonb("dimensions").default(sql`'{}'::jsonb`), // {"length": 10, "width": 5, "height": 3} in cm
  
  // Inventory Management
  currentStock: integer("current_stock").default(0),
  lowStockThreshold: integer("low_stock_threshold").default(5),
  reorderPoint: integer("reorder_point").default(10),
  
  // Business Rules
  isActive: boolean("is_active").default(true),
  isDefault: boolean("is_default").default(false), // Default variant for the product
  isFeatured: boolean("is_featured").default(false), // Featured in product listings
  
  // Sorting & Organization
  displayOrder: integer("display_order").default(0),
  popularity: integer("popularity").default(0), // Auto-updated based on sales
  
  // Analytics
  totalSold: integer("total_sold").default(0),
  totalRevenue: decimal("total_revenue", { precision: 12, scale: 2 }).default('0'),
  lastSaleDate: timestamp("last_sale_date"),
  
  // Sync Status
  syncStatus: posProductSyncStatusEnum("sync_status").default('synced'),
  lastSyncedAt: timestamp("last_synced_at").defaultNow(),
  version: integer("version").default(1),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_product_variants_product").on(table.productId),
  index("idx_product_variants_seller").on(table.sellerId),
  index("idx_product_variants_active").on(table.isActive),
  index("idx_product_variants_stock").on(table.currentStock),
  index("idx_product_variants_popularity").on(table.popularity),
  uniqueIndex("idx_product_variants_sku").on(table.sellerId, table.variantSku),
  // GIN index for JSONB attributes queries (e.g., WHERE attributes @> '{"size": "large"}')
  index("idx_product_variants_attributes_gin").on(table.attributes),
  // Unique constraint: one variant per product+attributes combination
  uniqueIndex("idx_product_variants_unique_attributes").on(table.productId, table.attributes),
]);

// NOTE: Removed posVariantAttributeMapping table - using JSONB attributes approach for better performance

// Variant pricing rules for bulk/wholesale customers
export const posVariantPricingTiers = pgTable("pos_variant_pricing_tiers", {
  id: serial("id").primaryKey(),
  variantId: integer("variant_id").references(() => posProductVariants.id, { onDelete: 'cascade' }).notNull(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Tier Definition
  tierName: varchar("tier_name", { length: 100 }).notNull(), // "Retail", "Wholesale", "VIP"
  minQuantity: integer("min_quantity").notNull(), // Minimum quantity for this tier
  maxQuantity: integer("max_quantity"), // Maximum quantity (optional)
  
  // Pricing
  tierCashPrice: decimal("tier_cash_price", { precision: 10, scale: 2 }).notNull(),
  tierCreditPrice: decimal("tier_credit_price", { precision: 10, scale: 2 }),
  discountPercentage: decimal("discount_percentage", { precision: 5, scale: 2 }), // Discount from base price
  
  // Customer Requirements
  customerType: varchar("customer_type", { length: 50 }), // "retail", "wholesale", "vip"
  requiresApproval: boolean("requires_approval").default(false), // Needs seller approval for this tier
  
  // Availability
  isActive: boolean("is_active").default(true),
  validFrom: timestamp("valid_from").defaultNow(),
  validUntil: timestamp("valid_until"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_pricing_tiers_variant").on(table.variantId),
  index("idx_pricing_tiers_seller").on(table.sellerId),
  index("idx_pricing_tiers_active").on(table.isActive),
  index("idx_pricing_tiers_quantity").on(table.minQuantity),
  // Unique constraints to prevent duplicate pricing tiers
  uniqueIndex("idx_pricing_tiers_unique_variant_quantity_customer").on(table.variantId, table.minQuantity, table.customerType),
]);

// POS Schema Types for validation
export const insertPosProductCatalogSchema = createInsertSchema(posProductCatalog);
export type InsertPosProductCatalog = z.infer<typeof insertPosProductCatalogSchema>;
export type PosProductCatalog = typeof posProductCatalog.$inferSelect;

export const insertPosLocationInventorySchema = createInsertSchema(posLocationInventory);
export type InsertPosLocationInventory = z.infer<typeof insertPosLocationInventorySchema>;
export type PosLocationInventory = typeof posLocationInventory.$inferSelect;

// Product Variants Schema Types
export const insertPosProductVariantAttributeSchema = createInsertSchema(posProductVariantAttributes);
export type InsertPosProductVariantAttribute = z.infer<typeof insertPosProductVariantAttributeSchema>;
export type PosProductVariantAttribute = typeof posProductVariantAttributes.$inferSelect;

export const insertPosProductVariantSchema = createInsertSchema(posProductVariants);
export type InsertPosProductVariant = z.infer<typeof insertPosProductVariantSchema>;
export type PosProductVariant = typeof posProductVariants.$inferSelect;

// NOTE: Removed posVariantAttributeMapping types - using JSONB attributes approach

export const insertPosVariantPricingTierSchema = createInsertSchema(posVariantPricingTiers);
export type InsertPosVariantPricingTier = z.infer<typeof insertPosVariantPricingTierSchema>;
export type PosVariantPricingTier = typeof posVariantPricingTiers.$inferSelect;

export const insertPosQuickSalePresetsSchema = createInsertSchema(posQuickSalePresets);
export type InsertPosQuickSalePresets = z.infer<typeof insertPosQuickSalePresetsSchema>;
export type PosQuickSalePresets = typeof posQuickSalePresets.$inferSelect;

// ===== SPRINT 1: MOBILE MONEY & SMS TABLES =====

// Mobile Money Payment Transactions table - separate from legacy transactions
export const momoPayments = pgTable("momo_payments", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  
  // Core payment details
  orderId: varchar("order_id", { length: 20 }).references(() => queueOrders.id, { onDelete: 'cascade' }),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  buyerId: integer("buyer_id").references(() => users.id, { onDelete: 'cascade' }),
  
  // Transaction specifics
  type: transactionTypeEnum("type").notNull(),
  status: transactionStatusEnum("status").default('pending'), // Uses proper enum for type safety
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default('GHS'),
  
  // Payment provider details
  paymentProvider: paymentProviderEnum("payment_provider"),
  providerTransactionId: varchar("provider_transaction_id", { length: 100 }),
  providerReference: varchar("provider_reference", { length: 100 }),
  providerResponse: jsonb("provider_response").default(sql`'{}'::jsonb`),
  
  // Ghana mobile money specifics
  momoPhone: varchar("momo_phone", { length: 20 }), // Normalized Ghana format
  momoNetwork: varchar("momo_network", { length: 20 }), // MTN, Vodafone, AirtelTigo
  
  // Processing metadata
  initiatedAt: timestamp("initiated_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  failureReason: text("failure_reason"),
  retryCount: integer("retry_count").default(0),
  
  // Idempotency and security
  idempotencyKey: varchar("idempotency_key", { length: 100 }).unique(),
  webhookVerified: boolean("webhook_verified").default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_momo_payments_order").on(table.orderId),
  index("idx_momo_payments_seller").on(table.sellerId),
  index("idx_momo_payments_status").on(table.status),
  index("idx_momo_payments_provider").on(table.paymentProvider),
  index("idx_momo_payments_created").on(table.createdAt),
]);

// SMS notifications table for receipts and alerts  
export const smsNotifications = pgTable("sms_notifications", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  
  // Recipient details
  recipientPhone: varchar("recipient_phone", { length: 20 }).notNull(), // Normalized Ghana format
  recipientName: varchar("recipient_name", { length: 100 }),
  
  // Message details
  messageBody: text("message_body").notNull(),
  language: varchar("language", { length: 5 }).default('en'), // en, tw, ga
  template: varchar("template", { length: 50 }), // order_receipt, payment_confirmation
  
  // Context
  orderId: varchar("order_id", { length: 20 }).references(() => queueOrders.id, { onDelete: 'set null' }),
  transactionId: varchar("transaction_id", { length: 36 }).references(() => momoPayments.id, { onDelete: 'set null' }),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }),
  
  // Delivery tracking
  status: notificationStatusEnum("status").default('queued'),
  channel: notificationChannelEnum("channel").default('sms'),
  providerMessageId: varchar("provider_message_id", { length: 100 }),
  providerResponse: jsonb("provider_response").default(sql`'{}'::jsonb`),
  
  // Processing
  sentAt: timestamp("sent_at"),
  deliveredAt: timestamp("delivered_at"),
  failureReason: text("failure_reason"),
  retryCount: integer("retry_count").default(0),
  maxRetries: integer("max_retries").default(3),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_sms_notifications_phone").on(table.recipientPhone),
  index("idx_sms_notifications_status").on(table.status),
  index("idx_sms_notifications_order").on(table.orderId),
  index("idx_sms_notifications_seller").on(table.sellerId),
  index("idx_sms_notifications_created").on(table.createdAt),
]);

// System events for analytics and trigger processing
export const systemEvents = pgTable("system_events", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  
  // Event details
  eventType: eventTypeEnum("event_type").notNull(),
  entityType: varchar("entity_type", { length: 50 }).notNull(), // order, transaction, user
  entityId: varchar("entity_id", { length: 50 }).notNull(),
  
  // Context
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }),
  buyerId: integer("buyer_id").references(() => users.id, { onDelete: 'cascade' }),
  orderId: varchar("order_id", { length: 20 }).references(() => queueOrders.id, { onDelete: 'set null' }),
  transactionId: varchar("transaction_id", { length: 36 }).references(() => momoPayments.id, { onDelete: 'set null' }),
  
  // Event payload
  eventData: jsonb("event_data").notNull().default(sql`'{}'::jsonb`),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
  
  // Processing
  processed: boolean("processed").default(false),
  processedAt: timestamp("processed_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_system_events_type").on(table.eventType),
  index("idx_system_events_entity").on(table.entityType, table.entityId),
  index("idx_system_events_seller").on(table.sellerId),
  index("idx_system_events_order").on(table.orderId),
  index("idx_system_events_processed").on(table.processed),
  index("idx_system_events_created").on(table.createdAt),
]);

// =============================================
// RETAIL POS SUBSCRIPTION SYSTEM (PHASE 3)
// =============================================

// Retail feature access levels for subscription tiers
export const retailFeatureEnum = pgEnum('retail_feature', [
  'product_variants',     // Size, color, style variants
  'bulk_pricing',         // Wholesale customer tiers
  'advanced_inventory',   // Stock tracking, reorder points
  'multi_location',       // Multi-store inventory sync
  'analytics_advanced',   // Business intelligence reports
  'api_access',          // Integration capabilities
  'priority_support'     // Premium customer support
]);

// Seller business categories that indicate retail potential
export const businessCategoryEnum = pgEnum('business_category', [
  'clothing',           // Strong retail potential - variants, sizes
  'electronics',        // High retail potential - models, warranties
  'household_goods',    // Medium retail potential - bulk sales
  'cosmetics',         // High retail potential - variants, brands
  'shoes',             // Strong retail potential - sizes, styles
  'jewelry',           // Medium retail potential - materials, styles
  'books_stationery',  // Low retail potential - simple inventory
  'auto_parts',        // High retail potential - models, compatibility
  'textiles',          // Strong retail potential - colors, patterns
  'hardware',          // Medium retail potential - bulk sales
  'food_packaged',     // Low retail potential - expiry focused
  'general_goods'      // Variable potential - depends on mix
]);

// Retail POS subscriptions for sellers
export const retailPosSubscriptions = pgTable("retail_pos_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Subscription Details
  tier: subscriptionTierEnum("tier").notNull(), // basic, professional, enterprise, custom
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date").notNull(),
  isActive: boolean("is_active").default(true),
  autoRenew: boolean("auto_renew").default(true),
  
  // Business Profile Analysis
  primaryCategory: businessCategoryEnum("primary_category").notNull(),
  secondaryCategories: jsonb("secondary_categories").default(sql`'[]'::jsonb`), // ["clothing", "accessories"]
  averageOrderValue: decimal("average_order_value", { precision: 10, scale: 2 }),
  monthlyTransactions: integer("monthly_transactions"),
  inventoryComplexity: varchar("inventory_complexity", { length: 20 }).default('low'), // low, medium, high
  
  // Feature Access Configuration
  enabledFeatures: jsonb("enabled_features").default(sql`'[]'::jsonb`), // Array of retailFeatureEnum values
  featureLimits: jsonb("feature_limits").default(sql`'{}'::jsonb`), // {"product_variants": 50, "bulk_pricing_tiers": 3}
  
  // Billing
  monthlyPrice: decimal("monthly_price", { precision: 8, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default('GHS'),
  paymentMethod: varchar("payment_method", { length: 50 }).default('mobile_money'),
  lastPaymentDate: timestamp("last_payment_date"),
  nextBillingDate: timestamp("next_billing_date").notNull(),
  
  // Analytics
  featureUsageData: jsonb("feature_usage_data").default(sql`'{}'::jsonb`), // Track which features are actually used
  businessGrowthMetrics: jsonb("business_growth_metrics").default(sql`'{}'::jsonb`),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_retail_subscriptions_seller").on(table.sellerId),
  index("idx_retail_subscriptions_tier").on(table.tier),
  index("idx_retail_subscriptions_category").on(table.primaryCategory),
  index("idx_retail_subscriptions_active").on(table.isActive),
]);

// Feature usage tracking for retail POS
export const retailFeatureUsage = pgTable("retail_feature_usage", {
  id: serial("id").primaryKey(),
  subscriptionId: varchar("subscription_id").references(() => retailPosSubscriptions.id, { onDelete: 'cascade' }).notNull(),
  feature: retailFeatureEnum("feature").notNull(),
  
  // Usage Metrics
  usageDate: timestamp("usage_date").defaultNow(),
  actionCount: integer("action_count").default(1), // Number of times feature used today
  dataVolume: integer("data_volume").default(0), // Items processed, variants created, etc.
  
  // Context
  deviceType: varchar("device_type", { length: 20 }).default('mobile'), // mobile, tablet, desktop
  locationId: varchar("location_id", { length: 100 }), // Which store/location
  
}, (table) => [
  index("idx_retail_usage_subscription_date").on(table.subscriptionId, table.usageDate),
  index("idx_retail_usage_feature").on(table.feature),
]);

// Retail POS Transactions - For proper retail transaction history
export const posTransactions = pgTable("pos_transactions", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  customerName: varchar("customer_name", { length: 200 }),
  customerPhone: varchar("customer_phone", { length: 20 }),
  
  // Transaction items - store as JSON array for simplicity
  items: jsonb("items").notNull(), // Array of {productId, name, sku, category, quantity, unitPrice, totalPrice}
  
  // Financial details
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).notNull(),
  amountPaid: decimal("amount_paid", { precision: 12, scale: 2 }).notNull(),
  outstandingAmount: decimal("outstanding_amount", { precision: 12, scale: 2 }).default('0'),
  
  // Payment and status
  paymentMethod: posPaymentMethodEnum("payment_method").notNull(),
  status: posTransactionStatusEnum("status").default('completed'),
  
  // Optional tracking
  channel: varchar("channel", { length: 50 }), // "pos", "online", "phone", etc.
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_pos_transactions_seller").on(table.sellerId),
  index("idx_pos_transactions_date").on(table.createdAt),
  index("idx_pos_transactions_status").on(table.status),
  index("idx_pos_transactions_payment_method").on(table.paymentMethod),
  index("idx_pos_transactions_customer_phone").on(table.customerPhone),
]);

// Business intelligence predictions for subscription recommendations
export const retailBusinessInsights = pgTable("retail_business_insights", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Automated Analysis
  recommendedTier: subscriptionTierEnum("recommended_tier").notNull(),
  confidenceScore: decimal("confidence_score", { precision: 3, scale: 2 }).notNull(), // 0.00 to 1.00
  analysisDate: timestamp("analysis_date").defaultNow(),
  
  // Key Indicators
  inventorySize: integer("inventory_size"), // Number of unique products
  variantDensity: decimal("variant_density", { precision: 4, scale: 2 }), // Avg variants per product
  customerSegments: integer("customer_segments"), // Retail vs wholesale mix
  digitalMaturity: varchar("digital_maturity", { length: 20 }), // low, medium, high
  
  // Growth Potential
  growthTrajectory: varchar("growth_trajectory", { length: 20 }), // declining, stable, growing, rapid
  retailPotentialScore: decimal("retail_potential_score", { precision: 3, scale: 2 }), // 0.00 to 1.00
  
  // Recommendations
  suggestedFeatures: jsonb("suggested_features").default(sql`'[]'::jsonb`), // Features to enable
  upgradeReasons: jsonb("upgrade_reasons").default(sql`'[]'::jsonb`), // Why they should upgrade
  estimatedBenefit: jsonb("estimated_benefit").default(sql`'{}'::jsonb`), // Expected improvements
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_retail_insights_seller").on(table.sellerId),
  index("idx_retail_insights_recommended_tier").on(table.recommendedTier),
  index("idx_retail_insights_analysis_date").on(table.analysisDate),
]);

// Schema exports for Sprint 1 tables
export const insertMomoPaymentSchema = createInsertSchema(momoPayments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMomoPayment = z.infer<typeof insertMomoPaymentSchema>;
export type SelectMomoPayment = typeof momoPayments.$inferSelect;

export const insertSmsNotificationSchema = createInsertSchema(smsNotifications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertSmsNotification = z.infer<typeof insertSmsNotificationSchema>;
export type SelectSmsNotification = typeof smsNotifications.$inferSelect;

export const insertSystemEventSchema = createInsertSchema(systemEvents).omit({
  id: true,
  createdAt: true,
});
export type InsertSystemEvent = z.infer<typeof insertSystemEventSchema>;
export type SelectSystemEvent = typeof systemEvents.$inferSelect;

// Retail POS Subscription Schema Exports
export const insertRetailPosSubscriptionSchema = createInsertSchema(retailPosSubscriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertRetailPosSubscription = z.infer<typeof insertRetailPosSubscriptionSchema>;
export type SelectRetailPosSubscription = typeof retailPosSubscriptions.$inferSelect;

export const insertRetailFeatureUsageSchema = createInsertSchema(retailFeatureUsage).omit({
  id: true,
});
export type InsertRetailFeatureUsage = z.infer<typeof insertRetailFeatureUsageSchema>;
export type SelectRetailFeatureUsage = typeof retailFeatureUsage.$inferSelect;

export const insertRetailBusinessInsightSchema = createInsertSchema(retailBusinessInsights).omit({
  id: true,
  createdAt: true,
});
export type InsertRetailBusinessInsight = z.infer<typeof insertRetailBusinessInsightSchema>;
export type SelectRetailBusinessInsight = typeof retailBusinessInsights.$inferSelect;


// POS Transaction Schema Exports  
export const insertPosTransactionSchema = createInsertSchema(posTransactions).omit({
  id: true,
  createdAt: true,
});
export type InsertPosTransaction = z.infer<typeof insertPosTransactionSchema>;
export type SelectPosTransaction = typeof posTransactions.$inferSelect;

// Unified Customer Profile Schema Exports
export const insertUnifiedCustomerProfileSchema = createInsertSchema(unifiedCustomerProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertUnifiedCustomerProfile = z.infer<typeof insertUnifiedCustomerProfileSchema>;
export type SelectUnifiedCustomerProfile = typeof unifiedCustomerProfiles.$inferSelect;

export const insertCustomerPhoneNumberSchema = createInsertSchema(customerPhoneNumbers).omit({
  id: true,
  createdAt: true,
});
export type InsertCustomerPhoneNumber = z.infer<typeof insertCustomerPhoneNumberSchema>;
export type SelectCustomerPhoneNumber = typeof customerPhoneNumbers.$inferSelect;

export const insertUnifiedCreditProfileSchema = createInsertSchema(unifiedCreditProfiles).omit({
  updatedAt: true,
});
export type InsertUnifiedCreditProfile = z.infer<typeof insertUnifiedCreditProfileSchema>;
export type SelectUnifiedCreditProfile = typeof unifiedCreditProfiles.$inferSelect;

export const insertCustomerProfileUnifiedLinkSchema = createInsertSchema(customerProfileUnifiedLinks).omit({
  id: true,
  createdAt: true,
});
export type InsertCustomerProfileUnifiedLink = z.infer<typeof insertCustomerProfileUnifiedLinkSchema>;
export type SelectCustomerProfileUnifiedLink = typeof customerProfileUnifiedLinks.$inferSelect;

// ==================================================================================
// ADMIN COMMAND CENTER SCHEMA EXPORTS - 100% SYSTEM COVERAGE
// ==================================================================================

// System Capabilities Registry
export const insertSystemCapabilitySchema = createInsertSchema(systemCapabilities).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertSystemCapability = z.infer<typeof insertSystemCapabilitySchema>;
export type SelectSystemCapability = typeof systemCapabilities.$inferSelect;

// Feature Definition and Bundling
export const insertSystemFeatureSchema = createInsertSchema(systemFeatures).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertSystemFeature = z.infer<typeof insertSystemFeatureSchema>;
export type SelectSystemFeature = typeof systemFeatures.$inferSelect;

// Subscription Plans
export const insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertSubscriptionPlan = z.infer<typeof insertSubscriptionPlanSchema>;
export type SelectSubscriptionPlan = typeof subscriptionPlans.$inferSelect;

// Tenant Entitlements
export const insertTenantEntitlementSchema = createInsertSchema(tenantEntitlements).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertTenantEntitlement = z.infer<typeof insertTenantEntitlementSchema>;
export type SelectTenantEntitlement = typeof tenantEntitlements.$inferSelect;

// User Permission Sets
export const insertUserPermissionSetSchema = createInsertSchema(userPermissionSets).omit({
  id: true,
  createdAt: true,
});
export type InsertUserPermissionSet = z.infer<typeof insertUserPermissionSetSchema>;
export type SelectUserPermissionSet = typeof userPermissionSets.$inferSelect;

// Usage Meters
export const insertUsageMeterSchema = createInsertSchema(usageMeters).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertUsageMeter = z.infer<typeof insertUsageMeterSchema>;
export type SelectUsageMeter = typeof usageMeters.$inferSelect;

// Admin Audit Log
export const insertAdminAuditLogSchema = createInsertSchema(adminAuditLog).omit({
  id: true,
  createdAt: true,
});
export type InsertAdminAuditLog = z.infer<typeof insertAdminAuditLogSchema>;
export type SelectAdminAuditLog = typeof adminAuditLog.$inferSelect;

// ==================================================================================
// REFERENCE CAMPAIGNS & PROMOTIONS SCHEMA EXPORTS
// ==================================================================================

// Reference Campaigns
export const insertReferenceCampaignSchema = createInsertSchema(referenceCampaigns).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertReferenceCampaign = z.infer<typeof insertReferenceCampaignSchema>;
export type SelectReferenceCampaign = typeof referenceCampaigns.$inferSelect;

// Campaign Executions
export const insertCampaignExecutionSchema = createInsertSchema(campaignExecutions).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertCampaignExecution = z.infer<typeof insertCampaignExecutionSchema>;
export type SelectCampaignExecution = typeof campaignExecutions.$inferSelect;

// Campaign Channel Metrics
export const insertCampaignChannelMetricSchema = createInsertSchema(campaignChannelMetrics).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCampaignChannelMetric = z.infer<typeof insertCampaignChannelMetricSchema>;
export type SelectCampaignChannelMetric = typeof campaignChannelMetrics.$inferSelect;

// Campaign Analytics - moved to after table definition to avoid forward reference

// ==================================================================================
// MULTI-CHANNEL OPERATIONS CENTER SCHEMA EXPORTS
// ==================================================================================

// Message Templates
export const insertMessageTemplateSchema = createInsertSchema(messageTemplates).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertMessageTemplate = z.infer<typeof insertMessageTemplateSchema>;
export type SelectMessageTemplate = typeof messageTemplates.$inferSelect;

// Messaging Campaigns
export const insertMessagingCampaignSchema = createInsertSchema(messagingCampaigns).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertMessagingCampaign = z.infer<typeof insertMessagingCampaignSchema>;
export type SelectMessagingCampaign = typeof messagingCampaigns.$inferSelect;

// Messaging Providers
export const insertMessagingProviderSchema = createInsertSchema(messagingProviders).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertMessagingProvider = z.infer<typeof insertMessagingProviderSchema>;
export type SelectMessagingProvider = typeof messagingProviders.$inferSelect;

// DND List
export const insertDndListSchema = createInsertSchema(dndList).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDndList = z.infer<typeof insertDndListSchema>;
export type SelectDndList = typeof dndList.$inferSelect;

// Message Delivery Logs
export const insertMessageDeliveryLogSchema = createInsertSchema(messageDeliveryLogs).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertMessageDeliveryLog = z.infer<typeof insertMessageDeliveryLogSchema>;
export type SelectMessageDeliveryLog = typeof messageDeliveryLogs.$inferSelect;

// Channel Performance Metrics
export const insertChannelPerformanceMetricSchema = createInsertSchema(channelPerformanceMetrics).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertChannelPerformanceMetric = z.infer<typeof insertChannelPerformanceMetricSchema>;
export type SelectChannelPerformanceMetric = typeof channelPerformanceMetrics.$inferSelect;

// ==================================================================================
// FATIMA AI MARKET INTELLIGENCE PUBLISHING CONTROL
// Comprehensive admin console for AI-powered market intelligence publishing
// ==================================================================================

// Fatima AI Publishing Control Enums
export const fatimaDatasetStatusEnum = pgEnum('fatima_dataset_status', ['pending_review', 'approved', 'rejected', 'published', 'archived']);
export const fatimaDatasetTypeEnum = pgEnum('fatima_dataset_type', ['price_intelligence', 'market_analysis', 'trend_forecast', 'cultural_insights', 'supply_chain', 'weather_intelligence']);
export const fatimaDataQualityEnum = pgEnum('fatima_data_quality', ['high', 'medium', 'low', 'unverified']);
export const fatimaPublicationStatusEnum = pgEnum('fatima_publication_status', ['draft', 'review', 'approved', 'published', 'withdrawn']);
export const fatimaApiAccessLevelEnum = pgEnum('fatima_api_access_level', ['public', 'authenticated', 'premium', 'enterprise', 'government']);
export const fatimaContentTypeEnum = pgEnum('fatima_content_type', ['api_response', 'web_content', 'mobile_widget', 'export_data', 'intelligence_report']);
export const fatimaQualityMetricTypeEnum = pgEnum('fatima_quality_metric_type', ['accuracy', 'confidence', 'relevance', 'freshness', 'user_satisfaction']);
export const fatimaFeatureToggleEnum = pgEnum('fatima_feature_toggle', ['enabled', 'disabled', 'beta', 'maintenance']);

// Fatima AI Datasets - Store AI-generated datasets awaiting approval
export const fatimaDatasets = pgTable("fatima_datasets", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  datasetType: fatimaDatasetTypeEnum("dataset_type").notNull(),
  status: fatimaDatasetStatusEnum("status").default('pending_review').notNull(),
  qualityScore: integer("quality_score").default(0), // 0-100
  dataQuality: fatimaDataQualityEnum("data_quality").default('unverified'),
  
  // Dataset Content and Metadata
  dataPayload: jsonb("data_payload").notNull(), // The actual dataset
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`), // Schema, sources, generation parameters
  validationResults: jsonb("validation_results").default(sql`'{}'::jsonb`), // Quality checks, anomaly detection
  
  // Source and Generation Info
  generatedBy: varchar("generated_by", { length: 50 }).default('fatima_ai'), // AI system identifier
  sourceDataPoints: integer("source_data_points").default(0),
  geographicScope: text("geographic_scope"), // "Ghana", "Greater Accra", "Northern Region"
  timeRange: varchar("time_range", { length: 50 }), // "30d", "7d", "1y"
  
  // Approval Workflow
  reviewedBy: integer("reviewed_by").references(() => users.id),
  reviewNotes: text("review_notes"),
  approvedBy: integer("approved_by").references(() => users.id),
  approvalNotes: text("approval_notes"),
  
  // Version Control
  version: varchar("version", { length: 20 }).default('1.0.0'),
  parentDatasetId: integer("parent_dataset_id"),
  
  // Publishing Info
  publishedAt: timestamp("published_at"),
  expiresAt: timestamp("expires_at"),
  
  // Audit Trail
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Fatima AI Publications - Approved content for public release
export const fatimaPublications = pgTable("fatima_publications", {
  id: serial("id").primaryKey(),
  datasetId: integer("dataset_id").references(() => fatimaDatasets.id).notNull(),
  
  // Publication Details
  title: varchar("title", { length: 255 }).notNull(),
  summary: text("summary"),
  contentType: fatimaContentTypeEnum("content_type").notNull(),
  status: fatimaPublicationStatusEnum("status").default('draft').notNull(),
  
  // Access Control
  accessLevel: fatimaApiAccessLevelEnum("access_level").default('public').notNull(),
  allowedTenants: text("allowed_tenants").array(), // Specific tenant IDs if restricted
  allowedRegions: text("allowed_regions").array(), // Geographic restrictions
  
  // Publication Content
  publishedContent: jsonb("published_content").notNull(), // Formatted for public consumption
  apiEndpoints: text("api_endpoints").array(), // Available API paths
  webPageUrl: varchar("web_page_url", { length: 500 }), // Public website URL
  
  // Formatting and Presentation
  publicFormat: jsonb("public_format").default(sql`'{}'::jsonb`), // How data should be displayed publicly
  mobileFriendly: boolean("mobile_friendly").default(true),
  embedOptions: jsonb("embed_options").default(sql`'{}'::jsonb`), // Widget embed configurations
  
  // Analytics and Engagement
  viewCount: integer("view_count").default(0),
  downloadCount: integer("download_count").default(0),
  apiCallCount: integer("api_call_count").default(0),
  lastAccessedAt: timestamp("last_accessed_at"),
  
  // Publishing Workflow
  publishedBy: integer("published_by").references(() => users.id).notNull(),
  publishedAt: timestamp("published_at"),
  lastModifiedBy: integer("last_modified_by").references(() => users.id),
  
  // Content Management
  featuredOrder: integer("featured_order"), // For homepage/featured content ordering
  tags: text("tags").array(), // Searchable tags
  categories: text("categories").array(), // Content categorization
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Fatima AI API Endpoints - API access control and management
export const fatimaApiEndpoints = pgTable("fatima_api_endpoints", {
  id: serial("id").primaryKey(),
  publicationId: integer("publication_id").references(() => fatimaPublications.id),
  
  // Endpoint Configuration
  path: varchar("path", { length: 255 }).notNull().unique(), // /api/fatima/price-intelligence
  method: varchar("method", { length: 10 }).default('GET').notNull(),
  description: text("description"),
  accessLevel: fatimaApiAccessLevelEnum("access_level").default('public').notNull(),
  
  // Rate Limiting and Quotas
  rateLimitPerMinute: integer("rate_limit_per_minute").default(60),
  rateLimitPerHour: integer("rate_limit_per_hour").default(1000),
  rateLimitPerDay: integer("rate_limit_per_day").default(10000),
  quotaPerMonth: integer("quota_per_month"), // Premium/Enterprise limits
  
  // Access Control
  requiresAuthentication: boolean("requires_authentication").default(false),
  requiresApiKey: boolean("requires_api_key").default(false),
  allowedOrigins: text("allowed_origins").array(), // CORS settings
  ipWhitelist: text("ip_whitelist").array(),
  ipBlacklist: text("ip_blacklist").array(),
  
  // Response Configuration
  responseFormat: varchar("response_format", { length: 20 }).default('json'), // json, xml, csv
  cacheTimeout: integer("cache_timeout").default(300), // seconds
  cachePolicy: varchar("cache_policy", { length: 20 }).default('5m'), // Cache policy for UI display
  maxResponseSize: integer("max_response_size").default(1048576), // bytes (1MB default)
  
  // Usage Analytics
  totalCalls: integer("total_calls").default(0),
  totalRequests: integer("total_requests").default(0), // Total requests for UI display
  lastCalled: timestamp("last_called"),
  avgResponseTime: integer("avg_response_time"), // milliseconds
  errorRate: decimal("error_rate", { precision: 5, scale: 4 }).default('0.0000'), // 0.0000-1.0000
  successRate: decimal("success_rate", { precision: 5, scale: 2 }).default('100.00'), // Success rate percentage
  
  // Status and Health
  isActive: boolean("is_active").default(true),
  healthCheckUrl: varchar("health_check_url", { length: 500 }),
  lastHealthCheck: timestamp("last_health_check"),
  
  // Versioning
  version: varchar("version", { length: 10 }).default('v1'),
  deprecatedAt: timestamp("deprecated_at"),
  retiredAt: timestamp("retired_at"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Fatima AI Quality Metrics - Response accuracy, confidence tracking
export const fatimaQualityMetrics = pgTable("fatima_quality_metrics", {
  id: serial("id").primaryKey(),
  datasetId: integer("dataset_id").references(() => fatimaDatasets.id),
  publicationId: integer("publication_id").references(() => fatimaPublications.id),
  endpointId: integer("endpoint_id").references(() => fatimaApiEndpoints.id),
  
  // Metric Details
  metricType: fatimaQualityMetricTypeEnum("metric_type").notNull(),
  metricValue: decimal("metric_value", { precision: 8, scale: 4 }).notNull(), // 0.0000-100.0000
  measurementPeriod: varchar("measurement_period", { length: 20 }).notNull(), // "1h", "24h", "7d", "30d"
  
  // Context and Dimensions
  geographic_scope: varchar("geographic_scope", { length: 100 }),
  product_category: varchar("product_category", { length: 100 }),
  user_segment: varchar("user_segment", { length: 50 }), // "buyers", "sellers", "government"
  
  // Sample Information
  sampleSize: integer("sample_size").default(0),
  confidenceInterval: decimal("confidence_interval", { precision: 5, scale: 4 }), // 0.0000-1.0000
  standardDeviation: decimal("standard_deviation", { precision: 8, scale: 4 }),
  
  // Comparative Analysis
  previousValue: decimal("previous_value", { precision: 8, scale: 4 }),
  changePercent: decimal("change_percent", { precision: 6, scale: 2 }), // -999.99 to +999.99
  benchmarkValue: decimal("benchmark_value", { precision: 8, scale: 4 }),
  
  // Quality Indicators
  dataFreshness: integer("data_freshness"), // minutes since data was updated
  sourceCredibility: decimal("source_credibility", { precision: 3, scale: 2 }), // 0.00-1.00
  algorithmVersion: varchar("algorithm_version", { length: 20 }),
  
  // Feedback Integration
  userFeedbackScore: decimal("user_feedback_score", { precision: 3, scale: 2 }), // 0.00-5.00
  userFeedbackCount: integer("user_feedback_count").default(0),
  expertValidationScore: decimal("expert_validation_score", { precision: 3, scale: 2 }),
  
  // Metadata
  calculatedBy: varchar("calculated_by", { length: 50 }).default('system'),
  calculatedAt: timestamp("calculated_at").notNull(),
  validUntil: timestamp("valid_until"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Fatima AI Content Settings - Public website feature toggles
export const fatimaContentSettings = pgTable("fatima_content_settings", {
  id: serial("id").primaryKey(),
  
  // Feature Toggle Configuration
  featureName: varchar("feature_name", { length: 100 }).notNull().unique(),
  displayName: varchar("display_name", { length: 150 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 50 }), // "api", "website", "mobile", "analytics"
  
  // Toggle Status
  status: fatimaFeatureToggleEnum("status").default('enabled').notNull(),
  
  // Scope and Targeting
  globalEnabled: boolean("global_enabled").default(true),
  tenantWhitelist: text("tenant_whitelist").array(), // Specific tenants only
  regionWhitelist: text("region_whitelist").array(), // Geographic restrictions
  userSegmentWhitelist: text("user_segment_whitelist").array(), // User type restrictions
  targetAudience: varchar("target_audience", { length: 100 }).default('All Users'), // Target audience for UI display
  
  // Rollout Configuration
  rolloutPercentage: integer("rollout_percentage").default(100), // 0-100
  rolloutStartDate: timestamp("rollout_start_date"),
  rolloutEndDate: timestamp("rollout_end_date"),
  
  // Content Configuration
  configurationPayload: jsonb("configuration_payload").default(sql`'{}'::jsonb`), // Feature-specific config
  defaultValues: jsonb("default_values").default(sql`'{}'::jsonb`), // Default settings when feature is off
  
  // A/B Testing Support
  experimentId: varchar("experiment_id", { length: 50 }),
  experimentVariant: varchar("experiment_variant", { length: 20 }),
  controlGroup: boolean("control_group").default(false),
  
  // Usage Analytics
  toggleCount: integer("toggle_count").default(0),
  lastToggled: timestamp("last_toggled"),
  usageCount: integer("usage_count").default(0),
  lastUsed: timestamp("last_used"),
  
  // Management
  managedBy: integer("managed_by").references(() => users.id).notNull(),
  lastModifiedBy: integer("last_modified_by").references(() => users.id),
  
  // Dependencies
  dependsOn: text("depends_on").array(), // Other feature names this depends on
  incompatibleWith: text("incompatible_with").array(), // Features that conflict
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Performance optimization indexes moved to end of file

// ==================================================================================
// PAYMENTS & SETTLEMENTS ADMIN GOVERNANCE SYSTEM
// ==================================================================================

// Payments Admin Configuration Enums
export const reconciliationStatusEnum = pgEnum('reconciliation_status', ['pending', 'matched', 'unmatched', 'disputed', 'resolved']);
export const settlementStatusEnum = pgEnum('settlement_status', ['pending', 'processing', 'completed', 'failed', 'cancelled']);
export const payoutStatusEnum = pgEnum('payout_status', ['queued', 'processing', 'completed', 'failed', 'cancelled', 'held']);
export const payoutTypeEnum = pgEnum('payout_type', ['ambassador_commission', 'seller_earnings', 'referral_bonus', 'performance_bonus', 'manual_adjustment']);
export const feeTypeEnum = pgEnum('fee_type', ['transaction_fee', 'service_fee', 'provider_fee', 'settlement_fee', 'currency_conversion']);
export const auditActionTypeEnum = pgEnum('audit_action_type', ['payment_approved', 'payout_created', 'fee_updated', 'reconciliation_completed', 'settlement_processed', 'dispute_resolved']);
export const providerHealthStatusEnum = pgEnum('provider_health_status', ['healthy', 'degraded', 'critical', 'down']);

// Payments Admin Settings - Central configuration for payment administration
export const paymentsAdminSettings = pgTable("payments_admin_settings", {
  id: serial("id").primaryKey(),
  
  // Configuration categories
  configCategory: varchar("config_category", { length: 50 }).notNull(), // 'reconciliation', 'payouts', 'fees', 'settlements'
  configKey: varchar("config_key", { length: 100 }).notNull(),
  configValue: text("config_value").notNull(),
  description: text("description"),
  
  // Validation and limits
  validationRules: jsonb("validation_rules").default(sql`'{}'::jsonb`), // JSON schema for validation
  defaultValue: text("default_value"),
  minValue: decimal("min_value", { precision: 15, scale: 4 }),
  maxValue: decimal("max_value", { precision: 15, scale: 4 }),
  
  // Approval workflow
  requiresApproval: boolean("requires_approval").default(false),
  approvedBy: integer("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  
  // Lifecycle
  isActive: boolean("is_active").default(true),
  effectiveFrom: timestamp("effective_from").defaultNow(),
  effectiveUntil: timestamp("effective_until"),
  
  // Metadata
  updatedBy: integer("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  uniqueIndex("idx_payments_admin_config_unique").on(table.configCategory, table.configKey),
  index("idx_payments_admin_category").on(table.configCategory),
  index("idx_payments_admin_active").on(table.isActive),
]);

// MoMo Reconciliation - Settlement tracking and matching
export const momoReconciliation = pgTable("momo_reconciliation", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  
  // Settlement information
  settlementDate: date("settlement_date").notNull(),
  provider: paymentProviderEnum("provider").notNull(),
  settlementReference: varchar("settlement_reference", { length: 100 }),
  
  // Financial details
  totalAmount: decimal("total_amount", { precision: 15, scale: 4 }).notNull(),
  totalTransactions: integer("total_transactions").notNull(),
  totalFees: decimal("total_fees", { precision: 15, scale: 4 }).default('0'),
  netAmount: decimal("net_amount", { precision: 15, scale: 4 }).notNull(),
  currency: varchar("currency", { length: 3 }).default('GHS'),
  
  // Reconciliation status
  status: reconciliationStatusEnum("status").default('pending'),
  matchedTransactions: integer("matched_transactions").default(0),
  unmatchedTransactions: integer("unmatched_transactions").default(0),
  disputedTransactions: integer("disputed_transactions").default(0),
  
  // Variance analysis
  amountVariance: decimal("amount_variance", { precision: 15, scale: 4 }).default('0'),
  countVariance: integer("count_variance").default(0),
  varianceReasons: jsonb("variance_reasons").default(sql`'[]'::jsonb`),
  
  // Processing details
  reconciliationStarted: timestamp("reconciliation_started"),
  reconciliationCompleted: timestamp("reconciliation_completed"),
  reconciledBy: integer("reconciled_by").references(() => users.id),
  
  // File tracking
  settlementFileUrl: varchar("settlement_file_url", { length: 500 }),
  settlementFileHash: varchar("settlement_file_hash", { length: 64 }),
  processedFileRows: integer("processed_file_rows"),
  
  // Metadata
  notes: text("notes"),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_momo_reconciliation_date").on(table.settlementDate),
  index("idx_momo_reconciliation_provider").on(table.provider),
  index("idx_momo_reconciliation_status").on(table.status),
  uniqueIndex("idx_momo_reconciliation_unique").on(table.provider, table.settlementDate, table.settlementReference),
]);

// Payout Administration - Ambassador and seller payout management
export const payoutAdministration = pgTable("payout_administration", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  
  // Recipient details
  recipientId: integer("recipient_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  recipientType: userRoleEnum("recipient_type").notNull(), // 'ambassador', 'seller', 'partner'
  recipientPhone: varchar("recipient_phone", { length: 20 }).notNull(),
  recipientName: varchar("recipient_name", { length: 200 }).notNull(),
  
  // Payout details
  payoutType: payoutTypeEnum("payout_type").notNull(),
  amount: decimal("amount", { precision: 15, scale: 4 }).notNull(),
  currency: varchar("currency", { length: 3 }).default('GHS'),
  description: text("description"),
  
  // Payment processing
  status: payoutStatusEnum("status").default('queued'),
  provider: paymentProviderEnum("provider"),
  providerTransactionId: varchar("provider_transaction_id", { length: 100 }),
  providerReference: varchar("provider_reference", { length: 100 }),
  
  // Fee breakdown
  grossAmount: decimal("gross_amount", { precision: 15, scale: 4 }),
  feeAmount: decimal("fee_amount", { precision: 15, scale: 4 }).default('0'),
  netAmount: decimal("net_amount", { precision: 15, scale: 4 }),
  
  // Scheduling
  scheduledAt: timestamp("scheduled_at"),
  processedAt: timestamp("processed_at"),
  completedAt: timestamp("completed_at"),
  
  // Approval workflow
  requiresApproval: boolean("requires_approval").default(true),
  approvedBy: integer("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  approvalNotes: text("approval_notes"),
  
  // Retry logic
  attemptCount: integer("attempt_count").default(0),
  maxAttempts: integer("max_attempts").default(3),
  lastAttemptAt: timestamp("last_attempt_at"),
  failureReason: text("failure_reason"),
  
  // Transaction linking
  relatedTransactions: jsonb("related_transactions").default(sql`'[]'::jsonb`), // Array of transaction IDs
  settlementBatch: varchar("settlement_batch", { length: 50 }),
  
  // Metadata
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_payout_recipient").on(table.recipientId),
  index("idx_payout_status").on(table.status),
  index("idx_payout_type").on(table.payoutType),
  index("idx_payout_scheduled").on(table.scheduledAt),
  index("idx_payout_provider").on(table.provider),
]);

// Fee Schedule Management - Transaction fee administration
export const feeScheduleManagement = pgTable("fee_schedule_management", {
  id: serial("id").primaryKey(),
  
  // Fee identification
  feeName: varchar("fee_name", { length: 100 }).notNull(),
  feeType: feeTypeEnum("fee_type").notNull(),
  description: text("description"),
  
  // Applicability
  provider: paymentProviderEnum("provider"),
  transactionType: varchar("transaction_type", { length: 50 }), // 'payment', 'payout', 'refund'
  userRole: userRoleEnum("user_role"), // Fee applies to which user type
  
  // Fee calculation
  calculationMethod: varchar("calculation_method", { length: 20 }).notNull(), // 'percentage', 'fixed', 'tiered'
  percentageRate: decimal("percentage_rate", { precision: 8, scale: 6 }), // e.g., 0.025 for 2.5%
  fixedAmount: decimal("fixed_amount", { precision: 10, scale: 4 }),
  
  // Tiered structure
  tierStructure: jsonb("tier_structure").default(sql`'[]'::jsonb`), // Array of tier definitions
  minimumFee: decimal("minimum_fee", { precision: 10, scale: 4 }),
  maximumFee: decimal("maximum_fee", { precision: 10, scale: 4 }),
  
  // Transaction amount thresholds
  minTransactionAmount: decimal("min_transaction_amount", { precision: 15, scale: 4 }),
  maxTransactionAmount: decimal("max_transaction_amount", { precision: 15, scale: 4 }),
  
  // Currency and localization
  currency: varchar("currency", { length: 3 }).default('GHS'),
  region: varchar("region", { length: 20 }).default('ghana'),
  
  // Approval and lifecycle
  status: varchar("status", { length: 20 }).default('draft'), // 'draft', 'active', 'scheduled', 'archived'
  requiresApproval: boolean("requires_approval").default(true),
  approvedBy: integer("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  
  // Effective dates
  effectiveFrom: timestamp("effective_from"),
  effectiveUntil: timestamp("effective_until"),
  
  // Priority for overlapping rules
  priority: integer("priority").default(100),
  
  // Metadata
  tags: jsonb("tags").default(sql`'[]'::jsonb`), // For categorization
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_fee_schedule_type").on(table.feeType),
  index("idx_fee_schedule_provider").on(table.provider),
  index("idx_fee_schedule_status").on(table.status),
  index("idx_fee_schedule_effective").on(table.effectiveFrom, table.effectiveUntil),
  index("idx_fee_schedule_priority").on(table.priority),
]);

// Payments Audit Logs - Admin activity tracking
export const paymentsAuditLogs = pgTable("payments_audit_logs", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  
  // Actor information
  adminUserId: integer("admin_user_id").references(() => users.id, { onDelete: 'set null' }),
  adminEmail: varchar("admin_email", { length: 255 }),
  adminRole: varchar("admin_role", { length: 50 }),
  sessionId: varchar("session_id", { length: 100 }),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  
  // Action details
  actionType: auditActionTypeEnum("action_type").notNull(),
  actionDescription: text("action_description").notNull(),
  resourceType: varchar("resource_type", { length: 50 }).notNull(), // 'payment', 'payout', 'fee_schedule', 'reconciliation'
  resourceId: varchar("resource_id", { length: 100 }),
  
  // Change tracking
  oldValues: jsonb("old_values").default(sql`'{}'::jsonb`),
  newValues: jsonb("new_values").default(sql`'{}'::jsonb`),
  changedFields: jsonb("changed_fields").default(sql`'[]'::jsonb`),
  
  // Financial impact
  financialImpact: decimal("financial_impact", { precision: 15, scale: 4 }),
  currency: varchar("currency", { length: 3 }).default('GHS'),
  affectedTransactions: integer("affected_transactions"),
  
  // Context
  requestMethod: varchar("request_method", { length: 10 }),
  requestPath: varchar("request_path", { length: 500 }),
  requestPayload: jsonb("request_payload").default(sql`'{}'::jsonb`),
  responseStatus: integer("response_status"),
  
  // Risk assessment
  riskLevel: varchar("risk_level", { length: 20 }).default('low'), // 'low', 'medium', 'high', 'critical'
  requiresReview: boolean("requires_review").default(false),
  reviewedBy: integer("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  reviewNotes: text("review_notes"),
  
  // Metadata
  tags: jsonb("tags").default(sql`'[]'::jsonb`),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
  timestamp: timestamp("timestamp").defaultNow(),
}, (table) => [
  index("idx_payments_audit_admin").on(table.adminUserId),
  index("idx_payments_audit_action").on(table.actionType),
  index("idx_payments_audit_resource").on(table.resourceType, table.resourceId),
  index("idx_payments_audit_timestamp").on(table.timestamp),
  index("idx_payments_audit_risk").on(table.riskLevel),
  index("idx_payments_audit_review").on(table.requiresReview),
]);

// Provider Performance Monitoring - Real-time provider health tracking
export const providerPerformanceMetrics = pgTable("provider_performance_metrics", {
  id: serial("id").primaryKey(),
  
  // Provider identification
  provider: paymentProviderEnum("provider").notNull(),
  metricType: varchar("metric_type", { length: 50 }).notNull(), // 'success_rate', 'response_time', 'downtime', 'error_rate'
  
  // Time window
  timeWindow: varchar("time_window", { length: 20 }).notNull(), // '1h', '24h', '7d', '30d'
  windowStart: timestamp("window_start").notNull(),
  windowEnd: timestamp("window_end").notNull(),
  
  // Metrics
  value: decimal("value", { precision: 15, scale: 6 }).notNull(),
  unit: varchar("unit", { length: 20 }), // 'percentage', 'milliseconds', 'count'
  threshold: decimal("threshold", { precision: 15, scale: 6 }),
  isHealthy: boolean("is_healthy").default(true),
  
  // Context
  totalTransactions: integer("total_transactions"),
  successfulTransactions: integer("successful_transactions"),
  failedTransactions: integer("failed_transactions"),
  averageAmount: decimal("average_amount", { precision: 15, scale: 4 }),
  
  // Metadata
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_provider_metrics_provider").on(table.provider),
  index("idx_provider_metrics_type").on(table.metricType),
  index("idx_provider_metrics_window").on(table.windowStart, table.windowEnd),
  index("idx_provider_metrics_health").on(table.isHealthy),
  uniqueIndex("idx_provider_metrics_unique").on(table.provider, table.metricType, table.timeWindow, table.windowStart),
]);

// ==================================================================================
// FATIMA AI PUBLISHING CONTROL SCHEMA EXPORTS
// ==================================================================================

// Fatima AI Datasets
export const insertFatimaDatasetSchema = createInsertSchema(fatimaDatasets).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertFatimaDataset = z.infer<typeof insertFatimaDatasetSchema>;
export type SelectFatimaDataset = typeof fatimaDatasets.$inferSelect;

// Fatima AI Publications
export const insertFatimaPublicationSchema = createInsertSchema(fatimaPublications).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertFatimaPublication = z.infer<typeof insertFatimaPublicationSchema>;
export type SelectFatimaPublication = typeof fatimaPublications.$inferSelect;

// Fatima AI API Endpoints
export const insertFatimaApiEndpointSchema = createInsertSchema(fatimaApiEndpoints).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertFatimaApiEndpoint = z.infer<typeof insertFatimaApiEndpointSchema>;
export type SelectFatimaApiEndpoint = typeof fatimaApiEndpoints.$inferSelect;

// Fatima AI Quality Metrics
export const insertFatimaQualityMetricSchema = createInsertSchema(fatimaQualityMetrics).omit({
  createdAt: true,
});
export type InsertFatimaQualityMetric = z.infer<typeof insertFatimaQualityMetricSchema>;
export type SelectFatimaQualityMetric = typeof fatimaQualityMetrics.$inferSelect;

// Fatima AI Content Settings
export const insertFatimaContentSettingSchema = createInsertSchema(fatimaContentSettings).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertFatimaContentSetting = z.infer<typeof insertFatimaContentSettingSchema>;
export type SelectFatimaContentSetting = typeof fatimaContentSettings.$inferSelect;

// New Admin Table Types
export type SellerKYCReview = typeof sellerKYCReviews.$inferSelect;
export type InsertSellerKYCReview = typeof sellerKYCReviews.$inferInsert;
export type SellerRegistryUpgradeReview = typeof sellerRegistryUpgradeReviews.$inferSelect;
export type InsertSellerRegistryUpgradeReview = typeof sellerRegistryUpgradeReviews.$inferInsert;
export type GhanaCardDocument = typeof ghanaCardDocuments.$inferSelect;
export type InsertGhanaCardDocument = typeof ghanaCardDocuments.$inferInsert;
export type AmbassadorAssignment = typeof ambassadorAssignments.$inferSelect;
export type InsertAmbassadorAssignment = typeof ambassadorAssignments.$inferInsert;
export type SellerRegistryAdminLog = typeof sellerRegistryAdminLogs.$inferSelect;
export type InsertSellerRegistryAdminLog = typeof sellerRegistryAdminLogs.$inferInsert;

// ==================================================================================  
// DATA INGESTION & QUALITY GOVERNANCE ADMIN SCHEMA EXPORTS
// ==================================================================================

// Data Ingestion Admin Settings
export const insertDataIngestionAdminSettingsSchema = createInsertSchema(dataIngestionAdminSettings).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertDataIngestionAdminSettings = z.infer<typeof insertDataIngestionAdminSettingsSchema>;
export type SelectDataIngestionAdminSettings = typeof dataIngestionAdminSettings.$inferSelect;

// Quality Control Reviews
export const insertQualityControlReviewsSchema = createInsertSchema(qualityControlReviews).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertQualityControlReviews = z.infer<typeof insertQualityControlReviewsSchema>;
export type SelectQualityControlReviews = typeof qualityControlReviews.$inferSelect;

// API Key Administration
export const insertApiKeyAdministrationSchema = createInsertSchema(apiKeyAdministration).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertApiKeyAdministration = z.infer<typeof insertApiKeyAdministrationSchema>;
export type SelectApiKeyAdministration = typeof apiKeyAdministration.$inferSelect;

// Source Validation Rules
export const insertSourceValidationRulesSchema = createInsertSchema(sourceValidationRules).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertSourceValidationRules = z.infer<typeof insertSourceValidationRulesSchema>;
export type SelectSourceValidationRules = typeof sourceValidationRules.$inferSelect;

// Ingestion Audit Logs
export const insertIngestionAuditLogsSchema = createInsertSchema(ingestionAuditLogs).omit({
  createdAt: true,
});
export type InsertIngestionAuditLogs = z.infer<typeof insertIngestionAuditLogsSchema>;
export type SelectIngestionAuditLogs = typeof ingestionAuditLogs.$inferSelect;

// ==================================================================================
// COVERAGE VALIDATION ADMIN GOVERNANCE SCHEMA EXPORTS
// ==================================================================================

// Coverage Validation Admin Settings
export const insertCoverageValidationAdminSettingsSchema = createInsertSchema(coverageValidationAdminSettings).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertCoverageValidationAdminSettings = z.infer<typeof insertCoverageValidationAdminSettingsSchema>;
export type SelectCoverageValidationAdminSettings = typeof coverageValidationAdminSettings.$inferSelect;

// System Coverage Analysis
export const insertSystemCoverageAnalysisSchema = createInsertSchema(systemCoverageAnalysis).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertSystemCoverageAnalysis = z.infer<typeof insertSystemCoverageAnalysisSchema>;
export type SelectSystemCoverageAnalysis = typeof systemCoverageAnalysis.$inferSelect;

// Automated Validation Configuration
export const insertAutomatedValidationConfigurationSchema = createInsertSchema(automatedValidationConfiguration).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertAutomatedValidationConfiguration = z.infer<typeof insertAutomatedValidationConfigurationSchema>;
export type SelectAutomatedValidationConfiguration = typeof automatedValidationConfiguration.$inferSelect;

// CI Check Administration
export const insertCiCheckAdministrationSchema = createInsertSchema(ciCheckAdministration).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertCiCheckAdministration = z.infer<typeof insertCiCheckAdministrationSchema>;
export type SelectCiCheckAdministration = typeof ciCheckAdministration.$inferSelect;

// Quality Assurance Governance
export const insertQualityAssuranceGovernanceSchema = createInsertSchema(qualityAssuranceGovernance).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertQualityAssuranceGovernance = z.infer<typeof insertQualityAssuranceGovernanceSchema>;
export type SelectQualityAssuranceGovernance = typeof qualityAssuranceGovernance.$inferSelect;

// Coverage Validation Audit Logs
export const insertCoverageValidationAuditLogsSchema = createInsertSchema(coverageValidationAuditLogs).omit({
  createdAt: true,
});
export type InsertCoverageValidationAuditLogs = z.infer<typeof insertCoverageValidationAuditLogsSchema>;
export type SelectCoverageValidationAuditLogs = typeof coverageValidationAuditLogs.$inferSelect;

// ==================================================================================
// PAYMENTS & SETTLEMENTS ADMIN GOVERNANCE SCHEMA EXPORTS
// ==================================================================================

// Payments Admin Settings
export const insertPaymentsAdminSettingsSchema = createInsertSchema(paymentsAdminSettings).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertPaymentsAdminSettings = z.infer<typeof insertPaymentsAdminSettingsSchema>;
export type SelectPaymentsAdminSettings = typeof paymentsAdminSettings.$inferSelect;

// MoMo Reconciliation
export const insertMomoReconciliationSchema = createInsertSchema(momoReconciliation).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMomoReconciliation = z.infer<typeof insertMomoReconciliationSchema>;
export type SelectMomoReconciliation = typeof momoReconciliation.$inferSelect;

// Payout Administration
export const insertPayoutAdministrationSchema = createInsertSchema(payoutAdministration).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPayoutAdministration = z.infer<typeof insertPayoutAdministrationSchema>;
export type SelectPayoutAdministration = typeof payoutAdministration.$inferSelect;

// Fee Schedule Management
export const insertFeeScheduleManagementSchema = createInsertSchema(feeScheduleManagement).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertFeeScheduleManagement = z.infer<typeof insertFeeScheduleManagementSchema>;
export type SelectFeeScheduleManagement = typeof feeScheduleManagement.$inferSelect;

// Payments Audit Logs
export const insertPaymentsAuditLogsSchema = createInsertSchema(paymentsAuditLogs).omit({
  id: true,
  timestamp: true,
});
export type InsertPaymentsAuditLogs = z.infer<typeof insertPaymentsAuditLogsSchema>;
export type SelectPaymentsAuditLogs = typeof paymentsAuditLogs.$inferSelect;

// Provider Performance Metrics
export const insertProviderPerformanceMetricsSchema = createInsertSchema(providerPerformanceMetrics).omit({
  createdAt: true,
});
export type InsertProviderPerformanceMetrics = z.infer<typeof insertProviderPerformanceMetricsSchema>;
export type SelectProviderPerformanceMetrics = typeof providerPerformanceMetrics.$inferSelect;

// ==================================================================================
// MOBILE APP RELEASE MANAGEMENT ADMIN GOVERNANCE
// ==================================================================================

// Mobile App Admin Settings
export const mobileAppAdminSettings = pgTable("mobile_app_admin_settings", {
  id: serial("id").primaryKey(),
  settingKey: varchar("setting_key", { length: 100 }).unique().notNull(),
  settingValue: text("setting_value").notNull(),
  platform: mobileAppPlatformEnum("platform").default('all'),
  description: text("description"),
  isGlobalOverride: boolean("is_global_override").default(false),
  updatedBy: integer("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_mobile_admin_settings_key").on(table.settingKey),
  index("idx_mobile_admin_settings_platform").on(table.platform),
]);

// Feature Flag Management
export const featureFlagManagement = pgTable("feature_flag_management", {
  id: serial("id").primaryKey(),
  flagKey: varchar("flag_key", { length: 100 }).unique().notNull(),
  flagName: varchar("flag_name", { length: 200 }).notNull(),
  description: text("description"),
  status: featureFlagStatusEnum("status").default('draft'),
  rolloutType: featureFlagRolloutTypeEnum("rollout_type").default('immediate'),
  rolloutPercentage: integer("rollout_percentage").default(0),
  targetPlatforms: jsonb("target_platforms").default(sql`'["all"]'::jsonb`),
  targetVersions: jsonb("target_versions").default(sql`'[]'::jsonb`),
  targetUserSegments: jsonb("target_user_segments").default(sql`'[]'::jsonb`),
  targetRegions: jsonb("target_regions").default(sql`'[]'::jsonb`),
  rolloutStartDate: timestamp("rollout_start_date"),
  rolloutEndDate: timestamp("rollout_end_date"),
  emergencyStop: boolean("emergency_stop").default(false),
  createdBy: integer("created_by").references(() => users.id),
  updatedBy: integer("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_feature_flag_key").on(table.flagKey),
  index("idx_feature_flag_status").on(table.status),
  index("idx_feature_flag_rollout_type").on(table.rolloutType),
]);

// App Release Management
export const appReleaseManagement = pgTable("app_release_management", {
  id: serial("id").primaryKey(),
  releaseVersion: varchar("release_version", { length: 50 }).notNull(),
  releaseName: varchar("release_name", { length: 200 }).notNull(),
  platform: mobileAppPlatformEnum("platform").notNull(),
  channel: appReleaseChannelEnum("channel").default('development'),
  status: appReleaseStatusEnum("status").default('draft'),
  buildNumber: varchar("build_number", { length: 50 }),
  releaseNotes: text("release_notes"),
  forceUpdate: boolean("force_update").default(false),
  minimumSupportedVersion: varchar("minimum_supported_version", { length: 50 }),
  rolloutPercentage: integer("rollout_percentage").default(0),
  rolloutRegions: jsonb("rollout_regions").default(sql`'[]'::jsonb`),
  emergencyRollback: boolean("emergency_rollback").default(false),
  appStoreUrls: jsonb("app_store_urls").default(sql`'{}'::jsonb`),
  testingChecklist: jsonb("testing_checklist").default(sql`'[]'::jsonb`),
  approvedBy: integer("approved_by").references(() => users.id),
  releasedBy: integer("released_by").references(() => users.id),
  releaseDate: timestamp("release_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_app_release_version").on(table.releaseVersion),
  index("idx_app_release_platform").on(table.platform),
  index("idx_app_release_channel").on(table.channel),
  index("idx_app_release_status").on(table.status),
]);

// Remote Config Administration
export const remoteConfigAdministration = pgTable("remote_config_administration", {
  id: serial("id").primaryKey(),
  configKey: varchar("config_key", { length: 100 }).notNull(),
  configValue: text("config_value").notNull(),
  configType: mobileConfigTypeEnum("config_type").default('string'),
  scope: mobileConfigScopeEnum("scope").default('global'),
  platform: mobileAppPlatformEnum("platform").default('all'),
  minAppVersion: varchar("min_app_version", { length: 50 }),
  maxAppVersion: varchar("max_app_version", { length: 50 }),
  userSegments: jsonb("user_segments").default(sql`'[]'::jsonb`),
  regions: jsonb("regions").default(sql`'[]'::jsonb`),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  validationSchema: jsonb("validation_schema").default(sql`'{}'::jsonb`),
  defaultValue: text("default_value"),
  lastValidated: timestamp("last_validated"),
  updatedBy: integer("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_remote_config_key").on(table.configKey),
  index("idx_remote_config_scope").on(table.scope),
  index("idx_remote_config_platform").on(table.platform),
  index("idx_remote_config_active").on(table.isActive),
]);

// Mobile App Audit Logs
export const mobileAppAuditLogs = pgTable("mobile_app_audit_logs", {
  id: serial("id").primaryKey(),
  action: mobileAppAuditActionEnum("action").notNull(),
  resourceType: varchar("resource_type", { length: 50 }).notNull(), // 'feature_flag', 'app_release', 'remote_config'
  resourceId: varchar("resource_id", { length: 100 }).notNull(),
  resourceName: varchar("resource_name", { length: 200 }),
  adminUserId: integer("admin_user_id").references(() => users.id),
  adminUserEmail: varchar("admin_user_email", { length: 100 }),
  changeDetails: jsonb("change_details").default(sql`'{}'::jsonb`),
  previousValue: jsonb("previous_value").default(sql`'{}'::jsonb`),
  newValue: jsonb("new_value").default(sql`'{}'::jsonb`),
  platform: mobileAppPlatformEnum("platform"),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  severity: auditSeverityEnum("severity").default('medium'),
  timestamp: timestamp("timestamp").defaultNow(),
}, (table) => [
  index("idx_mobile_audit_action").on(table.action),
  index("idx_mobile_audit_resource").on(table.resourceType, table.resourceId),
  index("idx_mobile_audit_admin").on(table.adminUserId),
  index("idx_mobile_audit_timestamp").on(table.timestamp),
]);

// Emergency Controls
export const mobileAppEmergencyControls = pgTable("mobile_app_emergency_controls", {
  id: serial("id").primaryKey(),
  controlType: emergencyControlTypeEnum("control_type").notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  message: text("message"),
  isActive: boolean("is_active").default(false),
  platform: mobileAppPlatformEnum("platform").default('all'),
  affectedVersions: jsonb("affected_versions").default(sql`'[]'::jsonb`),
  targetRegions: jsonb("target_regions").default(sql`'[]'::jsonb`),
  forceUpdateUrl: varchar("force_update_url", { length: 500 }),
  maintenanceStartTime: timestamp("maintenance_start_time"),
  maintenanceEndTime: timestamp("maintenance_end_time"),
  activatedBy: integer("activated_by").references(() => users.id),
  deactivatedBy: integer("deactivated_by").references(() => users.id),
  activatedAt: timestamp("activated_at"),
  deactivatedAt: timestamp("deactivated_at"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_emergency_control_type").on(table.controlType),
  index("idx_emergency_control_active").on(table.isActive),
  index("idx_emergency_control_platform").on(table.platform),
]);

// ==================================================================================
// MOBILE APP ADMIN GOVERNANCE SCHEMA EXPORTS
// ==================================================================================

// Mobile App Admin Settings
export const insertMobileAppAdminSettingsSchema = createInsertSchema(mobileAppAdminSettings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMobileAppAdminSettings = z.infer<typeof insertMobileAppAdminSettingsSchema>;
export type SelectMobileAppAdminSettings = typeof mobileAppAdminSettings.$inferSelect;

// Feature Flag Management
export const insertFeatureFlagManagementSchema = createInsertSchema(featureFlagManagement).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertFeatureFlagManagement = z.infer<typeof insertFeatureFlagManagementSchema>;
export type SelectFeatureFlagManagement = typeof featureFlagManagement.$inferSelect;

// App Release Management
export const insertAppReleaseManagementSchema = createInsertSchema(appReleaseManagement).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertAppReleaseManagement = z.infer<typeof insertAppReleaseManagementSchema>;
export type SelectAppReleaseManagement = typeof appReleaseManagement.$inferSelect;

// Remote Config Administration
export const insertRemoteConfigAdministrationSchema = createInsertSchema(remoteConfigAdministration).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertRemoteConfigAdministration = z.infer<typeof insertRemoteConfigAdministrationSchema>;
export type SelectRemoteConfigAdministration = typeof remoteConfigAdministration.$inferSelect;

// Mobile App Audit Logs
export const insertMobileAppAuditLogsSchema = createInsertSchema(mobileAppAuditLogs).omit({
  id: true,
  timestamp: true,
});
export type InsertMobileAppAuditLogs = z.infer<typeof insertMobileAppAuditLogsSchema>;
export type SelectMobileAppAuditLogs = typeof mobileAppAuditLogs.$inferSelect;

// Emergency Controls
export const insertMobileAppEmergencyControlsSchema = createInsertSchema(mobileAppEmergencyControls).omit({
  id: true,
  createdAt: true,
});
export type InsertMobileAppEmergencyControls = z.infer<typeof insertMobileAppEmergencyControlsSchema>;
export type SelectMobileAppEmergencyControls = typeof mobileAppEmergencyControls.$inferSelect;

// ==================================================================================
// ENTERPRISE ADMIN GOVERNANCE LAYER - ADMIN CONSOLE TABLES
// ==================================================================================

// Admin-specific enums for enterprise console management
export const enterpriseAdminRoleEnum = pgEnum('enterprise_admin_role', [
  'super_admin', 'enterprise_admin', 'billing_admin', 'support_admin', 'audit_viewer'
]);

export const webhookStatusEnum = pgEnum('webhook_status', [
  'active', 'paused', 'failed', 'disabled'
]);

export const rateLimitingPolicyEnum = pgEnum('rate_limiting_policy', [
  'strict', 'flexible', 'burst_allowed', 'custom'
]);

export const billingStatusEnum = pgEnum('billing_status', [
  'active', 'past_due', 'suspended', 'cancelled', 'trial'
]);

export const adminActionTypeEnum = pgEnum('admin_action_type', [
  'api_key_created', 'api_key_revoked', 'rate_limit_updated', 'billing_updated',
  'webhook_configured', 'organization_suspended', 'user_permissions_modified'
]);

// Enterprise API Administration Settings
export const enterpriseApiAdminSettings = pgTable("enterprise_api_admin_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id, { onDelete: 'cascade' }).notNull(),
  
  // API Configuration
  maxApiKeys: integer("max_api_keys").default(5),
  allowKeyRotation: boolean("allow_key_rotation").default(true),
  keyExpirationDays: integer("key_expiration_days").default(365),
  requireIpWhitelisting: boolean("require_ip_whitelisting").default(false),
  
  // Advanced Settings
  enableWebhooks: boolean("enable_webhooks").default(true),
  enableAnalytics: boolean("enable_analytics").default(true),
  enableAuditLogs: boolean("enable_audit_logs").default(true),
  dataRetentionPolicy: integer("data_retention_policy").default(90), // days
  
  // Compliance
  requireMfa: boolean("require_mfa").default(false),
  allowDataExport: boolean("allow_data_export").default(false),
  gdprCompliant: boolean("gdpr_compliant").default(true),
  
  lastModifiedBy: varchar("last_modified_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_api_admin_settings_org").on(table.organizationId),
]);

// Usage Metering Administration for Billing Integration
export const usageMeteringAdministration = pgTable("usage_metering_administration", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id, { onDelete: 'cascade' }).notNull(),
  
  // Billing Configuration
  billingStatus: billingStatusEnum("billing_status").default('active').notNull(),
  subscriptionPlan: subscriptionTierEnum("subscription_plan").notNull(),
  billingCycle: varchar("billing_cycle", { length: 20 }).default('monthly'), // monthly, annual
  
  // Usage Limits
  monthlyApiLimit: integer("monthly_api_limit").default(10000),
  dailyApiLimit: integer("daily_api_limit").default(1000),
  requestsPerMinute: integer("requests_per_minute").default(60),
  
  // Current Usage
  currentMonthUsage: integer("current_month_usage").default(0),
  currentDayUsage: integer("current_day_usage").default(0),
  lastUsageReset: timestamp("last_usage_reset").defaultNow(),
  
  // Billing Integration (Ghana Mobile Money)
  // Stripe fields removed - using MTN Mobile Money and Vodafone Cash instead
  billingEmail: varchar("billing_email"),
  
  // Overrides
  allowOverage: boolean("allow_overage").default(false),
  overageRate: decimal("overage_rate", { precision: 10, scale: 4 }), // cost per extra request
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_usage_metering_org").on(table.organizationId),
  index("idx_usage_metering_billing_status").on(table.billingStatus),
]);

// Webhook Management and Monitoring
export const webhookManagement = pgTable("webhook_management", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id, { onDelete: 'cascade' }).notNull(),
  
  // Webhook Configuration
  webhookUrl: varchar("webhook_url", { length: 500 }).notNull(),
  webhookSecret: varchar("webhook_secret", { length: 100 }),
  eventTypes: text("event_types").array(), // ['price_alert', 'data_export_ready', 'api_limit_reached']
  status: webhookStatusEnum("status").default('active').notNull(),
  
  // Delivery Settings
  maxRetries: integer("max_retries").default(3),
  retryBackoffSeconds: integer("retry_backoff_seconds").default(60),
  timeoutSeconds: integer("timeout_seconds").default(30),
  
  // Monitoring
  totalDeliveries: integer("total_deliveries").default(0),
  successfulDeliveries: integer("successful_deliveries").default(0),
  failedDeliveries: integer("failed_deliveries").default(0),
  lastDeliveryAt: timestamp("last_delivery_at"),
  lastSuccessAt: timestamp("last_success_at"),
  lastFailureAt: timestamp("last_failure_at"),
  lastFailureReason: text("last_failure_reason"),
  
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_webhook_org_status").on(table.organizationId, table.status),
  index("idx_webhook_last_delivery").on(table.lastDeliveryAt),
]);

// Rate Limiting Configuration per Organization
export const rateLimitingConfiguration = pgTable("rate_limiting_configuration", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id, { onDelete: 'cascade' }).notNull(),
  
  // Rate Limiting Policies
  policy: rateLimitingPolicyEnum("policy").default('flexible').notNull(),
  requestsPerSecond: integer("requests_per_second").default(10),
  requestsPerMinute: integer("requests_per_minute").default(60),
  requestsPerHour: integer("requests_per_hour").default(1000),
  
  // Burst Configuration
  allowBursts: boolean("allow_bursts").default(true),
  burstCapacity: integer("burst_capacity").default(100),
  burstRefillRate: integer("burst_refill_rate").default(10), // per minute
  
  // Custom Rules
  customRules: jsonb("custom_rules").default(sql`'[]'::jsonb`), // Custom rate limiting rules
  ipWhitelist: text("ip_whitelist").array(), // Whitelisted IPs
  ipBlacklist: text("ip_blacklist").array(), // Blacklisted IPs
  
  // Monitoring
  currentRequests: integer("current_requests").default(0),
  throttledRequests: integer("throttled_requests").default(0),
  lastThrottleAt: timestamp("last_throttle_at"),
  
  // Configuration Management
  isActive: boolean("is_active").default(true),
  lastModifiedBy: varchar("last_modified_by"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_rate_limit_org").on(table.organizationId),
  index("idx_rate_limit_policy").on(table.policy),
  index("idx_rate_limit_active").on(table.isActive),
]);

// ==================================================================================
// COMPLIANCE & AUDIT ADMIN GOVERNANCE TABLES
// Comprehensive administrative control over Ghana-specific compliance systems
// ==================================================================================

// Compliance Admin Settings - Central compliance configuration management
export const complianceAdminSettings = pgTable("compliance_admin_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Configuration Identity
  configKey: varchar("config_key", { length: 100 }).unique().notNull(),
  configType: complianceConfigTypeEnum("config_type").notNull(),
  configValue: jsonb("config_value").notNull(),
  description: text("description"),
  
  // Regulatory Context
  regulatoryAuthority: regulatoryAuthorityEnum("regulatory_authority"),
  complianceRegion: varchar("compliance_region", { length: 50 }).default('ghana'),
  effectiveDate: timestamp("effective_date").defaultNow(),
  expiryDate: timestamp("expiry_date"),
  
  // Management
  isActive: boolean("is_active").default(true),
  isRequired: boolean("is_required").default(false),
  priority: integer("priority").default(100), // Lower = higher priority
  
  // Audit Trail
  createdBy: varchar("created_by").notNull(),
  updatedBy: varchar("updated_by"),
  approvedBy: varchar("approved_by"), // Compliance officer approval
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  approvedAt: timestamp("approved_at"),
}, (table) => [
  index("idx_compliance_config_type").on(table.configType),
  index("idx_compliance_config_active").on(table.isActive),
  index("idx_compliance_config_authority").on(table.regulatoryAuthority),
  index("idx_compliance_config_effective").on(table.effectiveDate),
]);

// Audit Log Administration - Comprehensive audit log management and retention
export const auditLogAdministration = pgTable("audit_log_administration", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Log Source Configuration
  logSource: varchar("log_source", { length: 100 }).notNull(), // 'enterprise_audit', 'ops_console', 'dnd_compliance'
  logType: varchar("log_type", { length: 100 }).notNull(), // specific log type within source
  
  // Retention Policies
  retentionDays: integer("retention_days").notNull(),
  archiveAfterDays: integer("archive_after_days").default(90),
  deleteAfterDays: integer("delete_after_days").default(2555), // 7 years Ghana law
  
  // Export Configuration
  allowExport: boolean("allow_export").default(true),
  exportFormats: text("export_formats").array().default(sql`ARRAY['json', 'csv']`),
  requireApprovalForExport: boolean("require_approval_for_export").default(true),
  
  // Access Controls
  minAccessLevel: varchar("min_access_level", { length: 50 }).default('ops_admin'),
  restrictedFields: text("restricted_fields").array(), // Fields requiring higher permissions
  
  // Compliance Requirements
  isRegulatoryRequired: boolean("is_regulatory_required").default(false),
  regulatoryAuthority: regulatoryAuthorityEnum("regulatory_authority"),
  complianceNotes: text("compliance_notes"),
  
  // Monitoring
  totalRecords: integer("total_records").default(0),
  oldestRecord: timestamp("oldest_record"),
  newestRecord: timestamp("newest_record"),
  lastMaintenanceAt: timestamp("last_maintenance_at"),
  
  // Management
  isActive: boolean("is_active").default(true),
  configuredBy: varchar("configured_by").notNull(),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_audit_admin_source").on(table.logSource),
  index("idx_audit_admin_regulatory").on(table.isRegulatoryRequired),
  index("idx_audit_admin_retention").on(table.retentionDays),
  uniqueIndex("idx_audit_admin_source_type").on(table.logSource, table.logType),
]);

// Regulatory Reporting Configuration - BoG and government reporting administration
export const regulatoryReportingConfiguration = pgTable("regulatory_reporting_configuration", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Report Identity
  reportCode: varchar("report_code", { length: 50 }).unique().notNull(), // 'BOG-INFLATION-001'
  reportName: varchar("report_name", { length: 200 }).notNull(),
  reportType: varchar("report_type", { length: 100 }).notNull(), // from ReportType enum
  
  // Regulatory Context
  regulatoryAuthority: regulatoryAuthorityEnum("regulatory_authority").notNull(),
  reportingFrequency: reportingFrequencyEnum("reporting_frequency").notNull(),
  submissionDeadlineDays: integer("submission_deadline_days").default(30),
  
  // Data Configuration
  dataSourceTables: text("data_source_tables").array(), // Tables to pull data from
  dataFilters: jsonb("data_filters").default(sql`'{}'::jsonb`), // Dynamic filter criteria
  aggregationRules: jsonb("aggregation_rules").default(sql`'{}'::jsonb`), // How to aggregate data
  
  // Output Configuration
  outputFormats: text("output_formats").array().default(sql`ARRAY['pdf', 'csv']`),
  template: jsonb("template").default(sql`'{}'::jsonb`), // Report template configuration
  confidentialityLevel: varchar("confidentiality_level", { length: 50 }).default('restricted'),
  
  // Automation Settings
  autoGenerate: boolean("auto_generate").default(false),
  autoSubmit: boolean("auto_submit").default(false),
  requiresApproval: boolean("requires_approval").default(true),
  approvalWorkflow: jsonb("approval_workflow").default(sql`'[]'::jsonb`), // Approval steps
  
  // Notification Settings
  reminderDaysBefore: integer("reminder_days_before").default(7),
  notificationChannels: text("notification_channels").array().default(sql`ARRAY['email']`),
  stakeholderEmails: text("stakeholder_emails").array(),
  
  // Status Tracking
  isActive: boolean("is_active").default(true),
  lastGeneratedAt: timestamp("last_generated_at"),
  lastSubmittedAt: timestamp("last_submitted_at"),
  nextDueDate: timestamp("next_due_date"),
  reportingStatus: reportingStatusEnum("reporting_status").default('pending'),
  
  // Management
  createdBy: varchar("created_by").notNull(),
  managedBy: varchar("managed_by"), // Current responsible person
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_regulatory_reporting_authority").on(table.regulatoryAuthority),
  index("idx_regulatory_reporting_frequency").on(table.reportingFrequency),
  index("idx_regulatory_reporting_status").on(table.reportingStatus),
  index("idx_regulatory_reporting_due_date").on(table.nextDueDate),
  index("idx_regulatory_reporting_active").on(table.isActive),
]);

// Dispute Management Administration - Administrative controls over dispute workflows
export const disputeManagementAdministration = pgTable("dispute_management_administration", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Dispute Workflow Configuration
  disputeCategory: disputeCategoryEnum("dispute_category").notNull(),
  escalationLevel: disputeEscalationLevelEnum("escalation_level").notNull(),
  
  // Workflow Rules
  autoResolutionEnabled: boolean("auto_resolution_enabled").default(false),
  autoResolutionCriteria: jsonb("auto_resolution_criteria").default(sql`'{}'::jsonb`),
  escalationTriggers: jsonb("escalation_triggers").default(sql`'[]'::jsonb`),
  
  // Timing Configuration
  initialResponseTimeHours: integer("initial_response_time_hours").default(24),
  resolutionTimeHours: integer("resolution_time_hours").default(72),
  escalationTimeHours: integer("escalation_time_hours").default(168), // 1 week
  
  // Assignment Rules
  defaultAssignee: varchar("default_assignee", { length: 100 }),
  assignmentCriteria: jsonb("assignment_criteria").default(sql`'{}'::jsonb`),
  workloadBalancing: boolean("workload_balancing").default(true),
  
  // Decision Rules
  evidenceRequirements: jsonb("evidence_requirements").default(sql`'[]'::jsonb`),
  resolutionOptions: text("resolution_options").array(),
  compensationLimits: jsonb("compensation_limits").default(sql`'{}'::jsonb`),
  
  // Notification Configuration
  customerNotifications: boolean("customer_notifications").default(true),
  sellerNotifications: boolean("seller_notifications").default(true),
  escalationNotifications: boolean("escalation_notifications").default(true),
  statusUpdateChannels: text("status_update_channels").array().default(sql`ARRAY['sms', 'email']`),
  
  // Compliance Integration
  auditRequired: boolean("audit_required").default(true),
  reportToRegulator: boolean("report_to_regulator").default(false),
  regulatoryThreshold: decimal("regulatory_threshold", { precision: 10, scale: 2 }), // Amount that triggers regulatory reporting
  
  // Performance Tracking
  averageResolutionTime: decimal("average_resolution_time", { precision: 10, scale: 2 }),
  successRate: decimal("success_rate", { precision: 5, scale: 4 }),
  customerSatisfactionScore: decimal("customer_satisfaction_score", { precision: 3, scale: 2 }),
  
  // Management
  isActive: boolean("is_active").default(true),
  createdBy: varchar("created_by").notNull(),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_dispute_admin_category").on(table.disputeCategory),
  index("idx_dispute_admin_escalation").on(table.escalationLevel),
  index("idx_dispute_admin_active").on(table.isActive),
  uniqueIndex("idx_dispute_admin_category_escalation").on(table.disputeCategory, table.escalationLevel),
]);

// Data Retention Policies - Privacy and data governance administration
export const dataRetentionPolicies = pgTable("data_retention_policies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Policy Identity
  policyName: varchar("policy_name", { length: 200 }).notNull(),
  policyType: dataRetentionPolicyTypeEnum("policy_type").notNull(),
  dataCategory: varchar("data_category", { length: 100 }).notNull(), // Specific data category
  
  // Retention Configuration
  retentionPeriodDays: integer("retention_period_days").notNull(),
  gracePeriodDays: integer("grace_period_days").default(30),
  retentionAction: retentionActionEnum("retention_action").notNull(),
  
  // Legal Basis
  legalBasis: varchar("legal_basis", { length: 200 }), // GDPR, Ghana DPA article
  regulatoryRequirement: boolean("regulatory_requirement").default(false),
  businessJustification: text("business_justification"),
  
  // Scope Definition
  applicableUserTypes: text("applicable_user_types").array(), // ['buyer', 'seller', 'ops']
  dataFieldsIncluded: text("data_fields_included").array(),
  dataFieldsExcluded: text("data_fields_excluded").array(),
  geographicScope: text("geographic_scope").array().default(sql`ARRAY['ghana']`),
  
  // Processing Rules
  anonymizationRules: jsonb("anonymization_rules").default(sql`'{}'::jsonb`),
  archivalLocation: varchar("archival_location", { length: 200 }),
  encryptionRequired: boolean("encryption_required").default(true),
  
  // Automation Configuration
  automaticExecution: boolean("automatic_execution").default(false),
  executionSchedule: varchar("execution_schedule", { length: 100 }), // Cron expression
  batchSize: integer("batch_size").default(1000),
  
  // Compliance Tracking
  dataSubjectRights: jsonb("data_subject_rights").default(sql`'{}'::jsonb`), // Right to erasure, portability
  consentRequired: boolean("consent_required").default(false),
  lawfulBasisTracking: boolean("lawful_basis_tracking").default(true),
  
  // Monitoring
  recordsProcessed: integer("records_processed").default(0),
  lastExecutionAt: timestamp("last_execution_at"),
  nextExecutionAt: timestamp("next_execution_at"),
  executionStatus: varchar("execution_status", { length: 50 }).default('pending'),
  
  // Management
  isActive: boolean("is_active").default(true),
  dataProtectionOfficerApproved: boolean("dpo_approved").default(false),
  approvedBy: varchar("approved_by"),
  approvedAt: timestamp("approved_at"),
  
  createdBy: varchar("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_retention_policy_type").on(table.policyType),
  index("idx_retention_policy_active").on(table.isActive),
  index("idx_retention_policy_execution").on(table.nextExecutionAt),
  index("idx_retention_policy_regulatory").on(table.regulatoryRequirement),
  uniqueIndex("idx_retention_policy_name").on(table.policyName),
]);

// Compliance Audit Logs - Administrative activity tracking for compliance operations
export const complianceAuditLogs = pgTable("compliance_audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Actor Information
  adminUserId: varchar("admin_user_id").notNull(),
  adminUserEmail: varchar("admin_user_email"),
  adminRole: varchar("admin_role", { length: 50 }),
  adminName: varchar("admin_name", { length: 200 }),
  
  // Action Details
  action: complianceAuditActionEnum("action").notNull(),
  resourceType: varchar("resource_type", { length: 100 }).notNull(), // 'compliance_config', 'audit_policy', etc.
  resourceId: varchar("resource_id", { length: 100 }),
  resourceName: varchar("resource_name", { length: 200 }),
  
  // Context Information
  complianceDomain: varchar("compliance_domain", { length: 100 }), // 'dnd_compliance', 'data_retention', etc.
  affectedSystems: text("affected_systems").array(),
  impactAssessment: varchar("impact_assessment", { length: 50 }), // 'low', 'medium', 'high', 'critical'
  
  // Change Tracking
  beforeState: jsonb("before_state"),
  afterState: jsonb("after_state"),
  changeDescription: text("change_description"),
  businessJustification: text("business_justification"),
  
  // Compliance Context
  regulatoryImpact: boolean("regulatory_impact").default(false),
  affectedRegulations: text("affected_regulations").array(),
  complianceRisk: violationSeverityEnum("compliance_risk").default('low'),
  
  // Technical Context
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  sessionId: varchar("session_id", { length: 100 }),
  apiEndpoint: varchar("api_endpoint", { length: 200 }),
  requestMethod: varchar("request_method", { length: 10 }),
  
  // Workflow Information
  workflowStage: varchar("workflow_stage", { length: 100 }),
  approvalRequired: boolean("approval_required").default(false),
  approvedBy: varchar("approved_by"),
  approvalStatus: varchar("approval_status", { length: 50 }),
  approvedAt: timestamp("approved_at"),
  
  // Alert Configuration
  alertGenerated: boolean("alert_generated").default(false),
  alertLevel: complianceAlertTypeEnum("alert_level"),
  stakeholdersNotified: text("stakeholders_notified").array(),
  
  // Timestamps
  occurredAt: timestamp("occurred_at").defaultNow(),
  reportedAt: timestamp("reported_at").defaultNow(),
  
  // Additional Metadata
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
  tags: text("tags").array(),
}, (table) => [
  index("idx_compliance_audit_admin").on(table.adminUserId),
  index("idx_compliance_audit_action").on(table.action),
  index("idx_compliance_audit_resource").on(table.resourceType),
  index("idx_compliance_audit_domain").on(table.complianceDomain),
  index("idx_compliance_audit_regulatory").on(table.regulatoryImpact),
  index("idx_compliance_audit_risk").on(table.complianceRisk),
  index("idx_compliance_audit_occurred").on(table.occurredAt),
  index("idx_compliance_audit_approval").on(table.approvalStatus),
]);

// Enterprise Admin Activity Audit Logs
export const enterpriseAdminAuditLogs = pgTable("enterprise_admin_audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Actor Information
  adminUserId: varchar("admin_user_id"), // Admin who performed the action
  adminUserEmail: varchar("admin_user_email"),
  adminRole: enterpriseAdminRoleEnum("admin_role"),
  
  // Target Information
  targetOrganizationId: varchar("target_organization_id").references(() => enterpriseOrganizations.id),
  targetUserId: varchar("target_user_id"),
  
  // Action Details
  actionType: adminActionTypeEnum("action_type").notNull(),
  resourceType: varchar("resource_type", { length: 50 }), // 'api_key', 'webhook', 'billing', 'user'
  resourceId: varchar("resource_id"),
  
  // Context
  actionDescription: text("action_description"),
  beforeState: jsonb("before_state"), // State before the action
  afterState: jsonb("after_state"), // State after the action
  requestPayload: jsonb("request_payload"), // Full request data
  
  // Metadata
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  sessionId: varchar("session_id"),
  
  // Results
  success: boolean("success").default(true),
  errorMessage: text("error_message"),
  
  timestamp: timestamp("timestamp").defaultNow(),
}, (table) => [
  index("idx_admin_audit_admin_user").on(table.adminUserId),
  index("idx_admin_audit_org").on(table.targetOrganizationId),
  index("idx_admin_audit_action").on(table.actionType),
  index("idx_admin_audit_timestamp").on(table.timestamp),
  index("idx_admin_audit_resource").on(table.resourceType, table.resourceId),
]);

// Enhanced API Key Management for Admin Console
export const enterpriseApiKeys = pgTable("enterprise_api_keys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id, { onDelete: 'cascade' }).notNull(),
  subscriptionId: varchar("subscription_id"),
  
  // Key Management
  keyName: varchar("key_name", { length: 100 }).notNull(),
  keyHash: varchar("key_hash", { length: 255 }).notNull(), // SHA-256 hash of the actual key
  keyPrefix: varchar("key_prefix", { length: 20 }).notNull(), // First few chars for display
  status: varchar("status", { length: 20 }).default('active'), // active, suspended, revoked
  
  // Permissions and Access Control
  permissions: text("permissions").array(), // Array of permissions
  ipWhitelist: text("ip_whitelist").array(), // Allowed IP addresses
  allowedEndpoints: text("allowed_endpoints").array(), // Specific endpoints this key can access
  
  // Usage and Limits
  requestsPerMinute: integer("requests_per_minute").default(60),
  requestsPerDay: integer("requests_per_day").default(1000),
  requestsPerMonth: integer("requests_per_month").default(10000),
  
  // Tracking
  totalRequests: integer("total_requests").default(0),
  lastUsedAt: timestamp("last_used_at"),
  lastUsedIp: varchar("last_used_ip"),
  
  // Metadata
  description: text("description"),
  tags: text("tags").array(), // For organization/categorization
  expiresAt: timestamp("expires_at"),
  
  // Management
  createdBy: varchar("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_ent_api_keys_org").on(table.organizationId),
  index("idx_ent_api_keys_status").on(table.status),
  index("idx_ent_api_keys_hash").on(table.keyHash),
  index("idx_ent_api_keys_last_used").on(table.lastUsedAt),
]);

// Enterprise API Key Usage Statistics (for analytics and billing)
export const enterpriseApiKeyUsage = pgTable("enterprise_api_key_usage", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  apiKeyId: varchar("api_key_id").references(() => enterpriseApiKeys.id, { onDelete: 'cascade' }).notNull(),
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id, { onDelete: 'cascade' }).notNull(),
  
  // Usage Metrics
  endpoint: varchar("endpoint", { length: 200 }).notNull(),
  method: varchar("method", { length: 10 }).notNull(),
  requestCount: integer("request_count").default(1),
  
  // Response Metrics
  avgResponseTime: integer("avg_response_time"), // milliseconds
  successCount: integer("success_count").default(0),
  errorCount: integer("error_count").default(0),
  
  // Data Metrics
  bytesTransferred: integer("bytes_transferred").default(0),
  recordsReturned: integer("records_returned").default(0),
  
  // Temporal
  usageDate: date("usage_date").notNull(),
  hourBucket: integer("hour_bucket"), // 0-23 for hourly analytics
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_ent_api_usage_key_date").on(table.apiKeyId, table.usageDate),
  index("idx_ent_api_usage_org_date").on(table.organizationId, table.usageDate),
  index("idx_ent_api_usage_endpoint").on(table.endpoint),
]);

// Admin Console User Management (for admin users managing the enterprise console)
export const enterpriseAdminUsers = pgTable("enterprise_admin_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Identity
  email: varchar("email", { length: 255 }).unique().notNull(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  
  // Role and Permissions
  role: enterpriseAdminRoleEnum("role").notNull(),
  permissions: text("permissions").array(), // Detailed permissions array
  
  // Multi-tenancy (admin can manage multiple organizations)
  managedOrganizations: text("managed_organizations").array(), // Organization IDs this admin can manage
  
  // Security
  isActive: boolean("is_active").default(true),
  mfaEnabled: boolean("mfa_enabled").default(false),
  mfaSecret: varchar("mfa_secret"),
  lastLoginAt: timestamp("last_login_at"),
  loginAttempts: integer("login_attempts").default(0),
  lockedUntil: timestamp("locked_until"),
  
  // Profile
  timezone: varchar("timezone", { length: 50 }).default('UTC'),
  language: varchar("language", { length: 10 }).default('en'),
  avatarUrl: varchar("avatar_url"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_admin_users_email").on(table.email),
  index("idx_admin_users_role").on(table.role),
  index("idx_admin_users_active").on(table.isActive),
]);

// Admin Console Sessions
export const enterpriseAdminSessions = pgTable("enterprise_admin_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  adminUserId: varchar("admin_user_id").references(() => enterpriseAdminUsers.id, { onDelete: 'cascade' }).notNull(),
  
  // Session Data
  accessToken: varchar("access_token", { length: 500 }).notNull().unique(),
  refreshToken: varchar("refresh_token", { length: 500 }).notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  
  // Security Context
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  lastActivity: timestamp("last_activity").defaultNow(),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_admin_sessions_user").on(table.adminUserId),
  index("idx_admin_sessions_token").on(table.accessToken),
  index("idx_admin_sessions_expires").on(table.expiresAt),
]);

// ==================================================================================
// ENTERPRISE ADMIN GOVERNANCE SCHEMA TYPES
// ==================================================================================

// Enterprise API Admin Settings Types
export const insertEnterpriseApiAdminSettingsSchema = createInsertSchema(enterpriseApiAdminSettings);
export type InsertEnterpriseApiAdminSettings = z.infer<typeof insertEnterpriseApiAdminSettingsSchema>;
export type EnterpriseApiAdminSettings = typeof enterpriseApiAdminSettings.$inferSelect;

// Usage Metering Administration Types
export const insertUsageMeteringAdministrationSchema = createInsertSchema(usageMeteringAdministration);
export type InsertUsageMeteringAdministration = z.infer<typeof insertUsageMeteringAdministrationSchema>;
export type UsageMeteringAdministration = typeof usageMeteringAdministration.$inferSelect;

// Webhook Management Types
export const insertWebhookManagementSchema = createInsertSchema(webhookManagement);
export type InsertWebhookManagement = z.infer<typeof insertWebhookManagementSchema>;
export type WebhookManagement = typeof webhookManagement.$inferSelect;

// Rate Limiting Configuration Types
export const insertRateLimitingConfigurationSchema = createInsertSchema(rateLimitingConfiguration);
export type InsertRateLimitingConfiguration = z.infer<typeof insertRateLimitingConfigurationSchema>;
export type RateLimitingConfiguration = typeof rateLimitingConfiguration.$inferSelect;

// Enterprise Admin Audit Logs Types
export const insertEnterpriseAdminAuditLogsSchema = createInsertSchema(enterpriseAdminAuditLogs);
export type InsertEnterpriseAdminAuditLogs = z.infer<typeof insertEnterpriseAdminAuditLogsSchema>;
export type EnterpriseAdminAuditLogs = typeof enterpriseAdminAuditLogs.$inferSelect;

// Enhanced API Key Types
export const insertEnterpriseApiKeysSchema = createInsertSchema(enterpriseApiKeys);
export type InsertEnterpriseApiKeys = z.infer<typeof insertEnterpriseApiKeysSchema>;
export type EnterpriseApiKeys = typeof enterpriseApiKeys.$inferSelect;

// API Key Usage Types
export const insertEnterpriseApiKeyUsageSchema = createInsertSchema(enterpriseApiKeyUsage);
export type InsertEnterpriseApiKeyUsage = z.infer<typeof insertEnterpriseApiKeyUsageSchema>;
export type EnterpriseApiKeyUsage = typeof enterpriseApiKeyUsage.$inferSelect;

// Admin Users Types
export const insertEnterpriseAdminUsersSchema = createInsertSchema(enterpriseAdminUsers);
export type InsertEnterpriseAdminUsers = z.infer<typeof insertEnterpriseAdminUsersSchema>;
export type EnterpriseAdminUsers = typeof enterpriseAdminUsers.$inferSelect;

// Admin Sessions Types
export const insertEnterpriseAdminSessionsSchema = createInsertSchema(enterpriseAdminSessions);
export type InsertEnterpriseAdminSessions = z.infer<typeof insertEnterpriseAdminSessionsSchema>;
export type EnterpriseAdminSessions = typeof enterpriseAdminSessions.$inferSelect;

// ==================================================================================
// COMPLIANCE & AUDIT ADMIN GOVERNANCE SCHEMA TYPES
// Ghana regulatory compliance administration with complete type safety
// ==================================================================================

// Compliance Admin Settings Types
export const insertComplianceAdminSettingsSchema = createInsertSchema(complianceAdminSettings);
export type InsertComplianceAdminSettings = z.infer<typeof insertComplianceAdminSettingsSchema>;
export type ComplianceAdminSettings = typeof complianceAdminSettings.$inferSelect;

// Audit Log Administration Types
export const insertAuditLogAdministrationSchema = createInsertSchema(auditLogAdministration);
export type InsertAuditLogAdministration = z.infer<typeof insertAuditLogAdministrationSchema>;
export type AuditLogAdministration = typeof auditLogAdministration.$inferSelect;

// Regulatory Reporting Configuration Types
export const insertRegulatoryReportingConfigurationSchema = createInsertSchema(regulatoryReportingConfiguration);
export type InsertRegulatoryReportingConfiguration = z.infer<typeof insertRegulatoryReportingConfigurationSchema>;
export type RegulatoryReportingConfiguration = typeof regulatoryReportingConfiguration.$inferSelect;

// Dispute Management Administration Types
export const insertDisputeManagementAdministrationSchema = createInsertSchema(disputeManagementAdministration);
export type InsertDisputeManagementAdministration = z.infer<typeof insertDisputeManagementAdministrationSchema>;
export type DisputeManagementAdministration = typeof disputeManagementAdministration.$inferSelect;

// Data Retention Policies Types
export const insertDataRetentionPoliciesSchema = createInsertSchema(dataRetentionPolicies);
export type InsertDataRetentionPolicies = z.infer<typeof insertDataRetentionPoliciesSchema>;
export type DataRetentionPolicies = typeof dataRetentionPolicies.$inferSelect;

// Compliance Audit Logs Types
export const insertComplianceAuditLogsSchema = createInsertSchema(complianceAuditLogs);
export type InsertComplianceAuditLogs = z.infer<typeof insertComplianceAuditLogsSchema>;
export type ComplianceAuditLogs = typeof complianceAuditLogs.$inferSelect;

// ==================================================================================
// ANALYTICS & REPORTING ADMIN GOVERNANCE LAYER - COMPREHENSIVE BUSINESS INTELLIGENCE ADMINISTRATION
// Complete administrative control over analytics dashboards, business intelligence, and reporting infrastructure
// Integrates with existing: GhanaPriceAnalyticsAPI, IngestionMonitoringService, EnterpriseDataService, ReportExportService
// ==================================================================================

// Analytics & Reporting Admin Configuration Enums
export const analyticsReportingConfigTypeEnum = pgEnum('analytics_reporting_config_type', [
  'dashboard_layout', 'kpi_definition', 'visualization_standard', 'data_source_mapping',
  'refresh_schedule', 'user_access_control', 'export_format', 'alert_threshold'
]);

export const dashboardTypeEnum = pgEnum('dashboard_type', [
  'executive_summary', 'operational_metrics', 'financial_analytics', 'sales_performance',
  'market_intelligence', 'price_analytics', 'system_health', 'custom_dashboard'
]);

export const visualizationTypeEnum = pgEnum('visualization_type', [
  'line_chart', 'bar_chart', 'pie_chart', 'scatter_plot', 'heatmap', 'gauge',
  'table', 'metric_card', 'trend_indicator', 'geographic_map', 'funnel_chart'
]);

export const kpiCategoryEnum = pgEnum('kpi_category', [
  'financial', 'operational', 'customer', 'market', 'quality', 'performance',
  'growth', 'efficiency', 'compliance', 'risk'
]);

export const reportFormatEnum = pgEnum('report_format', [
  'pdf', 'csv', 'excel', 'json', 'xml', 'html', 'powerpoint'
]);

export const deliveryMethodEnum = pgEnum('delivery_method', [
  'email', 'webhook', 'api_endpoint', 'file_download', 'dashboard_notification', 'sms'
]);

export const scheduleFrequencyEnum = pgEnum('schedule_frequency', [
  'real_time', 'hourly', 'daily', 'weekly', 'monthly', 'quarterly', 'annually', 'on_demand'
]);

export const alertSeverityEnum = pgEnum('alert_severity', [
  'info', 'warning', 'critical', 'emergency'
]);

// ==================================================================================
// MARKETPLACE OPERATIONS ADMIN GOVERNANCE SCHEMA
// Comprehensive marketplace management and control system
// ==================================================================================

// Marketplace Product Administration - Enhanced product lifecycle management
export const marketplaceProductAdmin = pgTable("marketplace_product_admin", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").references(() => products.id, { onDelete: 'cascade' }).notNull(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Product Status and Moderation
  status: productStatusEnum("status").default('draft'),
  moderationStatus: moderationStatusEnum("moderation_status").default('pending'),
  qualityScore: decimal("quality_score", { precision: 3, scale: 2 }).default('0.00'), // 0-100 score
  
  // Admin Actions and Approvals
  reviewedBy: integer("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  reviewNotes: text("review_notes"),
  lastAction: adminActionEnum("last_action"),
  
  // Product Performance Metrics
  viewCount: integer("view_count").default(0),
  orderCount: integer("order_count").default(0),
  conversionRate: decimal("conversion_rate", { precision: 5, scale: 4 }).default('0.0000'),
  averageRating: decimal("average_rating", { precision: 3, scale: 2 }).default('0.00'),
  
  // Administrative Metadata
  flaggedCount: integer("flagged_count").default(0),
  reportCount: integer("report_count").default(0),
  isPromoted: boolean("is_promoted").default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  productIdIdx: index("marketplace_product_admin_product_idx").on(table.productId),
  sellerIdIdx: index("marketplace_product_admin_seller_idx").on(table.sellerId),
  statusIdx: index("marketplace_product_admin_status_idx").on(table.status),
}));

// Marketplace Seller Administration - Comprehensive seller lifecycle management
export const marketplaceSellerAdmin = pgTable("marketplace_seller_admin", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull().unique(),
  
  // Seller Verification and Tier Management
  verificationStatus: verificationStatusEnum("verification_status").default('pending'),
  tier: sellerTierEnum("tier").default('basic'),
  tierUpgradeRequestedAt: timestamp("tier_upgrade_requested_at"),
  
  // Performance Metrics
  totalProducts: integer("total_products").default(0),
  activeProducts: integer("active_products").default(0),
  totalOrders: integer("total_orders").default(0),
  completedOrders: integer("completed_orders").default(0),
  averageOrderValue: decimal("average_order_value", { precision: 10, scale: 2 }).default('0.00'),
  
  // Quality and Trust Metrics
  customerRating: decimal("customer_rating", { precision: 3, scale: 2 }).default('0.00'),
  responseRate: decimal("response_rate", { precision: 5, scale: 4 }).default('0.0000'), // % messages responded to
  onTimeDeliveryRate: decimal("on_time_delivery_rate", { precision: 5, scale: 4 }).default('0.0000'),
  
  // Admin Controls and Status
  isSuspended: boolean("is_suspended").default(false),
  suspendedAt: timestamp("suspended_at"),
  suspensionReason: text("suspension_reason"),
  suspendedBy: integer("suspended_by").references(() => users.id),
  
  // Financial Information
  totalEarnings: decimal("total_earnings", { precision: 12, scale: 2 }).default('0.00'),
  currentBalance: decimal("current_balance", { precision: 10, scale: 2 }).default('0.00'),
  pendingPayouts: decimal("pending_payouts", { precision: 10, scale: 2 }).default('0.00'),
  
  // Administrative Metadata
  lastActivityAt: timestamp("last_activity_at"),
  documentsVerifiedAt: timestamp("documents_verified_at"),
  verifiedBy: integer("verified_by").references(() => users.id),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  sellerIdIdx: uniqueIndex("marketplace_seller_admin_seller_idx").on(table.sellerId),
  tierIdx: index("marketplace_seller_admin_tier_idx").on(table.tier),
  verificationIdx: index("marketplace_seller_admin_verification_idx").on(table.verificationStatus),
}));

// Marketplace Transaction Administration - Enhanced transaction oversight
export const marketplaceTransactionAdmin = pgTable("marketplace_transaction_admin", {
  id: serial("id").primaryKey(),
  transactionId: varchar("transaction_id", { length: 100 }).notNull().unique(),
  orderId: integer("order_id").references(() => orders.id, { onDelete: 'cascade' }),
  
  // Transaction Participants
  buyerId: integer("buyer_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  sellerId: integer("seller_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Financial Details
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  platformFee: decimal("platform_fee", { precision: 10, scale: 2 }).default('0.00'),
  sellerEarnings: decimal("seller_earnings", { precision: 10, scale: 2 }).default('0.00'),
  
  // Transaction Status and Tracking
  status: transactionStatusEnum("status").default('pending'),
  paymentMethod: paymentMethodEnum("payment_method").notNull(),
  paymentProvider: paymentProviderEnum("payment_provider"),
  
  // Risk Assessment
  riskScore: decimal("risk_score", { precision: 3, scale: 2 }).default('0.00'), // 0-100 risk score
  isHighRisk: boolean("is_high_risk").default(false),
  fraudFlags: text("fraud_flags").array(), // JSON array of fraud indicators
  
  // Administrative Controls
  requiresManualReview: boolean("requires_manual_review").default(false),
  reviewedBy: integer("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  adminNotes: text("admin_notes"),
  
  // Dispute Management
  disputeStatus: disputeStatusEnum("dispute_status"),
  disputeReason: text("dispute_reason"),
  disputeCreatedAt: timestamp("dispute_created_at"),
  disputeResolvedAt: timestamp("dispute_resolved_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  transactionIdIdx: uniqueIndex("marketplace_transaction_admin_transaction_idx").on(table.transactionId),
  buyerIdIdx: index("marketplace_transaction_admin_buyer_idx").on(table.buyerId),
  sellerIdIdx: index("marketplace_transaction_admin_seller_idx").on(table.sellerId),
  statusIdx: index("marketplace_transaction_admin_status_idx").on(table.status),
  riskIdx: index("marketplace_transaction_admin_risk_idx").on(table.isHighRisk),
}));

// Marketplace Admin Action Logs - Comprehensive audit trail
export const marketplaceAdminActionLogs = pgTable("marketplace_admin_action_logs", {
  id: serial("id").primaryKey(),
  
  // Action Details
  actionType: marketplaceEventEnum("action_type").notNull(),
  resourceType: varchar("resource_type", { length: 50 }).notNull(), // 'product', 'seller', 'transaction'
  resourceId: integer("resource_id").notNull(),
  
  // Admin Information
  adminUserId: integer("admin_user_id").references(() => users.id, { onDelete: 'set null' }).notNull(),
  adminUserName: varchar("admin_user_name", { length: 200 }).notNull(),
  adminRole: varchar("admin_role", { length: 50 }).notNull(),
  
  // Action Context
  previousStatus: varchar("previous_status", { length: 100 }),
  newStatus: varchar("new_status", { length: 100 }),
  actionReason: text("action_reason"),
  actionNotes: text("action_notes"),
  
  // Impact and Metadata
  affectedUsers: integer("affected_users").array(), // User IDs affected by action
  financialImpact: decimal("financial_impact", { precision: 12, scale: 2 }).default('0.00'),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
  
  // System Information
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  sessionId: varchar("session_id", { length: 255 }),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  adminUserIdx: index("marketplace_admin_action_logs_admin_idx").on(table.adminUserId),
  actionTypeIdx: index("marketplace_admin_action_logs_action_idx").on(table.actionType),
  resourceIdx: index("marketplace_admin_action_logs_resource_idx").on(table.resourceType, table.resourceId),
  createdAtIdx: index("marketplace_admin_action_logs_created_idx").on(table.createdAt),
}));

// Marketplace Analytics Dashboard - Real-time marketplace insights
export const marketplaceAnalyticsDashboard = pgTable("marketplace_analytics_dashboard", {
  id: serial("id").primaryKey(),
  metricDate: date("metric_date").notNull(),
  
  // Product Metrics
  totalProducts: integer("total_products").default(0),
  activeProducts: integer("active_products").default(0),
  pendingProducts: integer("pending_products").default(0),
  rejectedProducts: integer("rejected_products").default(0),
  
  // Seller Metrics
  totalSellers: integer("total_sellers").default(0),
  activeSellers: integer("active_sellers").default(0),
  verifiedSellers: integer("verified_sellers").default(0),
  suspendedSellers: integer("suspended_sellers").default(0),
  
  // Transaction Metrics
  totalTransactions: integer("total_transactions").default(0),
  completedTransactions: integer("completed_transactions").default(0),
  failedTransactions: integer("failed_transactions").default(0),
  disputedTransactions: integer("disputed_transactions").default(0),
  
  // Financial Metrics
  totalVolume: decimal("total_volume", { precision: 15, scale: 2 }).default('0.00'),
  platformRevenue: decimal("platform_revenue", { precision: 12, scale: 2 }).default('0.00'),
  sellerPayouts: decimal("seller_payouts", { precision: 12, scale: 2 }).default('0.00'),
  averageOrderValue: decimal("average_order_value", { precision: 10, scale: 2 }).default('0.00'),
  
  // Quality Metrics
  averageProductRating: decimal("average_product_rating", { precision: 3, scale: 2 }).default('0.00'),
  averageSellerRating: decimal("average_seller_rating", { precision: 3, scale: 2 }).default('0.00'),
  customerSatisfactionScore: decimal("customer_satisfaction_score", { precision: 3, scale: 2 }).default('0.00'),
  
  // Growth Metrics
  newSellers: integer("new_sellers").default(0),
  newProducts: integer("new_products").default(0),
  retentionRate: decimal("retention_rate", { precision: 5, scale: 4 }).default('0.0000'),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  metricDateIdx: uniqueIndex("marketplace_analytics_dashboard_date_idx").on(table.metricDate),
}));

export const dataSourceTypeEnum = pgEnum('data_source_type', [
  'price_intelligence', 'sales_data', 'inventory_tracking', 'customer_metrics',
  'financial_data', 'market_data', 'system_metrics', 'external_api'
]);

export const analyticsReportingAuditActionEnum = pgEnum('analytics_reporting_audit_action', [
  'dashboard_created', 'dashboard_updated', 'dashboard_deleted', 'kpi_modified',
  'report_scheduled', 'report_generated', 'visualization_updated', 'alert_configured',
  'data_source_connected', 'export_executed', 'access_granted', 'config_changed'
]);

// Analytics & Reporting Admin Settings - Central configuration management for business intelligence
export const analyticsReportingAdminSettings = pgTable("analytics_reporting_admin_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Configuration Identity
  configKey: varchar("config_key", { length: 100 }).unique().notNull(),
  configType: analyticsReportingConfigTypeEnum("config_type").notNull(),
  configValue: jsonb("config_value").notNull(),
  description: text("description"),
  
  // Scope and Context
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id),
  tenantId: varchar("tenant_id"),
  dashboardScope: text("dashboard_scope").array(), // Which dashboards this applies to
  
  // Data Source Configuration
  dataSourceType: dataSourceTypeEnum("data_source_type"),
  dataSourceConfig: jsonb("data_source_config").default(sql`'{}'::jsonb`),
  refreshIntervalMinutes: integer("refresh_interval_minutes").default(15),
  
  // Performance Settings
  cacheEnabled: boolean("cache_enabled").default(true),
  cacheTtlMinutes: integer("cache_ttl_minutes").default(60),
  maxDataPoints: integer("max_data_points").default(10000),
  queryTimeoutSeconds: integer("query_timeout_seconds").default(30),
  
  // Security and Access
  accessLevel: varchar("access_level", { length: 50 }).default('organization'),
  requiresApproval: boolean("requires_approval").default(false),
  auditEnabled: boolean("audit_enabled").default(true),
  
  // Management
  isActive: boolean("is_active").default(true),
  priority: integer("priority").default(100),
  createdBy: varchar("created_by").notNull(),
  updatedBy: varchar("updated_by"),
  approvedBy: varchar("approved_by"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  approvedAt: timestamp("approved_at"),
}, (table) => [
  index("idx_analytics_config_type").on(table.configType),
  index("idx_analytics_config_org").on(table.organizationId),
  index("idx_analytics_config_data_source").on(table.dataSourceType),
  index("idx_analytics_config_active").on(table.isActive),
]);

// Business Intelligence Dashboards - Dashboard definition and layout administration
export const businessIntelligenceDashboards = pgTable("business_intelligence_dashboards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Dashboard Identity
  dashboardName: varchar("dashboard_name", { length: 200 }).notNull(),
  dashboardType: dashboardTypeEnum("dashboard_type").notNull(),
  dashboardSlug: varchar("dashboard_slug", { length: 100 }).unique().notNull(),
  description: text("description"),
  
  // Organization Context
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id),
  tenantId: varchar("tenant_id"),
  isGlobal: boolean("is_global").default(false), // Available to all organizations
  
  // Layout Configuration
  layoutConfig: jsonb("layout_config").notNull(), // Dashboard layout definition
  widgetConfiguration: jsonb("widget_configuration").default(sql`'[]'::jsonb`), // Widget configurations
  theme: varchar("theme", { length: 50 }).default('default'),
  responsiveBreakpoints: jsonb("responsive_breakpoints").default(sql`'{}'::jsonb`),
  
  // Data Integration
  dataSources: text("data_sources").array(), // Connected data sources
  defaultFilters: jsonb("default_filters").default(sql`'{}'::jsonb`),
  globalParameters: jsonb("global_parameters").default(sql`'{}'::jsonb`),
  
  // Access Control
  accessLevel: varchar("access_level", { length: 50 }).default('private'),
  allowedRoles: text("allowed_roles").array(),
  allowedUsers: text("allowed_users").array(),
  guestAccessEnabled: boolean("guest_access_enabled").default(false),
  
  // Performance Configuration
  autoRefreshEnabled: boolean("auto_refresh_enabled").default(true),
  refreshIntervalSeconds: integer("refresh_interval_seconds").default(300),
  lazyLoadingEnabled: boolean("lazy_loading_enabled").default(true),
  cacheStrategy: varchar("cache_strategy", { length: 50 }).default('smart'),
  
  // Publishing and Status
  isPublished: boolean("is_published").default(false),
  publishedVersion: varchar("published_version", { length: 20 }),
  draftChanges: jsonb("draft_changes").default(sql`'{}'::jsonb`),
  lastPublishedAt: timestamp("last_published_at"),
  
  // Usage Analytics
  viewCount: integer("view_count").default(0),
  lastViewedAt: timestamp("last_viewed_at"),
  averageLoadTime: decimal("average_load_time", { precision: 8, scale: 3 }),
  
  // Management
  isActive: boolean("is_active").default(true),
  createdBy: varchar("created_by").notNull(),
  updatedBy: varchar("updated_by"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_dashboard_type").on(table.dashboardType),
  index("idx_dashboard_org").on(table.organizationId),
  index("idx_dashboard_slug").on(table.dashboardSlug),
  index("idx_dashboard_published").on(table.isPublished),
  index("idx_dashboard_access").on(table.accessLevel),
  index("idx_dashboard_active").on(table.isActive),
]);

// Report Scheduling Configuration - Automated report generation and delivery management
export const reportSchedulingConfiguration = pgTable("report_scheduling_configuration", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Report Identity
  reportName: varchar("report_name", { length: 200 }).notNull(),
  reportType: varchar("report_type", { length: 100 }).notNull(), // Links to ReportType from ReportExportService
  reportDescription: text("report_description"),
  
  // Organization Context
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id),
  tenantId: varchar("tenant_id"),
  dashboardId: varchar("dashboard_id").references(() => businessIntelligenceDashboards.id),
  
  // Scheduling Configuration
  scheduleFrequency: scheduleFrequencyEnum("schedule_frequency").notNull(),
  cronExpression: varchar("cron_expression", { length: 100 }), // For complex schedules
  timezone: varchar("timezone", { length: 50 }).default('UTC'),
  executionTimeHour: integer("execution_time_hour").default(8), // Hour of day to execute
  executionDaysOfWeek: text("execution_days_of_week").array(), // ['monday', 'wednesday', 'friday']
  
  // Data Configuration
  dataSourceFilters: jsonb("data_source_filters").default(sql`'{}'::jsonb`),
  dateRangeType: varchar("date_range_type", { length: 50 }).default('relative'), // 'relative', 'absolute', 'rolling'
  dateRangeConfig: jsonb("date_range_config").default(sql`'{}'::jsonb`), // Date range configuration
  includeVisualization: boolean("include_visualization").default(true),
  dataAggregationLevel: varchar("data_aggregation_level", { length: 50 }).default('summary'),
  
  // Output Configuration
  outputFormats: reportFormatEnum("output_formats").array().default(sql`ARRAY['pdf']`),
  includeCoverPage: boolean("include_cover_page").default(true),
  includeExecutiveSummary: boolean("include_executive_summary").default(true),
  customTemplate: varchar("custom_template", { length: 100 }),
  branding: jsonb("branding").default(sql`'{}'::jsonb`), // Logo, colors, fonts
  
  // Delivery Configuration
  deliveryMethods: deliveryMethodEnum("delivery_methods").array().default(sql`ARRAY['email']`),
  recipientEmails: text("recipient_emails").array(),
  recipientWebhooks: text("recipient_webhooks").array(),
  deliverySubject: varchar("delivery_subject", { length: 200 }),
  deliveryMessage: text("delivery_message"),
  
  // Advanced Settings
  retryAttempts: integer("retry_attempts").default(3),
  retryDelayMinutes: integer("retry_delay_minutes").default(30),
  maxFileSizeMB: integer("max_file_size_mb").default(50),
  compressionEnabled: boolean("compression_enabled").default(true),
  encryptionEnabled: boolean("encryption_enabled").default(false),
  
  // Status Tracking
  isActive: boolean("is_active").default(true),
  lastExecutionAt: timestamp("last_execution_at"),
  lastSuccessAt: timestamp("last_success_at"),
  lastFailureAt: timestamp("last_failure_at"),
  lastFailureReason: text("last_failure_reason"),
  nextScheduledAt: timestamp("next_scheduled_at"),
  executionCount: integer("execution_count").default(0),
  successCount: integer("success_count").default(0),
  failureCount: integer("failure_count").default(0),
  
  // Management
  createdBy: varchar("created_by").notNull(),
  updatedBy: varchar("updated_by"),
  approvedBy: varchar("approved_by"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  approvedAt: timestamp("approved_at"),
}, (table) => [
  index("idx_report_schedule_org").on(table.organizationId),
  index("idx_report_schedule_frequency").on(table.scheduleFrequency),
  index("idx_report_schedule_active").on(table.isActive),
  index("idx_report_schedule_next").on(table.nextScheduledAt),
  index("idx_report_schedule_dashboard").on(table.dashboardId),
]);

// Data Visualization Governance - Chart configuration and visualization standards
export const dataVisualizationGovernance = pgTable("data_visualization_governance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Visualization Identity
  visualizationName: varchar("visualization_name", { length: 200 }).notNull(),
  visualizationType: visualizationTypeEnum("visualization_type").notNull(),
  visualizationCode: varchar("visualization_code", { length: 50 }).unique().notNull(),
  description: text("description"),
  
  // Organization Context
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id),
  tenantId: varchar("tenant_id"),
  isGlobalStandard: boolean("is_global_standard").default(false),
  
  // Configuration Standards
  defaultConfiguration: jsonb("default_configuration").notNull(), // Default chart configuration
  styleGuidelines: jsonb("style_guidelines").default(sql`'{}'::jsonb`), // Colors, fonts, sizing
  dataRequirements: jsonb("data_requirements").default(sql`'{}'::jsonb`), // Required data structure
  validationRules: jsonb("validation_rules").default(sql`'[]'::jsonb`), // Data validation rules
  
  // Brand and Design Standards
  colorPalette: text("color_palette").array(), // Standard color codes
  fontFamily: varchar("font_family", { length: 100 }).default('Arial, sans-serif'),
  brandingElements: jsonb("branding_elements").default(sql`'{}'::jsonb`), // Logo positioning, etc.
  responsiveSettings: jsonb("responsive_settings").default(sql`'{}'::jsonb`),
  
  // Performance Guidelines
  maxDataPoints: integer("max_data_points").default(1000),
  recommendedRefreshRate: integer("recommended_refresh_rate").default(300), // seconds
  performanceThresholds: jsonb("performance_thresholds").default(sql`'{}'::jsonb`),
  
  // Accessibility Standards
  accessibilityCompliant: boolean("accessibility_compliant").default(true),
  colorBlindFriendly: boolean("color_blind_friendly").default(true),
  screenReaderSupport: boolean("screen_reader_support").default(true),
  altTextTemplate: text("alt_text_template"),
  
  // Usage Permissions
  allowedUserRoles: text("allowed_user_roles").array(),
  restrictedDataSources: text("restricted_data_sources").array(),
  approvalRequired: boolean("approval_required").default(false),
  
  // Quality Control
  isApproved: boolean("is_approved").default(false),
  qualityScore: decimal("quality_score", { precision: 3, scale: 2 }),
  usageCount: integer("usage_count").default(0),
  performanceRating: decimal("performance_rating", { precision: 3, scale: 2 }),
  
  // Management
  isActive: boolean("is_active").default(true),
  version: varchar("version", { length: 20 }).default('1.0.0'),
  createdBy: varchar("created_by").notNull(),
  updatedBy: varchar("updated_by"),
  approvedBy: varchar("approved_by"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  approvedAt: timestamp("approved_at"),
}, (table) => [
  index("idx_visualization_type").on(table.visualizationType),
  index("idx_visualization_org").on(table.organizationId),
  index("idx_visualization_code").on(table.visualizationCode),
  index("idx_visualization_approved").on(table.isApproved),
  index("idx_visualization_global").on(table.isGlobalStandard),
  index("idx_visualization_active").on(table.isActive),
]);

// KPI Monitoring Configuration - Key performance indicator tracking and alerting
export const kpiMonitoringConfiguration = pgTable("kpi_monitoring_configuration", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // KPI Identity
  kpiName: varchar("kpi_name", { length: 200 }).notNull(),
  kpiCode: varchar("kpi_code", { length: 50 }).unique().notNull(),
  kpiCategory: kpiCategoryEnum("kpi_category").notNull(),
  description: text("description"),
  businessContext: text("business_context"),
  
  // Organization Context
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id),
  tenantId: varchar("tenant_id"),
  ownerId: varchar("owner_id"), // User responsible for this KPI
  departmentId: varchar("department_id"),
  
  // Calculation Configuration
  calculationMethod: varchar("calculation_method", { length: 100 }).notNull(),
  calculationFormula: text("calculation_formula"), // Formula or SQL query
  dataSourceQuery: text("data_source_query"), // Query to get raw data
  aggregationPeriod: varchar("aggregation_period", { length: 50 }).default('daily'),
  calculationFrequency: scheduleFrequencyEnum("calculation_frequency").default('daily'),
  
  // Data Source Configuration
  primaryDataSource: dataSourceTypeEnum("primary_data_source").notNull(),
  secondaryDataSources: text("secondary_data_sources").array(),
  dataSourceJoinKeys: jsonb("data_source_join_keys").default(sql`'{}'::jsonb`),
  dataValidationRules: jsonb("data_validation_rules").default(sql`'[]'::jsonb`),
  
  // Target and Thresholds
  targetValue: decimal("target_value", { precision: 15, scale: 4 }),
  targetType: varchar("target_type", { length: 50 }).default('absolute'), // 'absolute', 'percentage', 'ratio'
  lowThreshold: decimal("low_threshold", { precision: 15, scale: 4 }),
  mediumThreshold: decimal("medium_threshold", { precision: 15, scale: 4 }),
  highThreshold: decimal("high_threshold", { precision: 15, scale: 4 }),
  criticalThreshold: decimal("critical_threshold", { precision: 15, scale: 4 }),
  
  // Alerting Configuration
  alertingEnabled: boolean("alerting_enabled").default(true),
  alertThresholds: jsonb("alert_thresholds").default(sql`'{}'::jsonb`),
  alertChannels: text("alert_channels").array().default(sql`ARRAY['email']`),
  alertRecipients: text("alert_recipients").array(),
  alertFrequency: varchar("alert_frequency", { length: 50 }).default('immediate'),
  
  // Trending and Forecasting
  trendingEnabled: boolean("trending_enabled").default(true),
  trendLookbackDays: integer("trend_lookback_days").default(30),
  forecastingEnabled: boolean("forecasting_enabled").default(false),
  forecastHorizonDays: integer("forecast_horizon_days").default(30),
  seasonalityAdjustment: boolean("seasonality_adjustment").default(false),
  
  // Visualization Preferences
  defaultVisualization: visualizationTypeEnum("default_visualization").default('line_chart'),
  displayFormat: varchar("display_format", { length: 50 }).default('number'),
  unitOfMeasure: varchar("unit_of_measure", { length: 50 }),
  decimalPlaces: integer("decimal_places").default(2),
  
  // Status and Performance
  isActive: boolean("is_active").default(true),
  currentValue: decimal("current_value", { precision: 15, scale: 4 }),
  lastCalculatedAt: timestamp("last_calculated_at"),
  lastAlertAt: timestamp("last_alert_at"),
  calculationDurationMs: integer("calculation_duration_ms"),
  dataQualityScore: decimal("data_quality_score", { precision: 3, scale: 2 }),
  
  // Management
  createdBy: varchar("created_by").notNull(),
  updatedBy: varchar("updated_by"),
  approvedBy: varchar("approved_by"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  approvedAt: timestamp("approved_at"),
}, (table) => [
  index("idx_kpi_category").on(table.kpiCategory),
  index("idx_kpi_org").on(table.organizationId),
  index("idx_kpi_code").on(table.kpiCode),
  index("idx_kpi_data_source").on(table.primaryDataSource),
  index("idx_kpi_calculation_frequency").on(table.calculationFrequency),
  index("idx_kpi_active").on(table.isActive),
  index("idx_kpi_last_calculated").on(table.lastCalculatedAt),
]);

// Analytics & Reporting Audit Logs - Comprehensive admin activity tracking
export const analyticsReportingAuditLogs = pgTable("analytics_reporting_audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Actor Information
  adminUserId: varchar("admin_user_id").notNull(),
  adminUserEmail: varchar("admin_user_email"),
  adminRole: varchar("admin_role", { length: 50 }),
  adminName: varchar("admin_name", { length: 200 }),
  
  // Organization Context
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id),
  tenantId: varchar("tenant_id"),
  
  // Action Details
  action: analyticsReportingAuditActionEnum("action").notNull(),
  resourceType: varchar("resource_type", { length: 100 }).notNull(), // 'dashboard', 'kpi', 'report', 'visualization'
  resourceId: varchar("resource_id", { length: 100 }),
  resourceName: varchar("resource_name", { length: 200 }),
  
  // Context Information
  analyticsDomain: varchar("analytics_domain", { length: 100 }), // 'business_intelligence', 'operational_metrics', etc.
  affectedSystems: text("affected_systems").array(),
  impactAssessment: varchar("impact_assessment", { length: 50 }), // 'low', 'medium', 'high', 'critical'
  
  // Change Tracking
  beforeState: jsonb("before_state"),
  afterState: jsonb("after_state"),
  changeDescription: text("change_description"),
  businessJustification: text("business_justification"),
  
  // Performance Impact
  performanceImpact: boolean("performance_impact").default(false),
  affectedDashboards: text("affected_dashboards").array(),
  affectedReports: text("affected_reports").array(),
  dataQualityImpact: varchar("data_quality_impact", { length: 50 }),
  
  // Technical Context
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  sessionId: varchar("session_id", { length: 100 }),
  apiEndpoint: varchar("api_endpoint", { length: 200 }),
  requestMethod: varchar("request_method", { length: 10 }),
  requestPayload: jsonb("request_payload"),
  responseCode: integer("response_code"),
  responseTime: integer("response_time"), // milliseconds
  
  // Data Governance
  dataSourcesAccessed: text("data_sources_accessed").array(),
  sensitiveDataAccessed: boolean("sensitive_data_accessed").default(false),
  dataExportPerformed: boolean("data_export_performed").default(false),
  complianceImpact: boolean("compliance_impact").default(false),
  
  // Results and Quality
  operationSuccess: boolean("operation_success").default(true),
  errorMessage: text("error_message"),
  warningMessage: text("warning_message"),
  validationErrors: jsonb("validation_errors").default(sql`'[]'::jsonb`),
  
  // Alert Configuration
  alertGenerated: boolean("alert_generated").default(false),
  alertLevel: alertSeverityEnum("alert_level"),
  stakeholdersNotified: text("stakeholders_notified").array(),
  escalationRequired: boolean("escalation_required").default(false),
  
  // Timestamps
  occurredAt: timestamp("occurred_at").defaultNow(),
  reportedAt: timestamp("reported_at").defaultNow(),
  
  // Additional Metadata
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
  tags: text("tags").array(),
}, (table) => [
  index("idx_analytics_audit_admin").on(table.adminUserId),
  index("idx_analytics_audit_org").on(table.organizationId),
  index("idx_analytics_audit_action").on(table.action),
  index("idx_analytics_audit_resource").on(table.resourceType, table.resourceId),
  index("idx_analytics_audit_domain").on(table.analyticsDomain),
  index("idx_analytics_audit_sensitive").on(table.sensitiveDataAccessed),
  index("idx_analytics_audit_export").on(table.dataExportPerformed),
  index("idx_analytics_audit_compliance").on(table.complianceImpact),
  index("idx_analytics_audit_occurred").on(table.occurredAt),
  index("idx_analytics_audit_success").on(table.operationSuccess),
]);

// ==================================================================================
// PROMOTIONS & CAMPAIGNS ADMIN GOVERNANCE SCHEMA
// Comprehensive marketing management and campaign administration system
// ==================================================================================

// Promotions & Campaigns Admin Enums (moved to top of file to avoid forward reference issues)

export const audienceSegmentTypeEnum = pgEnum('audience_segment_type', ['demographic', 'behavioral', 'geographic', 'psychographic', 'transactional', 'engagement', 'lifecycle_stage']);
export const segmentationCriteriaEnum = pgEnum('segmentation_criteria', ['age_range', 'gender', 'location', 'purchase_history', 'engagement_level', 'device_type', 'payment_method', 'language_preference', 'mobile_network']);

// Removed duplicate - using support-specific version in Support Management section
export const contentStatusEnum = pgEnum('content_status', ['draft', 'pending_approval', 'approved', 'rejected', 'archived', 'in_use']);
export const localizationStatusEnum = pgEnum('localization_status', ['not_required', 'pending', 'in_progress', 'completed', 'needs_review']);

export const campaignMetricTypeEnum = pgEnum('campaign_metric_type', ['impressions', 'clicks', 'conversions', 'revenue', 'engagement_rate', 'click_through_rate', 'conversion_rate', 'cost_per_acquisition', 'return_on_ad_spend', 'customer_lifetime_value']);
export const abTestStatusEnum = pgEnum('ab_test_status', ['draft', 'running', 'completed', 'statistical_significance_reached', 'cancelled']);
export const creativeFormatEnum = pgEnum('creative_format', ['banner', 'popup', 'inline', 'fullscreen', 'carousel', 'video_overlay', 'native']);

// Ghana-Specific Marketing Enums
export const ghanaLanguageEnum = pgEnum('ghana_language', ['english', 'twi', 'ga', 'ewe', 'hausa', 'dagbani', 'frafra']);
export const ghanaCulturalEventEnum = pgEnum('ghana_cultural_event', ['independence_day', 'farmers_day', 'christmas', 'easter', 'ramadan', 'eid', 'new_year', 'founders_day', 'harvest_season', 'market_day']);
export const mobileNetworkEnum = pgEnum('mobile_network', ['mtn', 'vodafone', 'airteltigo', 'glo']);
export const paymentMethodPreferenceEnum = pgEnum('payment_method_preference', ['mtn_momo', 'vodafone_cash', 'airteltigo_money', 'cash_on_delivery', 'bank_transfer']);

// Promotions & Campaigns Admin Tables

// Campaign Management
export const promotionsCampaigns = pgTable("promotions_campaigns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Campaign Basic Information
  campaignName: varchar("campaign_name", { length: 200 }).notNull(),
  campaignDescription: text("campaign_description"),
  campaignType: campaignTypeEnum("campaign_type").notNull(),
  campaignStatus: campaignStatusEnum("campaign_status").default('draft'),
  campaignPriority: campaignPriorityEnum("campaign_priority").default('medium'),
  
  // Campaign Targeting & Channels
  targetChannels: campaignChannelEnum("target_channels").array().notNull(),
  primaryChannel: campaignChannelEnum("primary_channel").notNull(),
  
  // Campaign Scheduling & Duration
  scheduledStartDate: timestamp("scheduled_start_date"),
  scheduledEndDate: timestamp("scheduled_end_date"),
  actualStartDate: timestamp("actual_start_date"),
  actualEndDate: timestamp("actual_end_date"),
  
  // Budget & Investment
  budgetAmount: decimal("budget_amount", { precision: 12, scale: 2 }),
  budgetCurrency: varchar("budget_currency", { length: 3 }).default('GHS'),
  spentAmount: decimal("spent_amount", { precision: 12, scale: 2 }).default('0'),
  
  // Targeting Configuration
  audienceSegmentIds: text("audience_segment_ids").array(),
  geographicTargeting: jsonb("geographic_targeting"), // Ghana regions, cities
  demographicTargeting: jsonb("demographic_targeting"),
  behavioralTargeting: jsonb("behavioral_targeting"),
  
  // A/B Testing Configuration
  isAbTestEnabled: boolean("is_ab_test_enabled").default(false),
  abTestConfiguration: jsonb("ab_test_configuration"),
  
  // Ghana-Specific Configuration
  ghanaLanguageTargeting: ghanaLanguageEnum("ghana_language_targeting").array(),
  culturalEventAssociation: ghanaCulturalEventEnum("cultural_event_association"),
  mobileNetworkTargeting: mobileNetworkEnum("mobile_network_targeting").array(),
  
  // Organization Context
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id),
  tenantId: varchar("tenant_id"),
  
  // Campaign Goals & KPIs
  primaryGoal: varchar("primary_goal", { length: 100 }), // 'awareness', 'conversion', 'retention', 'engagement'
  targetMetrics: jsonb("target_metrics"), // Expected KPIs and benchmarks
  
  // Admin & Audit
  createdBy: integer("created_by").notNull(),
  updatedBy: integer("updated_by"),
  approvedBy: integer("approved_by"),
  approvedAt: timestamp("approved_at"),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  
  // Campaign Performance Summary
  totalImpressions: integer("total_impressions").default(0),
  totalClicks: integer("total_clicks").default(0),
  totalConversions: integer("total_conversions").default(0),
  totalRevenue: decimal("total_revenue", { precision: 12, scale: 2 }).default('0'),
  
  // Metadata
  tags: text("tags").array(),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
  isActive: boolean("is_active").default(true),
}, (table) => [
  index("idx_promotions_campaigns_status").on(table.campaignStatus),
  index("idx_promotions_campaigns_type").on(table.campaignType),
  index("idx_promotions_campaigns_org").on(table.organizationId),
  index("idx_promotions_campaigns_dates").on(table.scheduledStartDate, table.scheduledEndDate),
  index("idx_promotions_campaigns_channel").on(table.primaryChannel),
  index("idx_promotions_campaigns_active").on(table.isActive),
  index("idx_promotions_campaigns_creator").on(table.createdBy),
]);

// Promotion Management
export const promotionsManagement = pgTable("promotions_management", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Promotion Basic Information
  promotionName: varchar("promotion_name", { length: 200 }).notNull(),
  promotionDescription: text("promotion_description"),
  promotionType: promotionTypeEnum("promotion_type").notNull(),
  promotionStatus: promotionStatusEnum("promotion_status").default('draft'),
  promotionScope: promotionScopeEnum("promotion_scope").notNull(),
  
  // Promotion Rules & Configuration
  discountValue: decimal("discount_value", { precision: 12, scale: 2 }),
  discountUnit: varchar("discount_unit", { length: 20 }), // 'percentage', 'fixed_amount', 'points'
  minimumOrderValue: decimal("minimum_order_value", { precision: 12, scale: 2 }),
  maximumDiscountAmount: decimal("maximum_discount_amount", { precision: 12, scale: 2 }),
  
  // Usage & Limitations
  usageLimit: integer("usage_limit"),
  usagePerUser: integer("usage_per_user"),
  currentUsageCount: integer("current_usage_count").default(0),
  
  // Promo Codes
  promoCode: varchar("promo_code", { length: 50 }),
  isPromoCodeRequired: boolean("is_promo_code_required").default(false),
  promoCodePrefix: varchar("promo_code_prefix", { length: 20 }),
  
  // Validity Period
  validFrom: timestamp("valid_from").notNull(),
  validUntil: timestamp("valid_until").notNull(),
  timezone: varchar("timezone", { length: 50 }).default('Africa/Accra'),
  
  // Targeting & Conditions
  applicableProducts: text("applicable_products").array(),
  applicableCategories: text("applicable_categories").array(),
  applicableSellers: text("applicable_sellers").array(),
  excludedProducts: text("excluded_products").array(),
  
  // Customer Eligibility
  eligibleUserSegments: text("eligible_user_segments").array(),
  eligibleUserIds: text("eligible_user_ids").array(),
  firstTimeBuyersOnly: boolean("first_time_buyers_only").default(false),
  loyaltyTierRequirement: buyerLevelEnum("loyalty_tier_requirement"),
  
  // Ghana-Specific Promotion Features
  regionsApplicable: text("regions_applicable").array(), // Greater Accra, Ashanti, etc.
  mobileNetworkOffers: jsonb("mobile_network_offers"), // Special offers by network
  culturalEventPromotion: ghanaCulturalEventEnum("cultural_event_promotion"),
  localLanguagePromotion: ghanaLanguageEnum("local_language_promotion").array(),
  
  // Associated Campaign
  campaignId: varchar("campaign_id").references(() => promotionsCampaigns.id),
  
  // Organization Context
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id),
  tenantId: varchar("tenant_id"),
  
  // Performance Tracking
  totalRedemptions: integer("total_redemptions").default(0),
  totalSavingsProvided: decimal("total_savings_provided", { precision: 12, scale: 2 }).default('0'),
  averageOrderValue: decimal("average_order_value", { precision: 12, scale: 2 }),
  conversionRate: decimal("conversion_rate", { precision: 5, scale: 4 }),
  
  // Admin & Audit
  createdBy: integer("created_by").notNull(),
  updatedBy: integer("updated_by"),
  approvedBy: integer("approved_by"),
  approvedAt: timestamp("approved_at"),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  
  // Metadata
  tags: text("tags").array(),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
  isActive: boolean("is_active").default(true),
}, (table) => [
  index("idx_promotions_management_status").on(table.promotionStatus),
  index("idx_promotions_management_type").on(table.promotionType),
  index("idx_promotions_management_code").on(table.promoCode),
  index("idx_promotions_management_validity").on(table.validFrom, table.validUntil),
  index("idx_promotions_management_campaign").on(table.campaignId),
  index("idx_promotions_management_org").on(table.organizationId),
  index("idx_promotions_management_scope").on(table.promotionScope),
  index("idx_promotions_management_active").on(table.isActive),
]);

// Audience Segmentation & Targeting
export const audienceSegments: any = pgTable("audience_segments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Segment Basic Information
  segmentName: varchar("segment_name", { length: 200 }).notNull(),
  segmentDescription: text("segment_description"),
  segmentType: audienceSegmentTypeEnum("segment_type").notNull(),
  
  // Segmentation Rules & Criteria
  segmentationRules: jsonb("segmentation_rules").notNull(), // Complex filtering logic
  criteria: segmentationCriteriaEnum("criteria").array().notNull(),
  filterConditions: jsonb("filter_conditions").notNull(),
  
  // Ghana-Specific Segmentation
  ghanaRegionTargeting: text("ghana_region_targeting").array(),
  ghanaLanguagePreferences: ghanaLanguageEnum("ghana_language_preferences").array(),
  mobileNetworkUsage: mobileNetworkEnum("mobile_network_usage").array(),
  paymentMethodPreferences: paymentMethodPreferenceEnum("payment_method_preferences").array(),
  
  // Segment Size & Dynamics
  estimatedSize: integer("estimated_size"),
  actualSize: integer("actual_size"),
  lastSizeUpdate: timestamp("last_size_update"),
  isRealTimeUpdated: boolean("is_real_time_updated").default(false),
  
  // Lookalike & Expansion
  isLookalikeSegment: boolean("is_lookalike_segment").default(false),
  sourceSegmentId: varchar("source_segment_id").references((): any => audienceSegments.id),
  similarityThreshold: decimal("similarity_threshold", { precision: 3, scale: 2 }),
  
  // Organization Context
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id),
  tenantId: varchar("tenant_id"),
  
  // Performance & Usage
  campaignsUsedIn: text("campaigns_used_in").array(),
  averageEngagementRate: decimal("average_engagement_rate", { precision: 5, scale: 4 }),
  averageConversionRate: decimal("average_conversion_rate", { precision: 5, scale: 4 }),
  
  // Admin & Audit
  createdBy: integer("created_by").notNull(),
  updatedBy: integer("updated_by"),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  lastUsedAt: timestamp("last_used_at"),
  
  // Metadata
  tags: text("tags").array(),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
  isActive: boolean("is_active").default(true),
}, (table) => [
  index("idx_audience_segments_type").on(table.segmentType),
  index("idx_audience_segments_org").on(table.organizationId),
  index("idx_audience_segments_size").on(table.actualSize),
  index("idx_audience_segments_lookalike").on(table.isLookalikeSegment),
  index("idx_audience_segments_active").on(table.isActive),
  index("idx_audience_segments_creator").on(table.createdBy),
]);

// Campaign Content & Creative Management
export const campaignContent = pgTable("campaign_content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Content Basic Information
  contentName: varchar("content_name", { length: 200 }).notNull(),
  contentDescription: text("content_description"),
  contentType: contentTypeEnum("content_type").notNull(),
  contentStatus: contentStatusEnum("content_status").default('draft'),
  
  // Content Details
  primaryText: text("primary_text"),
  secondaryText: text("secondary_text"),
  callToActionText: varchar("call_to_action_text", { length: 100 }),
  callToActionUrl: text("call_to_action_url"),
  
  // Media & Assets
  imageUrls: text("image_urls").array(),
  videoUrls: text("video_urls").array(),
  audioUrls: text("audio_urls").array(),
  documentUrls: text("document_urls").array(),
  
  // Design & Format
  creativeFormat: creativeFormatEnum("creative_format"),
  brandColors: text("brand_colors").array(),
  fontFamily: varchar("font_family", { length: 100 }),
  fontSize: integer("font_size"),
  backgroundColor: varchar("background_color", { length: 20 }),
  
  // Multi-Language & Localization
  primaryLanguage: ghanaLanguageEnum("primary_language").default('english'),
  localizedVersions: jsonb("localized_versions"), // Different language versions
  localizationStatus: localizationStatusEnum("localization_status").default('not_required'),
  
  // Associated Campaign
  campaignId: varchar("campaign_id").references(() => promotionsCampaigns.id),
  
  // Channel-Specific Adaptations
  smsVersion: text("sms_version"),
  whatsappVersion: text("whatsapp_version"),
  emailVersion: text("email_version"),
  pushNotificationVersion: text("push_notification_version"),
  inAppVersion: text("in_app_version"),
  
  // Ghana Cultural Adaptation
  culturalContext: jsonb("cultural_context"),
  localReferences: text("local_references").array(),
  culturalSensitivityChecked: boolean("cultural_sensitivity_checked").default(false),
  
  // Content Performance
  engagementRate: decimal("engagement_rate", { precision: 5, scale: 4 }),
  clickThroughRate: decimal("click_through_rate", { precision: 5, scale: 4 }),
  conversionRate: decimal("conversion_rate", { precision: 5, scale: 4 }),
  
  // Approval Workflow
  needsApproval: boolean("needs_approval").default(true),
  approvalWorkflowStage: varchar("approval_workflow_stage", { length: 50 }),
  approverComments: text("approver_comments"),
  
  // Organization Context
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id),
  tenantId: varchar("tenant_id"),
  
  // Admin & Audit
  createdBy: integer("created_by").notNull(),
  updatedBy: integer("updated_by"),
  approvedBy: integer("approved_by"),
  approvedAt: timestamp("approved_at"),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  
  // Metadata
  tags: text("tags").array(),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
  isActive: boolean("is_active").default(true),
}, (table) => [
  index("idx_campaign_content_status").on(table.contentStatus),
  index("idx_campaign_content_type").on(table.contentType),
  index("idx_campaign_content_campaign").on(table.campaignId),
  index("idx_campaign_content_language").on(table.primaryLanguage),
  index("idx_campaign_content_org").on(table.organizationId),
  index("idx_campaign_content_active").on(table.isActive),
]);

// Campaign Analytics & Performance Tracking
export const campaignAnalytics = pgTable("campaign_analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Analytics Basic Information
  campaignId: varchar("campaign_id").references(() => promotionsCampaigns.id).notNull(),
  promotionId: varchar("promotion_id").references(() => promotionsManagement.id),
  contentId: varchar("content_id").references(() => campaignContent.id),
  
  // Measurement Period
  measurementDate: date("measurement_date").notNull(),
  measurementHour: integer("measurement_hour"), // For hourly tracking
  
  // Core Performance Metrics
  impressions: integer("impressions").default(0),
  clicks: integer("clicks").default(0),
  conversions: integer("conversions").default(0),
  revenue: decimal("revenue", { precision: 12, scale: 2 }).default('0'),
  
  // Engagement Metrics
  engagements: integer("engagements").default(0),
  shares: integer("shares").default(0),
  saves: integer("saves").default(0),
  comments: integer("comments").default(0),
  
  // Calculated Performance Indicators
  clickThroughRate: decimal("click_through_rate", { precision: 5, scale: 4 }),
  conversionRate: decimal("conversion_rate", { precision: 5, scale: 4 }),
  costPerClick: decimal("cost_per_click", { precision: 8, scale: 4 }),
  costPerAcquisition: decimal("cost_per_acquisition", { precision: 8, scale: 4 }),
  returnOnAdSpend: decimal("return_on_ad_spend", { precision: 8, scale: 4 }),
  
  // Channel-Specific Metrics
  channelBreakdown: jsonb("channel_breakdown"), // Performance by channel
  deviceBreakdown: jsonb("device_breakdown"), // Performance by device type
  
  // Ghana-Specific Analytics
  regionBreakdown: jsonb("region_breakdown"), // Performance by Ghana regions
  languageBreakdown: jsonb("language_breakdown"), // Performance by language
  mobileNetworkBreakdown: jsonb("mobile_network_breakdown"), // Performance by network
  paymentMethodBreakdown: jsonb("payment_method_breakdown"), // Performance by payment method
  
  // Audience Insights
  audienceSegmentPerformance: jsonb("audience_segment_performance"),
  demographicBreakdown: jsonb("demographic_breakdown"),
  behavioralInsights: jsonb("behavioral_insights"),
  
  // Attribution Tracking
  firstTouchAttribution: decimal("first_touch_attribution", { precision: 12, scale: 2 }),
  lastTouchAttribution: decimal("last_touch_attribution", { precision: 12, scale: 2 }),
  linearAttribution: decimal("linear_attribution", { precision: 12, scale: 2 }),
  
  // Organization Context
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id),
  tenantId: varchar("tenant_id"),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  
  // Metadata
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
}, (table) => [
  index("idx_campaign_analytics_campaign").on(table.campaignId),
  index("idx_campaign_analytics_date").on(table.measurementDate),
  index("idx_campaign_analytics_org").on(table.organizationId),
  index("idx_campaign_analytics_promotion").on(table.promotionId),
  index("idx_campaign_analytics_content").on(table.contentId),
  uniqueIndex("idx_campaign_analytics_unique").on(table.campaignId, table.measurementDate, table.measurementHour),
]);

// A/B Testing & Experimentation
export const abTestExperiments = pgTable("ab_test_experiments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Experiment Basic Information
  experimentName: varchar("experiment_name", { length: 200 }).notNull(),
  experimentDescription: text("experiment_description"),
  experimentStatus: abTestStatusEnum("experiment_status").default('draft'),
  
  // Associated Campaign & Content
  campaignId: varchar("campaign_id").references(() => promotionsCampaigns.id).notNull(),
  controlContentId: varchar("control_content_id").references(() => campaignContent.id).notNull(),
  variantContentIds: text("variant_content_ids").array().notNull(),
  
  // Test Configuration
  trafficSplit: jsonb("traffic_split").notNull(), // Distribution percentages
  minimumSampleSize: integer("minimum_sample_size"),
  confidenceLevel: decimal("confidence_level", { precision: 3, scale: 2 }).default('95'),
  statisticalPower: decimal("statistical_power", { precision: 3, scale: 2 }).default('80'),
  
  // Test Period
  testStartDate: timestamp("test_start_date"),
  testEndDate: timestamp("test_end_date"),
  actualStartDate: timestamp("actual_start_date"),
  actualEndDate: timestamp("actual_end_date"),
  
  // Primary Metrics & Goals
  primaryMetric: campaignMetricTypeEnum("primary_metric").notNull(),
  secondaryMetrics: campaignMetricTypeEnum("secondary_metrics").array(),
  successCriteria: jsonb("success_criteria"),
  
  // Statistical Results
  statisticalSignificanceReached: boolean("statistical_significance_reached").default(false),
  significanceLevel: decimal("significance_level", { precision: 5, scale: 4 }),
  winningVariant: varchar("winning_variant", { length: 100 }),
  confidenceInterval: jsonb("confidence_interval"),
  
  // Performance Comparison
  controlPerformance: jsonb("control_performance"),
  variantPerformance: jsonb("variant_performance"),
  relativeImprovement: decimal("relative_improvement", { precision: 8, scale: 4 }),
  
  // Organization Context
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id),
  tenantId: varchar("tenant_id"),
  
  // Admin & Audit
  createdBy: integer("created_by").notNull(),
  updatedBy: integer("updated_by"),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  
  // Metadata
  tags: text("tags").array(),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
  isActive: boolean("is_active").default(true),
}, (table) => [
  index("idx_ab_test_experiments_status").on(table.experimentStatus),
  index("idx_ab_test_experiments_campaign").on(table.campaignId),
  index("idx_ab_test_experiments_org").on(table.organizationId),
  index("idx_ab_test_experiments_significance").on(table.statisticalSignificanceReached),
  index("idx_ab_test_experiments_active").on(table.isActive),
]);

// Promotions & Campaigns Admin Audit Logs
export const promotionsCampaignsAuditLogs = pgTable("promotions_campaigns_audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Actor Information
  adminUserId: varchar("admin_user_id").notNull(),
  adminUserEmail: varchar("admin_user_email"),
  adminRole: varchar("admin_role", { length: 50 }),
  adminName: varchar("admin_name", { length: 200 }),
  
  // Organization Context
  organizationId: varchar("organization_id").references(() => enterpriseOrganizations.id),
  tenantId: varchar("tenant_id"),
  
  // Action Details
  action: varchar("action", { length: 100 }).notNull(), // 'campaign_created', 'promotion_activated', etc.
  resourceType: varchar("resource_type", { length: 100 }).notNull(), // 'campaign', 'promotion', 'segment', 'content'
  resourceId: varchar("resource_id", { length: 100 }),
  resourceName: varchar("resource_name", { length: 200 }),
  
  // Context Information
  marketingDomain: varchar("marketing_domain", { length: 100 }), // 'campaigns', 'promotions', 'analytics'
  affectedSystems: text("affected_systems").array(),
  impactAssessment: varchar("impact_assessment", { length: 50 }), // 'low', 'medium', 'high', 'critical'
  
  // Change Tracking
  beforeState: jsonb("before_state"),
  afterState: jsonb("after_state"),
  changeDescription: text("change_description"),
  businessJustification: text("business_justification"),
  
  // Campaign & Promotion Impact
  budgetImpact: decimal("budget_impact", { precision: 12, scale: 2 }),
  audienceImpact: integer("audience_impact"), // Number of users affected
  revenueImpact: decimal("revenue_impact", { precision: 12, scale: 2 }),
  
  // Ghana-Specific Impact
  ghanaRegionsAffected: text("ghana_regions_affected").array(),
  localLanguagesAffected: ghanaLanguageEnum("local_languages_affected").array(),
  culturalSensitivityCheck: boolean("cultural_sensitivity_check").default(false),
  
  // Technical Context
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  sessionId: varchar("session_id", { length: 100 }),
  apiEndpoint: varchar("api_endpoint", { length: 200 }),
  requestMethod: varchar("request_method", { length: 10 }),
  requestPayload: jsonb("request_payload"),
  responseCode: integer("response_code"),
  responseTime: integer("response_time"), // milliseconds
  
  // Data Governance
  dataSourcesAccessed: text("data_sources_accessed").array(),
  personalDataAccessed: boolean("personal_data_accessed").default(false),
  marketingDataExported: boolean("marketing_data_exported").default(false),
  gdprCompliance: boolean("gdpr_compliance").default(true),
  
  // Results and Quality
  operationSuccess: boolean("operation_success").default(true),
  errorMessage: text("error_message"),
  warningMessage: text("warning_message"),
  validationErrors: jsonb("validation_errors").default(sql`'[]'::jsonb`),
  
  // Alert Configuration
  alertGenerated: boolean("alert_generated").default(false),
  alertLevel: auditSeverityEnum("alert_level"),
  stakeholdersNotified: text("stakeholders_notified").array(),
  escalationRequired: boolean("escalation_required").default(false),
  
  // Timestamps
  occurredAt: timestamp("occurred_at").defaultNow(),
  reportedAt: timestamp("reported_at").defaultNow(),
  
  // Additional Metadata
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`),
  tags: text("tags").array(),
}, (table) => [
  index("idx_promotions_audit_admin").on(table.adminUserId),
  index("idx_promotions_audit_org").on(table.organizationId),
  index("idx_promotions_audit_action").on(table.action),
  index("idx_promotions_audit_resource").on(table.resourceType, table.resourceId),
  index("idx_promotions_audit_domain").on(table.marketingDomain),
  index("idx_promotions_audit_personal_data").on(table.personalDataAccessed),
  index("idx_promotions_audit_occurred").on(table.occurredAt),
  index("idx_promotions_audit_success").on(table.operationSuccess),
]);

// ==================================================================================
// ANALYTICS & REPORTING ADMIN GOVERNANCE SCHEMA TYPES
// Complete type safety for business intelligence administration
// ==================================================================================

// Analytics & Reporting Admin Settings Types
export const insertAnalyticsReportingAdminSettingsSchema = createInsertSchema(analyticsReportingAdminSettings);
export type InsertAnalyticsReportingAdminSettings = z.infer<typeof insertAnalyticsReportingAdminSettingsSchema>;
export type AnalyticsReportingAdminSettings = typeof analyticsReportingAdminSettings.$inferSelect;

// Business Intelligence Dashboards Types
export const insertBusinessIntelligenceDashboardsSchema = createInsertSchema(businessIntelligenceDashboards);
export type InsertBusinessIntelligenceDashboards = z.infer<typeof insertBusinessIntelligenceDashboardsSchema>;
export type BusinessIntelligenceDashboards = typeof businessIntelligenceDashboards.$inferSelect;

// Report Scheduling Configuration Types
export const insertReportSchedulingConfigurationSchema = createInsertSchema(reportSchedulingConfiguration);
export type InsertReportSchedulingConfiguration = z.infer<typeof insertReportSchedulingConfigurationSchema>;
export type ReportSchedulingConfiguration = typeof reportSchedulingConfiguration.$inferSelect;

// Data Visualization Governance Types
export const insertDataVisualizationGovernanceSchema = createInsertSchema(dataVisualizationGovernance);
export type InsertDataVisualizationGovernance = z.infer<typeof insertDataVisualizationGovernanceSchema>;
export type DataVisualizationGovernance = typeof dataVisualizationGovernance.$inferSelect;

// KPI Monitoring Configuration Types
export const insertKpiMonitoringConfigurationSchema = createInsertSchema(kpiMonitoringConfiguration);
export type InsertKpiMonitoringConfiguration = z.infer<typeof insertKpiMonitoringConfigurationSchema>;
export type KpiMonitoringConfiguration = typeof kpiMonitoringConfiguration.$inferSelect;

// Analytics & Reporting Audit Logs Types
export const insertAnalyticsReportingAuditLogsSchema = createInsertSchema(analyticsReportingAuditLogs);
export type InsertAnalyticsReportingAuditLogs = z.infer<typeof insertAnalyticsReportingAuditLogsSchema>;
export type AnalyticsReportingAuditLogs = typeof analyticsReportingAuditLogs.$inferSelect;

// ==================================================================================
// MARKETPLACE OPERATIONS ADMIN GOVERNANCE SCHEMA TYPES
// Complete type safety for marketplace management and control system
// ==================================================================================

// Marketplace Product Administration Types
export const insertMarketplaceProductAdminSchema = createInsertSchema(marketplaceProductAdmin);
export type InsertMarketplaceProductAdmin = z.infer<typeof insertMarketplaceProductAdminSchema>;
export type MarketplaceProductAdmin = typeof marketplaceProductAdmin.$inferSelect;

// Marketplace Seller Administration Types
export const insertMarketplaceSellerAdminSchema = createInsertSchema(marketplaceSellerAdmin);
export type InsertMarketplaceSellerAdmin = z.infer<typeof insertMarketplaceSellerAdminSchema>;
export type MarketplaceSellerAdmin = typeof marketplaceSellerAdmin.$inferSelect;

// Marketplace Transaction Administration Types
export const insertMarketplaceTransactionAdminSchema = createInsertSchema(marketplaceTransactionAdmin);
export type InsertMarketplaceTransactionAdmin = z.infer<typeof insertMarketplaceTransactionAdminSchema>;
export type MarketplaceTransactionAdmin = typeof marketplaceTransactionAdmin.$inferSelect;

// Marketplace Admin Action Logs Types
export const insertMarketplaceAdminActionLogsSchema = createInsertSchema(marketplaceAdminActionLogs);
export type InsertMarketplaceAdminActionLogs = z.infer<typeof insertMarketplaceAdminActionLogsSchema>;
export type MarketplaceAdminActionLogs = typeof marketplaceAdminActionLogs.$inferSelect;

// Marketplace Analytics Dashboard Types
export const insertMarketplaceAnalyticsDashboardSchema = createInsertSchema(marketplaceAnalyticsDashboard);
export type InsertMarketplaceAnalyticsDashboard = z.infer<typeof insertMarketplaceAnalyticsDashboardSchema>;
export type MarketplaceAnalyticsDashboard = typeof marketplaceAnalyticsDashboard.$inferSelect;

// ==================================================================================
// PROMOTIONS & CAMPAIGNS ADMIN GOVERNANCE SCHEMA TYPES
// Complete type safety for marketing management and campaign administration
// ==================================================================================

// Promotions & Campaigns (Main Campaign Management)
export const insertPromotionsCampaignsSchema = createInsertSchema(promotionsCampaigns).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPromotionsCampaigns = z.infer<typeof insertPromotionsCampaignsSchema>;
export type PromotionsCampaigns = typeof promotionsCampaigns.$inferSelect;

// Extended Campaign Creation Schema with Validation
export const createCampaignSchema = insertPromotionsCampaignsSchema.extend({
  name: z.string().min(3, "Campaign name must be at least 3 characters").max(200, "Campaign name too long"),
  description: z.string().min(10, "Campaign description must be at least 10 characters").max(1000, "Description too long"),
  budget: z.number().min(1, "Budget must be greater than 0").max(1000000, "Budget too large"),
  budgetCurrency: z.string().length(3, "Currency must be 3 characters").default("GHS"),
  startDate: z.string().datetime("Invalid start date format"),
  endDate: z.string().datetime("Invalid end date format"),
  channels: z.array(z.enum(["sms", "whatsapp", "email", "push", "in_app", "social", "display"])).min(1, "At least one channel required"),
  objectives: z.array(z.string()).min(1, "At least one objective required"),
  ghanaSpecific: z.object({
    culturalEvent: z.string().optional(),
    targetRegions: z.array(z.string()).default([]),
    targetLanguages: z.array(z.string()).default(["en"]),
    mobileNetworks: z.array(z.string()).default([]),
    paymentMethods: z.array(z.string()).default([])
  }).default({
    targetRegions: [],
    targetLanguages: ["en"],
    mobileNetworks: [],
    paymentMethods: []
  })
}).refine((data) => new Date(data.endDate) > new Date(data.startDate), {
  message: "End date must be after start date",
  path: ["endDate"]
});

// Promotions Management (Discount & Offers Management)
export const insertPromotionsManagementSchema = createInsertSchema(promotionsManagement).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPromotionsManagement = z.infer<typeof insertPromotionsManagementSchema>;
export type PromotionsManagement = typeof promotionsManagement.$inferSelect;

// Extended Promotion Creation Schema with Validation
export const createPromotionSchema = insertPromotionsManagementSchema.extend({
  name: z.string().min(3, "Promotion name must be at least 3 characters").max(200, "Name too long"),
  description: z.string().min(10, "Description must be at least 10 characters").max(500, "Description too long"),
  type: z.enum(["percentage_discount", "fixed_amount", "bogo", "quantity_discount", "free_shipping", "cashback", "loyalty_points"]),
  scope: z.enum(["global", "category", "product", "seller", "region", "user_segment"]),
  promoCode: z.string().min(3, "Promo code too short").max(20, "Promo code too long").optional(),
  discountValue: z.number().min(0, "Discount value cannot be negative").max(100, "Percentage discount cannot exceed 100%"),
  minOrderValue: z.number().min(0, "Minimum order value cannot be negative").optional(),
  maxDiscountAmount: z.number().min(0, "Maximum discount amount cannot be negative").optional(),
  usageLimit: z.number().min(1, "Usage limit must be at least 1").optional(),
  validFrom: z.string().datetime("Invalid start date format"),
  validUntil: z.string().datetime("Invalid end date format"),
  targetCriteria: z.object({
    userSegments: z.array(z.string()).default([]),
    products: z.array(z.string()).default([]),
    categories: z.array(z.string()).default([]),
    regions: z.array(z.string()).default([]),
    minPurchaseHistory: z.number().min(0).optional(),
    loyaltyTier: z.array(z.string()).default([])
  }).default({
    userSegments: [],
    products: [],
    categories: [],
    regions: [],
    loyaltyTier: []
  }),
  ghanaSpecific: z.object({
    mobileMoneyBonus: z.number().min(0).optional(),
    ambassadorCommission: z.number().min(0).max(50).optional(),
    regionalPricing: z.record(z.number()).default({}),
    culturalEventTie: z.string().optional()
  }).default({
    regionalPricing: {}
  })
}).refine((data) => new Date(data.validUntil) > new Date(data.validFrom), {
  message: "Valid until date must be after valid from date",
  path: ["validUntil"]
}).refine((data) => {
  if (data.type === "percentage_discount") {
    return data.discountValue <= 100;
  }
  return true;
}, {
  message: "Percentage discount cannot exceed 100%",
  path: ["discountValue"]
});

// Audience Segments (Customer Targeting & Segmentation)
export const insertAudienceSegmentsSchema = createInsertSchema(audienceSegments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastRefreshed: true,
});
export type InsertAudienceSegments = z.infer<typeof insertAudienceSegmentsSchema>;
export type AudienceSegments = typeof audienceSegments.$inferSelect;

// Extended Audience Segment Creation Schema with Validation
export const createAudienceSegmentSchema = insertAudienceSegmentsSchema.extend({
  name: z.string().min(3, "Segment name must be at least 3 characters").max(200, "Name too long"),
  description: z.string().min(10, "Description must be at least 10 characters").max(500, "Description too long"),
  type: z.enum(["behavioral", "demographic", "geographic", "transactional", "engagement", "custom"]),
  segmentationRules: z.object({
    conditions: z.array(z.object({
      field: z.string().min(1, "Field name required"),
      operator: z.enum(["equals", "not_equals", "greater_than", "less_than", "contains", "in", "not_in"]),
      value: z.any(),
      weight: z.number().min(0).max(100).optional()
    })).min(1, "At least one condition required"),
    logic: z.enum(["AND", "OR"]).default("AND"),
    lookbackDays: z.number().min(1).max(365).optional()
  }),
  ghanaSpecific: z.object({
    regions: z.array(z.string()).default([]),
    languages: z.array(z.string()).default([]),
    mobileNetworks: z.array(z.string()).default([]),
    paymentMethods: z.array(z.string()).default([]),
    marketplaces: z.array(z.string()).default([]),
    culturalGroups: z.array(z.string()).default([])
  }).default({
    regions: [],
    languages: [],
    mobileNetworks: [],
    paymentMethods: [],
    marketplaces: [],
    culturalGroups: []
  }),
  refreshFrequency: z.enum(["real_time", "hourly", "daily", "weekly", "manual"]).default("daily"),
  tags: z.array(z.string()).default([])
});

// Campaign Content (Creative & Content Management)
export const insertCampaignContentSchema = createInsertSchema(campaignContent).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCampaignContent = z.infer<typeof insertCampaignContentSchema>;
export type CampaignContent = typeof campaignContent.$inferSelect;

// Extended Campaign Content Creation Schema with Validation
export const createCampaignContentSchema = insertCampaignContentSchema.extend({
  title: z.string().min(3, "Title must be at least 3 characters").max(200, "Title too long"),
  type: z.enum(["text", "image", "video", "carousel", "story", "template", "interactive"]),
  channel: z.enum(["sms", "whatsapp", "email", "push", "in_app", "social", "display"]),
  content: z.object({
    text: z.string().max(1000, "Text content too long").optional(),
    subject: z.string().max(200, "Subject too long").optional(),
    html: z.string().optional(),
    mediaUrls: z.array(z.string().url("Invalid media URL")).default([]),
    ctaButtons: z.array(z.object({
      text: z.string().min(1, "Button text required").max(50, "Button text too long"),
      url: z.string().url("Invalid URL"),
      action: z.string().min(1, "Action required")
    })).default([]),
    personalization: z.record(z.string()).default({})
  }).refine((data) => {
    // Require either text or mediaUrls
    return data.text || (data.mediaUrls && data.mediaUrls.length > 0);
  }, {
    message: "Content must have either text or media",
    path: ["text"]
  }),
  localization: z.record(z.object({
    text: z.string().optional(),
    subject: z.string().optional(),
    mediaUrls: z.array(z.string().url()).default([]),
    culturalAdaptations: z.array(z.string()).default([])
  })).default({}),
  brandCompliance: z.object({
    approved: z.boolean().default(false),
    guidelines: z.array(z.string()).default([]),
    reviewer: z.string().optional(),
    reviewedAt: z.string().datetime().optional(),
    notes: z.string().optional()
  }).default({
    approved: false,
    guidelines: []
  })
});

// Campaign Analytics (Performance Tracking & Metrics)
export const insertCampaignAnalyticsSchema = createInsertSchema(campaignAnalytics).omit({
  id: true,
  createdAt: true,
});
export type InsertCampaignAnalytics = z.infer<typeof insertCampaignAnalyticsSchema>;
export type CampaignAnalytics = typeof campaignAnalytics.$inferSelect;

// Additional Campaign Analytics Schema for backward compatibility
export const insertCampaignAnalyticSchema = insertCampaignAnalyticsSchema;
export type InsertCampaignAnalytic = InsertCampaignAnalytics;
export type SelectCampaignAnalytic = CampaignAnalytics;

// Extended Campaign Analytics Creation Schema with Validation
export const createCampaignAnalyticsSchema = insertCampaignAnalyticsSchema.extend({
  date: z.string().datetime("Invalid date format"),
  impressions: z.number().min(0, "Impressions cannot be negative"),
  clicks: z.number().min(0, "Clicks cannot be negative"),
  conversions: z.number().min(0, "Conversions cannot be negative"),
  revenue: z.number().min(0, "Revenue cannot be negative"),
  costs: z.number().min(0, "Costs cannot be negative"),
  engagementMetrics: z.object({
    likes: z.number().min(0).default(0),
    shares: z.number().min(0).default(0),
    comments: z.number().min(0).default(0),
    saves: z.number().min(0).default(0),
    timeSpent: z.number().min(0).default(0)
  }).default({
    likes: 0,
    shares: 0,
    comments: 0,
    saves: 0,
    timeSpent: 0
  }),
  channelBreakdown: z.record(z.object({
    impressions: z.number().min(0),
    clicks: z.number().min(0),
    conversions: z.number().min(0),
    revenue: z.number().min(0)
  })).default({}),
  audienceMetrics: z.object({
    reach: z.number().min(0).default(0),
    frequency: z.number().min(0).default(0),
    demographics: z.record(z.any()).default({}),
    behaviors: z.record(z.any()).default({})
  }).default({
    reach: 0,
    frequency: 0,
    demographics: {},
    behaviors: {}
  }),
  attributionData: z.object({
    firstTouch: z.number().min(0).default(0),
    lastTouch: z.number().min(0).default(0),
    linear: z.number().min(0).default(0),
    timeDecay: z.number().min(0).default(0)
  }).default({
    firstTouch: 0,
    lastTouch: 0,
    linear: 0,
    timeDecay: 0
  }),
  ghanaMetrics: z.object({
    regionalPerformance: z.record(z.any()).default({}),
    languageEngagement: z.record(z.any()).default({}),
    mobileNetworkConversion: z.record(z.any()).default({}),
    paymentMethodPreference: z.record(z.any()).default({})
  }).default({
    regionalPerformance: {},
    languageEngagement: {},
    mobileNetworkConversion: {},
    paymentMethodPreference: {}
  })
});

// A/B Test Experiments (Testing & Optimization)
export const insertAbTestExperimentsSchema = createInsertSchema(abTestExperiments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertAbTestExperiments = z.infer<typeof insertAbTestExperimentsSchema>;
export type AbTestExperiments = typeof abTestExperiments.$inferSelect;

// Extended A/B Test Creation Schema with Validation
export const createAbTestExperimentSchema = insertAbTestExperimentsSchema.extend({
  name: z.string().min(3, "Experiment name must be at least 3 characters").max(200, "Name too long"),
  description: z.string().min(10, "Description must be at least 10 characters").max(500, "Description too long"),
  type: z.enum(["content", "audience", "timing", "channel", "full_campaign"]),
  hypothesis: z.string().min(20, "Hypothesis must be at least 20 characters").max(1000, "Hypothesis too long"),
  variants: z.array(z.object({
    id: z.string().min(1, "Variant ID required"),
    name: z.string().min(1, "Variant name required").max(100, "Variant name too long"),
    description: z.string().min(1, "Variant description required").max(500, "Description too long"),
    allocation: z.number().min(0.01, "Allocation must be at least 1%").max(100, "Allocation cannot exceed 100%"),
    contentId: z.string().optional(),
    audienceId: z.string().optional(),
    configuration: z.any()
  })).min(2, "At least 2 variants required").max(10, "Maximum 10 variants allowed"),
  primaryMetric: z.string().min(1, "Primary metric required"),
  secondaryMetrics: z.array(z.string()).default([]),
  targetSampleSize: z.number().min(100, "Target sample size must be at least 100"),
  significanceLevel: z.number().min(0.01).max(0.1).default(0.05),
  power: z.number().min(0.8).max(0.99).default(0.8),
  minimumDetectableEffect: z.number().min(0.01).max(1).default(0.05)
}).refine((data) => {
  // Validate that variant allocations sum to 100%
  const totalAllocation = data.variants.reduce((sum, variant) => sum + variant.allocation, 0);
  return Math.abs(totalAllocation - 100) < 0.01;
}, {
  message: "Variant allocations must sum to 100%",
  path: ["variants"]
});

// Promotions & Campaigns Audit Logs
export const insertPromotionsCampaignsAuditLogsSchema = createInsertSchema(promotionsCampaignsAuditLogs).omit({
  id: true,
  occurredAt: true,
  reportedAt: true,
});
export type InsertPromotionsCampaignsAuditLogs = z.infer<typeof insertPromotionsCampaignsAuditLogsSchema>;
export type PromotionsCampaignsAuditLogs = typeof promotionsCampaignsAuditLogs.$inferSelect;

// Extended Audit Log Creation Schema with Validation
export const createPromotionsAuditLogSchema = insertPromotionsCampaignsAuditLogsSchema.extend({
  adminUserId: z.string().min(1, "Admin user ID required"),
  organizationId: z.string().min(1, "Organization ID required"),
  action: z.string().min(1, "Action required").max(100, "Action too long"),
  resourceType: z.string().min(1, "Resource type required").max(100, "Resource type too long"),
  resourceId: z.string().optional(),
  resourceName: z.string().optional(),
  marketingDomain: z.string().optional(),
  businessJustification: z.string().optional(),
  budgetImpact: z.number().optional(),
  audienceImpact: z.number().min(0).optional(),
  operationSuccess: z.boolean().default(true),
  ghanaRegionsAffected: z.array(z.string()).default([]),
  culturalSensitivityCheck: z.boolean().default(false),
  personalDataAccessed: z.boolean().default(false),
  marketingDataExported: z.boolean().default(false),
  gdprCompliance: z.boolean().default(true)
});

// ==================================================================================
// PROMOTIONS & CAMPAIGNS API REQUEST/RESPONSE VALIDATION SCHEMAS
// ==================================================================================

// Campaign Status Update Schema
export const updateCampaignStatusSchema = z.object({
  startDate: z.string().datetime().optional(),
  reason: z.string().max(500).optional()
});

// Promotion Validation Schema
export const validatePromotionSchema = z.object({
  promoCode: z.string().min(1, "Promo code required"),
  userId: z.number().min(1, "User ID required"),
  orderValue: z.number().min(0, "Order value cannot be negative")
});

// Audience Segment Refresh Schema
export const refreshAudienceSegmentSchema = z.object({
  forceRefresh: z.boolean().default(false)
});

// Campaign Budget Update Schema
export const updateCampaignBudgetSchema = z.object({
  budgetAmount: z.number().min(1, "Budget must be greater than 0"),
  budgetCurrency: z.string().length(3, "Currency must be 3 characters").default("GHS")
});

// Marketing Data Export Schema
export const exportMarketingDataSchema = z.object({
  organizationId: z.string().min(1, "Organization ID required"),
  dataType: z.enum(["campaigns", "promotions", "analytics", "audience", "content", "all"]),
  format: z.enum(["csv", "json", "xlsx"]).default("csv"),
  dateRange: z.object({
    startDate: z.string().datetime(),
    endDate: z.string().datetime()
  }).optional()
});

// Campaign Event Recording Schema
export const recordCampaignEventSchema = z.object({
  eventType: z.enum(["impression", "click", "conversion", "engagement", "error", "milestone"]),
  metadata: z.record(z.any()).default({})
});

// Ghana Cultural Event Campaign Schema
export const createCulturalEventCampaignSchema = z.object({
  event: z.string().min(1, "Cultural event required"),
  campaignData: createCampaignSchema
});

// Advanced Campaign Filters Schema
export const campaignFiltersSchema = z.object({
  status: z.enum(["all", "draft", "scheduled", "active", "paused", "completed", "cancelled"]).default("all"),
  type: z.enum(["all", "awareness", "conversion", "retention", "acquisition", "seasonal", "flash_sale", "ambassador", "cultural_event"]).default("all"),
  organizationId: z.string().optional(),
  createdBy: z.number().optional(),
  dateRange: z.object({
    start: z.string().datetime(),
    end: z.string().datetime()
  }).optional()
});

// Advanced Promotion Filters Schema
export const promotionFiltersSchema = z.object({
  status: z.enum(["all", "draft", "active", "paused", "expired", "cancelled"]).default("all"),
  type: z.enum(["all", "percentage_discount", "fixed_amount", "bogo", "quantity_discount", "free_shipping", "cashback", "loyalty_points"]).default("all"),
  scope: z.enum(["all", "global", "category", "product", "seller", "region", "user_segment"]).default("all"),
  campaignId: z.string().optional(),
  organizationId: z.string().optional()
});

// Advanced Audience Segment Filters Schema
export const audienceSegmentFiltersSchema = z.object({
  type: z.enum(["all", "behavioral", "demographic", "geographic", "transactional", "engagement", "custom"]).default("all"),
  organizationId: z.string().optional(),
  createdBy: z.number().optional(),
  isActive: z.boolean().optional()
});

// Campaign Content Filters Schema
export const campaignContentFiltersSchema = z.object({
  status: z.enum(["all", "draft", "review", "approved", "rejected", "active", "archived"]).default("all"),
  type: z.enum(["all", "text", "image", "video", "carousel", "story", "template", "interactive"]).default("all"),
  channel: z.enum(["all", "sms", "whatsapp", "email", "push", "in_app", "social", "display"]).default("all"),
  campaignId: z.string().optional(),
  language: z.string().optional(),
  organizationId: z.string().optional()
});

// Campaign Analytics Filters Schema
export const campaignAnalyticsFiltersSchema = z.object({
  campaignId: z.string().optional(),
  promotionId: z.string().optional(),
  contentId: z.string().optional(),
  organizationId: z.string().optional(),
  dateRange: z.object({
    start: z.string().datetime(),
    end: z.string().datetime()
  }).optional()
});

// A/B Test Filters Schema
export const abTestFiltersSchema = z.object({
  status: z.enum(["all", "draft", "running", "paused", "completed", "cancelled"]).default("all"),
  campaignId: z.string().optional(),
  organizationId: z.string().optional()
});

// Ghana Marketing Insights Schema
export const ghanaMarketingInsightsSchema = z.object({
  region: z.string().min(1, "Region required"),
  dateRange: z.object({
    startDate: z.string().datetime(),
    endDate: z.string().datetime()
  }).optional(),
  metrics: z.array(z.string()).default(["performance", "engagement", "conversion"])
});

// ==================================================================================
// COMPREHENSIVE LOGISTICS & OPERATIONS ADMIN SYSTEM
// Complete delivery management, supply chain oversight, warehouse operations, and Ghana-specific logistics
// ==================================================================================

// Logistics-specific enums
export const warehouseStatusEnum = pgEnum('warehouse_status', ['active', 'maintenance', 'closed', 'seasonal']);
export const stockMovementTypeEnum = pgEnum('stock_movement_type', ['inbound', 'outbound', 'transfer', 'adjustment', 'return', 'damage']);
export const orderPriorityEnum = pgEnum('order_priority', ['low', 'normal', 'high', 'urgent', 'express']);
export const vehicleStatusEnum = pgEnum('vehicle_status', ['available', 'in_transit', 'maintenance', 'out_of_service']);
export const routeStatusEnum = pgEnum('route_status', ['planned', 'active', 'completed', 'cancelled', 'delayed']);
export const ghanaRegionEnum = pgEnum('ghana_region', ['greater_accra', 'ashanti', 'northern', 'western', 'central', 'eastern', 'volta', 'brong_ahafo', 'upper_east', 'upper_west']);
export const logisticsEventTypeEnum = pgEnum('logistics_event_type', ['shipment_created', 'in_transit', 'out_for_delivery', 'delivered', 'failed', 'returned', 'damaged']);

// WAREHOUSE MANAGEMENT SYSTEM

// Warehouses - Multi-location warehouse management
export const warehouses = pgTable("warehouses", {
  id: serial("id").primaryKey(),
  warehouseCode: varchar("warehouse_code", { length: 20 }).unique().notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  
  // Location Details
  address: text("address").notNull(),
  city: varchar("city", { length: 50 }).notNull(),
  ghanaRegion: ghanaRegionEnum("ghana_region").notNull(),
  gpsCoordinates: varchar("gps_coordinates", { length: 50 }),
  landmarks: text("landmarks"), // Ghana-specific landmark references
  
  // Warehouse Specifications
  totalCapacity: integer("total_capacity"), // in cubic meters
  currentUtilization: decimal("current_utilization", { precision: 5, scale: 2 }).default('0'),
  temperatureControlled: boolean("temperature_controlled").default(false),
  securityLevel: varchar("security_level", { length: 20 }).default('standard'),
  
  // Operational Details
  status: warehouseStatusEnum("status").default('active'),
  operatingHours: jsonb("operating_hours"), // {monday: "08:00-18:00", ...}
  managerId: integer("manager_id").references(() => users.id),
  staffCount: integer("staff_count").default(0),
  
  // Contact Information
  contactPhone: varchar("contact_phone", { length: 20 }),
  contactEmail: varchar("contact_email", { length: 100 }),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  warehouseRegionIdx: index("warehouse_region_idx").on(table.ghanaRegion),
  warehouseStatusIdx: index("warehouse_status_idx").on(table.status),
  warehouseManagerIdx: index("warehouse_manager_idx").on(table.managerId),
}));

// Warehouse Zones - Internal warehouse organization
export const warehouseZones = pgTable("warehouse_zones", {
  id: serial("id").primaryKey(),
  warehouseId: integer("warehouse_id").references(() => warehouses.id).notNull(),
  zoneCode: varchar("zone_code", { length: 20 }).notNull(),
  zoneName: varchar("zone_name", { length: 50 }).notNull(),
  
  // Zone Specifications
  zoneType: varchar("zone_type", { length: 30 }).notNull(), // 'receiving', 'storage', 'picking', 'packing', 'shipping'
  capacity: integer("capacity"), // slots or cubic meters
  currentOccupancy: integer("current_occupancy").default(0),
  
  // Special Conditions
  temperatureMin: decimal("temperature_min", { precision: 4, scale: 1 }),
  temperatureMax: decimal("temperature_max", { precision: 4, scale: 1 }),
  humidityControl: boolean("humidity_control").default(false),
  
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  zoneWarehouseIdx: index("zone_warehouse_idx").on(table.warehouseId),
  zoneTypeIdx: index("zone_type_idx").on(table.zoneType),
}));

// INVENTORY MANAGEMENT SYSTEM

// Stock Items - Enhanced inventory tracking
export const stockItems = pgTable("stock_items", {
  id: serial("id").primaryKey(),
  sku: varchar("sku", { length: 50 }).unique().notNull(),
  productName: varchar("product_name", { length: 200 }).notNull(),
  description: text("description"),
  
  // Categorization
  category: varchar("category", { length: 50 }).notNull(),
  subcategory: varchar("subcategory", { length: 50 }),
  brandName: varchar("brand_name", { length: 100 }),
  
  // Physical Properties
  weight: decimal("weight", { precision: 8, scale: 3 }), // in kg
  dimensions: jsonb("dimensions"), // {length: 10, width: 5, height: 3} in cm
  fragile: boolean("fragile").default(false),
  perishable: boolean("perishable").default(false),
  expiryDays: integer("expiry_days"), // days until expiry for perishables
  
  // Pricing
  unitCost: decimal("unit_cost", { precision: 10, scale: 2 }).notNull(),
  sellingPrice: decimal("selling_price", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default('GHS'),
  
  // Stock Management
  minStockLevel: integer("min_stock_level").default(0),
  maxStockLevel: integer("max_stock_level"),
  reorderPoint: integer("reorder_point").default(0),
  reorderQuantity: integer("reorder_quantity").default(0),
  
  // Supplier Information
  primarySupplierId: integer("primary_supplier_id").references(() => suppliers.id),
  supplierSku: varchar("supplier_sku", { length: 50 }),
  
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  stockCategoryIdx: index("stock_category_idx").on(table.category),
  stockSupplierIdx: index("stock_supplier_idx").on(table.primarySupplierId),
  stockActiveIdx: index("stock_active_idx").on(table.isActive),
}));

// Stock Levels - Real-time inventory tracking per warehouse
export const stockLevels = pgTable("stock_levels", {
  id: serial("id").primaryKey(),
  stockItemId: integer("stock_item_id").references(() => stockItems.id).notNull(),
  warehouseId: integer("warehouse_id").references(() => warehouses.id).notNull(),
  zoneId: integer("zone_id").references(() => warehouseZones.id),
  
  // Current Stock Status
  availableQuantity: integer("available_quantity").default(0),
  reservedQuantity: integer("reserved_quantity").default(0), // allocated but not shipped
  damagedQuantity: integer("damaged_quantity").default(0),
  totalQuantity: integer("total_quantity").default(0),
  
  // Location Details
  locationCode: varchar("location_code", { length: 20 }), // specific shelf/bin location
  
  // Inventory Valuation
  averageCost: decimal("average_cost", { precision: 10, scale: 4 }),
  totalValue: decimal("total_value", { precision: 12, scale: 2 }),
  
  // Last Movement
  lastMovementAt: timestamp("last_movement_at"),
  lastCountedAt: timestamp("last_counted_at"),
  
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  stockLevelItemIdx: index("stock_level_item_idx").on(table.stockItemId),
  stockLevelWarehouseIdx: index("stock_level_warehouse_idx").on(table.warehouseId),
  stockLevelLocationIdx: index("stock_level_location_idx").on(table.warehouseId, table.locationCode),
}));

// Stock Movements - Comprehensive inventory tracking
export const stockMovements = pgTable("stock_movements", {
  id: serial("id").primaryKey(),
  stockItemId: integer("stock_item_id").references(() => stockItems.id).notNull(),
  warehouseId: integer("warehouse_id").references(() => warehouses.id).notNull(),
  
  // Movement Details
  movementType: stockMovementTypeEnum("movement_type").notNull(),
  quantity: integer("quantity").notNull(),
  unitCost: decimal("unit_cost", { precision: 10, scale: 4 }),
  totalCost: decimal("total_cost", { precision: 12, scale: 2 }),
  
  // References
  referenceType: varchar("reference_type", { length: 30 }), // 'purchase_order', 'sale_order', 'transfer', 'adjustment'
  referenceId: varchar("reference_id", { length: 50 }),
  orderId: integer("order_id").references(() => orders.id),
  
  // Source/Destination
  fromWarehouseId: integer("from_warehouse_id").references(() => warehouses.id),
  toWarehouseId: integer("to_warehouse_id").references(() => warehouses.id),
  fromLocationCode: varchar("from_location_code", { length: 20 }),
  toLocationCode: varchar("to_location_code", { length: 20 }),
  
  // Movement Tracking
  performedBy: integer("performed_by").references(() => users.id).notNull(),
  reason: text("reason"),
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  stockMovementItemIdx: index("stock_movement_item_idx").on(table.stockItemId),
  stockMovementTypeIdx: index("stock_movement_type_idx").on(table.movementType),
  stockMovementDateIdx: index("stock_movement_date_idx").on(table.createdAt),
  stockMovementReferenceIdx: index("stock_movement_reference_idx").on(table.referenceType, table.referenceId),
}));

// SUPPLIER MANAGEMENT SYSTEM (removed duplicate - using original from line 3515)

// Purchase Orders - Comprehensive procurement management
export const purchaseOrders = pgTable("purchase_orders", {
  id: serial("id").primaryKey(),
  poNumber: varchar("po_number", { length: 30 }).unique().notNull(),
  supplierId: integer("supplier_id").references(() => suppliers.id).notNull(),
  warehouseId: integer("warehouse_id").references(() => warehouses.id).notNull(),
  
  // Order Details
  orderDate: timestamp("order_date").defaultNow(),
  expectedDeliveryDate: date("expected_delivery_date"),
  actualDeliveryDate: date("actual_delivery_date"),
  
  // Financial Information
  subtotal: decimal("subtotal", { precision: 12, scale: 2 }).notNull(),
  taxAmount: decimal("tax_amount", { precision: 10, scale: 2 }).default('0'),
  shippingCost: decimal("shipping_cost", { precision: 10, scale: 2 }).default('0'),
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default('GHS'),
  
  // Status Tracking
  status: varchar("status", { length: 30 }).default('pending'), // 'pending', 'approved', 'sent', 'partially_received', 'completed', 'cancelled'
  priority: orderPriorityEnum("priority").default('normal'),
  
  // Approval Workflow
  requestedBy: integer("requested_by").references(() => users.id).notNull(),
  approvedBy: integer("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  
  // Payment Information
  paymentTerms: varchar("payment_terms", { length: 50 }),
  paymentStatus: varchar("payment_status", { length: 20 }).default('pending'), // 'pending', 'paid', 'partial', 'overdue'
  paymentDueDate: date("payment_due_date"),
  
  // Delivery Information
  deliveryAddress: text("delivery_address"),
  deliveryInstructions: text("delivery_instructions"),
  contactPersonName: varchar("contact_person_name", { length: 100 }),
  contactPersonPhone: varchar("contact_person_phone", { length: 20 }),
  
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  poSupplierIdx: index("po_supplier_idx").on(table.supplierId),
  poStatusIdx: index("po_status_idx").on(table.status),
  poDateIdx: index("po_date_idx").on(table.orderDate),
  poWarehouseIdx: index("po_warehouse_idx").on(table.warehouseId),
}));

// Purchase Order Items - Line items for purchase orders
export const purchaseOrderItems = pgTable("purchase_order_items", {
  id: serial("id").primaryKey(),
  purchaseOrderId: integer("purchase_order_id").references(() => purchaseOrders.id).notNull(),
  stockItemId: integer("stock_item_id").references(() => stockItems.id).notNull(),
  
  // Order Quantities
  orderedQuantity: integer("ordered_quantity").notNull(),
  receivedQuantity: integer("received_quantity").default(0),
  remainingQuantity: integer("remaining_quantity").notNull(),
  
  // Pricing
  unitPrice: decimal("unit_price", { precision: 10, scale: 4 }).notNull(),
  lineTotal: decimal("line_total", { precision: 12, scale: 2 }).notNull(),
  
  // Quality Control
  qualityCheckRequired: boolean("quality_check_required").default(false),
  qualityCheckStatus: varchar("quality_check_status", { length: 20 }), // 'pending', 'passed', 'failed', 'not_required'
  qualityNotes: text("quality_notes"),
  
  // Receiving Information
  lastReceivedAt: timestamp("last_received_at"),
  receivedBy: integer("received_by").references(() => users.id),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  poItemOrderIdx: index("po_item_order_idx").on(table.purchaseOrderId),
  poItemStockIdx: index("po_item_stock_idx").on(table.stockItemId),
}));

// FLEET & TRANSPORTATION MANAGEMENT

// Vehicles - Fleet management
export const vehicles = pgTable("vehicles", {
  id: serial("id").primaryKey(),
  vehicleCode: varchar("vehicle_code", { length: 20 }).unique().notNull(),
  licensePlate: varchar("license_plate", { length: 20 }).unique().notNull(),
  
  // Vehicle Details
  vehicleType: vehicleTypeEnum("vehicle_type").notNull(),
  make: varchar("make", { length: 50 }),
  model: varchar("model", { length: 50 }),
  year: integer("year"),
  color: varchar("color", { length: 30 }),
  
  // Capacity
  maxWeight: decimal("max_weight", { precision: 8, scale: 2 }), // in kg
  maxVolume: decimal("max_volume", { precision: 8, scale: 2 }), // in cubic meters
  passengerCapacity: integer("passenger_capacity"),
  
  // Status & Availability
  status: vehicleStatusEnum("status").default('available'),
  currentLocation: varchar("current_location", { length: 100 }),
  gpsCoordinates: varchar("gps_coordinates", { length: 50 }),
  
  // Assignment
  assignedDriverId: integer("assigned_driver_id").references(() => users.id),
  baseWarehouseId: integer("base_warehouse_id").references(() => warehouses.id),
  
  // Operational Metrics
  totalMileage: decimal("total_mileage", { precision: 10, scale: 2 }).default('0'),
  fuelEfficiency: decimal("fuel_efficiency", { precision: 5, scale: 2 }), // km per liter
  lastServiceDate: date("last_service_date"),
  nextServiceDue: date("next_service_due"),
  
  // Insurance & Registration
  insuranceProvider: varchar("insurance_provider", { length: 100 }),
  insurancePolicyNumber: varchar("insurance_policy_number", { length: 50 }),
  insuranceExpiryDate: date("insurance_expiry_date"),
  registrationExpiryDate: date("registration_expiry_date"),
  
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  vehicleTypeIdx: index("vehicle_type_idx").on(table.vehicleType),
  vehicleStatusIdx: index("vehicle_status_idx").on(table.status),
  vehicleDriverIdx: index("vehicle_driver_idx").on(table.assignedDriverId),
  vehicleWarehouseIdx: index("vehicle_warehouse_idx").on(table.baseWarehouseId),
}));

// Delivery Routes - Route planning and optimization
export const deliveryRoutes = pgTable("delivery_routes", {
  id: serial("id").primaryKey(),
  routeCode: varchar("route_code", { length: 20 }).unique().notNull(),
  routeName: varchar("route_name", { length: 100 }).notNull(),
  
  // Route Details
  startWarehouseId: integer("start_warehouse_id").references(() => warehouses.id).notNull(),
  endWarehouseId: integer("end_warehouse_id").references(() => warehouses.id),
  ghanaRegion: ghanaRegionEnum("ghana_region").notNull(),
  
  // Route Planning
  plannedDate: date("planned_date").notNull(),
  estimatedStartTime: varchar("estimated_start_time", { length: 10 }), // HH:MM format
  estimatedDuration: integer("estimated_duration"), // in minutes
  totalDistance: decimal("total_distance", { precision: 8, scale: 2 }), // in km
  
  // Assignment
  assignedVehicleId: integer("assigned_vehicle_id").references(() => vehicles.id),
  assignedDriverId: integer("assigned_driver_id").references(() => users.id),
  
  // Status Tracking
  status: routeStatusEnum("status").default('planned'),
  actualStartTime: timestamp("actual_start_time"),
  actualEndTime: timestamp("actual_end_time"),
  actualDistance: decimal("actual_distance", { precision: 8, scale: 2 }),
  
  // Performance Metrics
  deliveriesPlanned: integer("deliveries_planned").default(0),
  deliveriesCompleted: integer("deliveries_completed").default(0),
  deliveriesFailed: integer("deliveries_failed").default(0),
  
  // Cost Analysis
  estimatedFuelCost: decimal("estimated_fuel_cost", { precision: 8, scale: 2 }),
  actualFuelCost: decimal("actual_fuel_cost", { precision: 8, scale: 2 }),
  totalCost: decimal("total_cost", { precision: 10, scale: 2 }),
  
  notes: text("notes"),
  createdBy: integer("created_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  routeStatusIdx: index("route_status_idx").on(table.status),
  routeDateIdx: index("route_date_idx").on(table.plannedDate),
  routeRegionIdx: index("route_region_idx").on(table.ghanaRegion),
  routeVehicleIdx: index("route_vehicle_idx").on(table.assignedVehicleId),
}));

// DELIVERY MANAGEMENT SYSTEM

// Shipments - Enhanced order shipping tracking
export const shipments = pgTable("shipments", {
  id: serial("id").primaryKey(),
  shipmentNumber: varchar("shipment_number", { length: 30 }).unique().notNull(),
  orderId: integer("order_id").references(() => orders.id).notNull(),
  routeId: integer("route_id").references(() => deliveryRoutes.id),
  
  // Shipment Details
  shipmentType: varchar("shipment_type", { length: 30 }).default('standard'), // 'standard', 'express', 'fragile', 'bulk'
  deliveryMethod: deliveryMethodEnum("delivery_method").default('email'),
  priority: orderPriorityEnum("priority").default('normal'),
  
  // Origin & Destination
  originWarehouseId: integer("origin_warehouse_id").references(() => warehouses.id).notNull(),
  destinationAddress: text("destination_address").notNull(),
  destinationCity: varchar("destination_city", { length: 50 }),
  destinationRegion: ghanaRegionEnum("destination_region"),
  destinationGps: varchar("destination_gps", { length: 50 }),
  destinationLandmarks: text("destination_landmarks"), // Ghana-specific landmarks
  
  // Contact Information
  recipientName: varchar("recipient_name", { length: 100 }).notNull(),
  recipientPhone: varchar("recipient_phone", { length: 20 }).notNull(),
  alternatePhone: varchar("alternate_phone", { length: 20 }),
  
  // Package Details
  totalWeight: decimal("total_weight", { precision: 8, scale: 3 }),
  totalVolume: decimal("total_volume", { precision: 8, scale: 3 }),
  packageCount: integer("package_count").default(1),
  specialInstructions: text("special_instructions"),
  fragile: boolean("fragile").default(false),
  
  // Timing
  scheduledPickupTime: timestamp("scheduled_pickup_time"),
  actualPickupTime: timestamp("actual_pickup_time"),
  estimatedDeliveryTime: timestamp("estimated_delivery_time"),
  actualDeliveryTime: timestamp("actual_delivery_time"),
  
  // Cost Information
  shippingCost: decimal("shipping_cost", { precision: 10, scale: 2 }).default('0'),
  codAmount: decimal("cod_amount", { precision: 10, scale: 2 }).default('0'), // Cash on Delivery
  insuranceValue: decimal("insurance_value", { precision: 12, scale: 2 }).default('0'),
  
  // Status Tracking
  currentStatus: varchar("current_status", { length: 30 }).default('created'),
  currentLocation: varchar("current_location", { length: 100 }),
  currentGps: varchar("current_gps", { length: 50 }),
  
  // Assignment
  assignedVehicleId: integer("assigned_vehicle_id").references(() => vehicles.id),
  assignedDriverId: integer("assigned_driver_id").references(() => users.id),
  
  // Quality Control
  deliveryConfirmationMethod: varchar("delivery_confirmation_method", { length: 30 }), // 'signature', 'photo', 'otp', 'phone_call'
  deliveryConfirmationData: jsonb("delivery_confirmation_data"),
  customerSignature: text("customer_signature"),
  deliveryPhoto: text("delivery_photo"),
  
  // Failure Handling
  failedAttempts: integer("failed_attempts").default(0),
  maxAttempts: integer("max_attempts").default(3),
  failureReason: text("failure_reason"),
  rescheduleDate: timestamp("reschedule_date"),
  
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  shipmentOrderIdx: index("shipment_order_idx").on(table.orderId),
  shipmentStatusIdx: index("shipment_status_idx").on(table.currentStatus),
  shipmentRegionIdx: index("shipment_region_idx").on(table.destinationRegion),
  shipmentDriverIdx: index("shipment_driver_idx").on(table.assignedDriverId),
  shipmentPickupIdx: index("shipment_pickup_idx").on(table.scheduledPickupTime),
  shipmentDeliveryIdx: index("shipment_delivery_idx").on(table.estimatedDeliveryTime),
}));

// Delivery Events - Comprehensive tracking history
export const deliveryEvents = pgTable("delivery_events", {
  id: serial("id").primaryKey(),
  shipmentId: integer("shipment_id").references(() => shipments.id).notNull(),
  
  // Event Details
  eventType: logisticsEventTypeEnum("event_type").notNull(),
  eventStatus: varchar("event_status", { length: 30 }).notNull(),
  eventDescription: text("event_description").notNull(),
  
  // Location Information
  locationName: varchar("location_name", { length: 100 }),
  locationAddress: text("location_address"),
  gpsCoordinates: varchar("gps_coordinates", { length: 50 }),
  
  // Personnel Involvement
  recordedBy: integer("recorded_by").references(() => users.id),
  driverInvolved: integer("driver_involved").references(() => users.id),
  customerContacted: boolean("customer_contacted").default(false),
  
  // Event Metadata
  eventData: jsonb("event_data"), // Additional structured data
  attachments: text("attachments").array(), // Photo/document URLs
  
  // Customer Communication
  smsNotificationSent: boolean("sms_notification_sent").default(false),
  whatsappNotificationSent: boolean("whatsapp_notification_sent").default(false),
  customerFeedback: text("customer_feedback"),
  customerRating: integer("customer_rating"), // 1-5 stars
  
  eventTime: timestamp("event_time").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  deliveryEventShipmentIdx: index("delivery_event_shipment_idx").on(table.shipmentId),
  deliveryEventTypeIdx: index("delivery_event_type_idx").on(table.eventType),
  deliveryEventTimeIdx: index("delivery_event_time_idx").on(table.eventTime),
}));

// LOGISTICS ANALYTICS & PERFORMANCE

// Logistics Performance Metrics - KPI tracking
export const logisticsPerformanceMetrics = pgTable("logistics_performance_metrics", {
  id: serial("id").primaryKey(),
  
  // Metric Identity
  metricDate: date("metric_date").notNull(),
  metricType: varchar("metric_type", { length: 50 }).notNull(), // 'daily', 'weekly', 'monthly'
  ghanaRegion: ghanaRegionEnum("ghana_region"),
  warehouseId: integer("warehouse_id").references(() => warehouses.id),
  vehicleId: integer("vehicle_id").references(() => vehicles.id),
  driverId: integer("driver_id").references(() => users.id),
  
  // Delivery Performance
  totalShipments: integer("total_shipments").default(0),
  successfulDeliveries: integer("successful_deliveries").default(0),
  failedDeliveries: integer("failed_deliveries").default(0),
  deliverySuccessRate: decimal("delivery_success_rate", { precision: 5, scale: 2 }).default('0'),
  
  // Timing Metrics
  averageDeliveryTime: decimal("average_delivery_time", { precision: 8, scale: 2 }), // in hours
  onTimeDeliveries: integer("on_time_deliveries").default(0),
  lateDeliveries: integer("late_deliveries").default(0),
  onTimeRate: decimal("on_time_rate", { precision: 5, scale: 2 }).default('0'),
  
  // Cost Metrics
  totalDeliveryCost: decimal("total_delivery_cost", { precision: 12, scale: 2 }).default('0'),
  totalFuelCost: decimal("total_fuel_cost", { precision: 10, scale: 2 }).default('0'),
  costPerDelivery: decimal("cost_per_delivery", { precision: 8, scale: 2 }),
  totalDistance: decimal("total_distance", { precision: 10, scale: 2 }).default('0'),
  costPerKm: decimal("cost_per_km", { precision: 6, scale: 4 }),
  
  // Customer Satisfaction
  averageRating: decimal("average_rating", { precision: 3, scale: 2 }),
  totalRatings: integer("total_ratings").default(0),
  complaintCount: integer("complaint_count").default(0),
  
  // Operational Efficiency
  utilizationRate: decimal("utilization_rate", { precision: 5, scale: 2 }), // vehicle/driver utilization
  averagePackagesPerRoute: decimal("average_packages_per_route", { precision: 6, scale: 2 }),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  logisticsMetricsDateIdx: index("logistics_metrics_date_idx").on(table.metricDate),
  logisticsMetricsTypeIdx: index("logistics_metrics_type_idx").on(table.metricType),
  logisticsMetricsRegionIdx: index("logistics_metrics_region_idx").on(table.ghanaRegion),
  logisticsMetricsWarehouseIdx: index("logistics_metrics_warehouse_idx").on(table.warehouseId),
}));

// Inventory Forecasting - Demand prediction and planning
export const inventoryForecasting = pgTable("inventory_forecasting", {
  id: serial("id").primaryKey(),
  stockItemId: integer("stock_item_id").references(() => stockItems.id).notNull(),
  warehouseId: integer("warehouse_id").references(() => warehouses.id).notNull(),
  
  // Forecast Period
  forecastDate: date("forecast_date").notNull(),
  forecastPeriod: varchar("forecast_period", { length: 20 }).notNull(), // 'weekly', 'monthly', 'quarterly'
  forecastHorizon: integer("forecast_horizon").notNull(), // forecast period count
  
  // Demand Forecasting
  predictedDemand: integer("predicted_demand").notNull(),
  confidenceLevel: decimal("confidence_level", { precision: 5, scale: 2 }), // 0-100%
  actualDemand: integer("actual_demand"),
  forecastAccuracy: decimal("forecast_accuracy", { precision: 5, scale: 2 }),
  
  // Seasonal Factors
  seasonalityFactor: decimal("seasonality_factor", { precision: 5, scale: 4 }), // Ghana-specific seasonality
  weatherImpact: decimal("weather_impact", { precision: 5, scale: 4 }), // Harmattan, rainy season impact
  culturalEventImpact: decimal("cultural_event_impact", { precision: 5, scale: 4 }), // Festival season impact
  
  // Stock Planning
  recommendedStockLevel: integer("recommended_stock_level"),
  safetyStockLevel: integer("safety_stock_level"),
  reorderRecommendation: integer("reorder_recommendation"),
  stockoutRisk: decimal("stockout_risk", { precision: 5, scale: 2 }), // 0-100%
  
  // Model Information
  forecastModel: varchar("forecast_model", { length: 30 }), // 'linear', 'arima', 'seasonal', 'ml_ensemble'
  modelParameters: jsonb("model_parameters"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  inventoryForecastItemIdx: index("inventory_forecast_item_idx").on(table.stockItemId),
  inventoryForecastDateIdx: index("inventory_forecast_date_idx").on(table.forecastDate),
  inventoryForecastWarehouseIdx: index("inventory_forecast_warehouse_idx").on(table.warehouseId),
}));

// GHANA-SPECIFIC LOGISTICS FEATURES

// Ghana Delivery Zones - Regional delivery management
export const ghanaDeliveryZones = pgTable("ghana_delivery_zones", {
  id: serial("id").primaryKey(),
  zoneCode: varchar("zone_code", { length: 10 }).unique().notNull(),
  zoneName: varchar("zone_name", { length: 100 }).notNull(),
  
  // Geographic Coverage
  ghanaRegion: ghanaRegionEnum("ghana_region").notNull(),
  majorCities: text("major_cities").array(),
  coverageAreas: text("coverage_areas").array(),
  
  // Delivery Configuration
  standardDeliveryDays: integer("standard_delivery_days").default(3),
  expressDeliveryDays: integer("express_delivery_days").default(1),
  sameDayAvailable: boolean("same_day_available").default(false),
  
  // Delivery Costs
  standardDeliveryCost: decimal("standard_delivery_cost", { precision: 8, scale: 2 }),
  expressDeliveryCost: decimal("express_delivery_cost", { precision: 8, scale: 2 }),
  sameDayDeliveryCost: decimal("same_day_delivery_cost", { precision: 8, scale: 2 }),
  freeDeliveryThreshold: decimal("free_delivery_threshold", { precision: 10, scale: 2 }).default('0'),
  
  // Operational Constraints
  maxWeightLimit: decimal("max_weight_limit", { precision: 8, scale: 2 }), // in kg
  maxVolumeLimit: decimal("max_volume_limit", { precision: 8, scale: 2 }), // in cubic meters
  restrictedItems: text("restricted_items").array(),
  
  // Cultural Considerations
  localLanguages: text("local_languages").array(),
  culturalNotes: text("cultural_notes"),
  bestDeliveryTimes: text("best_delivery_times").array(), // Time windows that work best
  
  // Partner Information
  localPartners: text("local_partners").array(), // Trotro stations, known locations
  landmarkReferences: text("landmark_references").array(),
  
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  ghanaZoneRegionIdx: index("ghana_zone_region_idx").on(table.ghanaRegion),
  ghanaZoneActiveIdx: index("ghana_zone_active_idx").on(table.isActive),
}));

// Cross-Border Logistics - Neighboring country delivery management
export const crossBorderLogistics = pgTable("cross_border_logistics", {
  id: serial("id").primaryKey(),
  shipmentId: integer("shipment_id").references(() => shipments.id).notNull(),
  
  // Border Information
  destinationCountry: varchar("destination_country", { length: 50 }).notNull(), // 'Togo', 'Burkina_Faso', 'Ivory_Coast'
  borderCrossingPoint: varchar("border_crossing_point", { length: 100 }).notNull(),
  
  // Documentation
  customsDeclarationNumber: varchar("customs_declaration_number", { length: 50 }),
  exportPermitNumber: varchar("export_permit_number", { length: 50 }),
  invoiceNumber: varchar("invoice_number", { length: 50 }),
  packingListProvided: boolean("packing_list_provided").default(false),
  
  // Financial Information
  declaredValue: decimal("declared_value", { precision: 12, scale: 2 }),
  customsDuty: decimal("customs_duty", { precision: 10, scale: 2 }).default('0'),
  vatAmount: decimal("vat_amount", { precision: 10, scale: 2 }).default('0'),
  totalTaxes: decimal("total_taxes", { precision: 10, scale: 2 }).default('0'),
  
  // Processing Status
  customsStatus: varchar("customs_status", { length: 30 }).default('pending'), // 'pending', 'cleared', 'held', 'rejected'
  clearanceDate: timestamp("clearance_date"),
  estimatedClearanceTime: integer("estimated_clearance_time"), // hours
  
  // Partner Logistics Provider
  partnerProvider: varchar("partner_provider", { length: 100 }),
  partnerTrackingNumber: varchar("partner_tracking_number", { length: 50 }),
  handoverDate: timestamp("handover_date"),
  
  // Special Requirements
  requiresInspection: boolean("requires_inspection").default(false),
  inspectionNotes: text("inspection_notes"),
  specialHandlingRequired: boolean("special_handling_required").default(false),
  
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  crossBorderShipmentIdx: index("cross_border_shipment_idx").on(table.shipmentId),
  crossBorderCountryIdx: index("cross_border_country_idx").on(table.destinationCountry),
  crossBorderStatusIdx: index("cross_border_status_idx").on(table.customsStatus),
}));

// CREATE INSERT SCHEMAS FOR ALL NEW LOGISTICS TABLES

export const insertWarehouseSchema = createInsertSchema(warehouses).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertWarehouse = z.infer<typeof insertWarehouseSchema>;
export type Warehouse = typeof warehouses.$inferSelect;

export const insertWarehouseZoneSchema = createInsertSchema(warehouseZones).omit({ id: true, createdAt: true });
export type InsertWarehouseZone = z.infer<typeof insertWarehouseZoneSchema>;
export type WarehouseZone = typeof warehouseZones.$inferSelect;

export const insertStockItemSchema = createInsertSchema(stockItems).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertStockItem = z.infer<typeof insertStockItemSchema>;
export type StockItem = typeof stockItems.$inferSelect;

export const insertStockLevelSchema = createInsertSchema(stockLevels).omit({ id: true, updatedAt: true });
export type InsertStockLevel = z.infer<typeof insertStockLevelSchema>;
export type StockLevel = typeof stockLevels.$inferSelect;

export const insertStockMovementSchema = createInsertSchema(stockMovements).omit({ id: true, createdAt: true });
export type InsertStockMovement = z.infer<typeof insertStockMovementSchema>;
export type StockMovement = typeof stockMovements.$inferSelect;

// insertSupplierSchema removed duplicate - using original from line 3822

export const insertPurchaseOrderSchema = createInsertSchema(purchaseOrders).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPurchaseOrder = z.infer<typeof insertPurchaseOrderSchema>;
export type PurchaseOrder = typeof purchaseOrders.$inferSelect;

export const insertPurchaseOrderItemSchema = createInsertSchema(purchaseOrderItems).omit({ id: true, createdAt: true });
export type InsertPurchaseOrderItem = z.infer<typeof insertPurchaseOrderItemSchema>;
export type PurchaseOrderItem = typeof purchaseOrderItems.$inferSelect;

export const insertVehicleSchema = createInsertSchema(vehicles).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertVehicle = z.infer<typeof insertVehicleSchema>;
export type Vehicle = typeof vehicles.$inferSelect;

export const insertDeliveryRouteSchema = createInsertSchema(deliveryRoutes).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDeliveryRoute = z.infer<typeof insertDeliveryRouteSchema>;
export type DeliveryRoute = typeof deliveryRoutes.$inferSelect;

export const insertShipmentSchema = createInsertSchema(shipments).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertShipment = z.infer<typeof insertShipmentSchema>;
export type Shipment = typeof shipments.$inferSelect;

export const insertDeliveryEventSchema = createInsertSchema(deliveryEvents).omit({ id: true, createdAt: true });
export type InsertDeliveryEvent = z.infer<typeof insertDeliveryEventSchema>;
export type DeliveryEvent = typeof deliveryEvents.$inferSelect;

export const insertLogisticsPerformanceMetricsSchema = createInsertSchema(logisticsPerformanceMetrics).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertLogisticsPerformanceMetrics = z.infer<typeof insertLogisticsPerformanceMetricsSchema>;
export type LogisticsPerformanceMetrics = typeof logisticsPerformanceMetrics.$inferSelect;

export const insertInventoryForecastingSchema = createInsertSchema(inventoryForecasting).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertInventoryForecasting = z.infer<typeof insertInventoryForecastingSchema>;
export type InventoryForecasting = typeof inventoryForecasting.$inferSelect;

export const insertGhanaDeliveryZoneSchema = createInsertSchema(ghanaDeliveryZones).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertGhanaDeliveryZone = z.infer<typeof insertGhanaDeliveryZoneSchema>;
export type GhanaDeliveryZone = typeof ghanaDeliveryZones.$inferSelect;

export const insertCrossBorderLogisticsSchema = createInsertSchema(crossBorderLogistics).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCrossBorderLogistics = z.infer<typeof insertCrossBorderLogisticsSchema>;
export type CrossBorderLogistics = typeof crossBorderLogistics.$inferSelect;

// ==================================================================================
// ENTERPRISE & PARTNERSHIPS ADMIN GOVERNANCE
// Complete B2B operations, partnerships, and Ghana business ecosystem management
// ==================================================================================

// Enterprise & Partnership Enums
export const enterpriseAccountTierEnum = pgEnum('enterprise_account_tier', ['basic', 'professional', 'enterprise', 'platinum']);
export const enterpriseAccountStatusEnum = pgEnum('enterprise_account_status', ['active', 'inactive', 'suspended', 'pending_verification', 'trial']);
export const partnershipTypeEnum = pgEnum('partnership_type', ['distributor', 'retailer', 'affiliate', 'technology', 'logistics', 'financial', 'marketing', 'trotro_operator', 'market_vendor', 'business_center']);
export const partnershipStatusEnum = pgEnum('partnership_status', ['pending', 'active', 'inactive', 'suspended', 'terminated', 'renewal_pending']);
export const contractStatusEnum = pgEnum('contract_status', ['draft', 'pending_signature', 'active', 'expired', 'terminated', 'renewal_pending']);
export const contractTypeEnum = pgEnum('contract_type', ['distribution', 'reseller', 'affiliate', 'service_provider', 'technology_integration', 'trotro_network', 'market_alliance']);
export const apiKeyStatusEnum = pgEnum('api_key_status', ['active', 'inactive', 'suspended', 'expired', 'revoked']);
export const apiKeyTierEnum = pgEnum('api_key_tier', ['basic', 'standard', 'premium', 'enterprise']);
export const revenueShareTypeEnum = pgEnum('revenue_share_type', ['percentage', 'fixed', 'tiered', 'hybrid']);
export const paymentScheduleEnum = pgEnum('payment_schedule', ['daily', 'weekly', 'monthly', 'quarterly', 'annual']);
// complianceStatusEnum removed duplicate - using original from line 297
export const ghanaBusinessTypeEnum = pgEnum('ghana_business_type', ['trotro_station', 'market_vendor', 'regional_distributor', 'community_center', 'mobile_money_agent', 'cooperative']);

// ENTERPRISE ACCOUNTS MANAGEMENT

// Enterprise Accounts - Corporate B2B customers
export const enterpriseAccounts = pgTable("enterprise_accounts", {
  id: serial("id").primaryKey(),
  accountCode: varchar("account_code", { length: 20 }).unique().notNull(),
  
  // Account Identity
  companyName: varchar("company_name", { length: 200 }).notNull(),
  businessRegistrationNumber: varchar("business_registration_number", { length: 50 }),
  taxIdentificationNumber: varchar("tax_identification_number", { length: 50 }),
  vatNumber: varchar("vat_number", { length: 50 }),
  
  // Account Management
  accountTier: enterpriseAccountTierEnum("account_tier").default('basic'),
  accountStatus: enterpriseAccountStatusEnum("account_status").default('pending_verification'),
  contractValue: decimal("contract_value", { precision: 15, scale: 2 }).default('0'),
  annualRevenue: decimal("annual_revenue", { precision: 15, scale: 2 }),
  
  // Primary Contact Information
  primaryContactName: varchar("primary_contact_name", { length: 100 }).notNull(),
  primaryContactEmail: varchar("primary_contact_email", { length: 100 }).notNull(),
  primaryContactPhone: varchar("primary_contact_phone", { length: 20 }).notNull(),
  primaryContactTitle: varchar("primary_contact_title", { length: 50 }),
  
  // Business Address
  businessAddress: text("business_address").notNull(),
  city: varchar("city", { length: 50 }).notNull(),
  region: ghanaRegionEnum("region").notNull(),
  postalCode: varchar("postal_code", { length: 10 }),
  country: varchar("country", { length: 50 }).default('Ghana'),
  
  // Business Details
  industryCategory: varchar("industry_category", { length: 50 }),
  businessDescription: text("business_description"),
  numberOfEmployees: integer("number_of_employees"),
  foundedYear: integer("founded_year"),
  website: varchar("website", { length: 200 }),
  
  // Account Configuration
  creditLimit: decimal("credit_limit", { precision: 12, scale: 2 }).default('0'),
  paymentTermsDays: integer("payment_terms_days").default(30),
  discountRate: decimal("discount_rate", { precision: 5, scale: 2 }).default('0'),
  preferredCurrency: varchar("preferred_currency", { length: 3 }).default('GHS'),
  
  // Account Management
  accountManagerId: integer("account_manager_id").references(() => users.id),
  assignedAt: timestamp("assigned_at"),
  lastContactDate: timestamp("last_contact_date"),
  nextReviewDate: date("next_review_date"),
  
  // Performance Tracking
  totalTransactions: integer("total_transactions").default(0),
  totalVolume: decimal("total_volume", { precision: 15, scale: 2 }).default('0'),
  averageOrderValue: decimal("average_order_value", { precision: 10, scale: 2 }).default('0'),
  lastTransactionDate: timestamp("last_transaction_date"),
  
  // Onboarding & Verification
  onboardingCompletedAt: timestamp("onboarding_completed_at"),
  documentsVerified: boolean("documents_verified").default(false),
  creditCheckCompleted: boolean("credit_check_completed").default(false),
  complianceApproved: boolean("compliance_approved").default(false),
  
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  enterpriseAccountCodeIdx: index("enterprise_account_code_idx").on(table.accountCode),
  enterpriseAccountStatusIdx: index("enterprise_account_status_idx").on(table.accountStatus),
  enterpriseAccountTierIdx: index("enterprise_account_tier_idx").on(table.accountTier),
  enterpriseAccountRegionIdx: index("enterprise_account_region_idx").on(table.region),
  enterpriseAccountManagerIdx: index("enterprise_account_manager_idx").on(table.accountManagerId),
}));

// Enterprise Contact Persons - Multiple contacts per enterprise account
export const enterpriseContactPersons = pgTable("enterprise_contact_persons", {
  id: serial("id").primaryKey(),
  enterpriseAccountId: integer("enterprise_account_id").references(() => enterpriseAccounts.id).notNull(),
  
  // Contact Information
  fullName: varchar("full_name", { length: 100 }).notNull(),
  email: varchar("email", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  alternatePhone: varchar("alternate_phone", { length: 20 }),
  title: varchar("title", { length: 50 }),
  department: varchar("department", { length: 50 }),
  
  // Contact Preferences
  isPrimaryContact: boolean("is_primary_contact").default(false),
  receivesInvoices: boolean("receives_invoices").default(false),
  receivesReports: boolean("receives_reports").default(false),
  receivesTechnicalUpdates: boolean("receives_technical_updates").default(false),
  preferredContactMethod: varchar("preferred_contact_method", { length: 20 }).default('email'),
  
  // Authorization & Access
  hasApiAccess: boolean("has_api_access").default(false),
  canApproveOrders: boolean("can_approve_orders").default(false),
  canViewReports: boolean("can_view_reports").default(false),
  maxOrderAmount: decimal("max_order_amount", { precision: 10, scale: 2 }),
  
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  enterpriseContactAccountIdx: index("enterprise_contact_account_idx").on(table.enterpriseAccountId),
  enterpriseContactEmailIdx: index("enterprise_contact_email_idx").on(table.email),
  enterpriseContactPrimaryIdx: index("enterprise_contact_primary_idx").on(table.isPrimaryContact),
}));

// PARTNERSHIPS MANAGEMENT

// Partner Organizations - External business partners
export const partnerOrganizations = pgTable("partner_organizations", {
  id: serial("id").primaryKey(),
  partnerCode: varchar("partner_code", { length: 20 }).unique().notNull(),
  
  // Partner Identity
  organizationName: varchar("organization_name", { length: 200 }).notNull(),
  partnershipType: partnershipTypeEnum("partnership_type").notNull(),
  businessType: ghanaBusinessTypeEnum("ghana_business_type"),
  partnershipStatus: partnershipStatusEnum("partnership_status").default('pending'),
  
  // Business Information
  businessRegistrationNumber: varchar("business_registration_number", { length: 50 }),
  taxNumber: varchar("tax_number", { length: 50 }),
  businessLicense: varchar("business_license", { length: 50 }),
  businessAddress: text("business_address"),
  city: varchar("city", { length: 50 }),
  region: ghanaRegionEnum("region"),
  country: varchar("country", { length: 50 }).default('Ghana'),
  
  // Contact Information
  primaryContactName: varchar("primary_contact_name", { length: 100 }),
  primaryContactEmail: varchar("primary_contact_email", { length: 100 }),
  primaryContactPhone: varchar("primary_contact_phone", { length: 20 }),
  alternateContactName: varchar("alternate_contact_name", { length: 100 }),
  alternateContactEmail: varchar("alternate_contact_email", { length: 100 }),
  alternateContactPhone: varchar("alternate_contact_phone", { length: 20 }),
  
  // Partnership Terms
  partnershipStartDate: date("partnership_start_date"),
  partnershipEndDate: date("partnership_end_date"),
  autoRenewal: boolean("auto_renewal").default(false),
  noticePerioaDays: integer("notice_period_days").default(30),
  
  // Performance & Requirements
  minimumVolume: decimal("minimum_volume", { precision: 12, scale: 2 }),
  minimumRevenue: decimal("minimum_revenue", { precision: 12, scale: 2 }),
  performanceRequirements: jsonb("performance_requirements"),
  exclusivityTerms: text("exclusivity_terms"),
  territorialRights: text("territorial_rights"),
  
  // Financial Terms
  commissionRate: decimal("commission_rate", { precision: 5, scale: 2 }),
  fixedFee: decimal("fixed_fee", { precision: 10, scale: 2 }),
  paymentTerms: paymentScheduleEnum("payment_terms").default('monthly'),
  creditLimit: decimal("credit_limit", { precision: 12, scale: 2 }).default('0'),
  
  // Ghana-Specific Features
  trotroStationCoverage: text("trotro_station_coverage").array(),
  marketVendorNetwork: text("market_vendor_network").array(),
  regionalCoverage: text("regional_coverage").array(),
  languageCapabilities: text("language_capabilities").array(),
  culturalExpertise: text("cultural_expertise"),
  
  // Compliance & Documentation
  complianceStatus: complianceStatusEnum("compliance_status").default('warning'),
  lastComplianceCheck: timestamp("last_compliance_check"),
  nextComplianceReview: date("next_compliance_review"),
  requiredDocuments: text("required_documents").array(),
  documentationComplete: boolean("documentation_complete").default(false),
  
  // Partnership Management
  partnerManagerId: integer("partner_manager_id").references(() => users.id),
  onboardingCompletedAt: timestamp("onboarding_completed_at"),
  lastPerformanceReview: date("last_performance_review"),
  nextPerformanceReview: date("next_performance_review"),
  
  notes: text("notes"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  partnerCodeIdx: index("partner_code_idx").on(table.partnerCode),
  partnerTypeIdx: index("partner_type_idx").on(table.partnershipType),
  partnerStatusIdx: index("partner_status_idx").on(table.partnershipStatus),
  partnerRegionIdx: index("partner_region_idx").on(table.region),
  partnerManagerIdx: index("partner_manager_idx").on(table.partnerManagerId),
}));

// Partnership Contracts - Legal agreements and terms
export const partnershipContracts = pgTable("partnership_contracts", {
  id: serial("id").primaryKey(),
  contractNumber: varchar("contract_number", { length: 30 }).unique().notNull(),
  partnerOrganizationId: integer("partner_organization_id").references(() => partnerOrganizations.id).notNull(),
  
  // Contract Details
  contractType: contractTypeEnum("contract_type").notNull(),
  contractStatus: contractStatusEnum("contract_status").default('draft'),
  contractTitle: varchar("contract_title", { length: 200 }).notNull(),
  contractDescription: text("contract_description"),
  
  // Contract Terms
  effectiveDate: date("effective_date").notNull(),
  expiryDate: date("expiry_date").notNull(),
  autoRenewal: boolean("auto_renewal").default(false),
  renewalTermMonths: integer("renewal_term_months").default(12),
  noticePerioaDays: integer("notice_period_days").default(30),
  
  // Financial Terms
  contractValue: decimal("contract_value", { precision: 15, scale: 2 }),
  setupFee: decimal("setup_fee", { precision: 10, scale: 2 }).default('0'),
  monthlyFee: decimal("monthly_fee", { precision: 10, scale: 2 }).default('0'),
  transactionFee: decimal("transaction_fee", { precision: 8, scale: 4 }).default('0'),
  revenueSharePercentage: decimal("revenue_share_percentage", { precision: 5, scale: 2 }).default('0'),
  minimumGuarantee: decimal("minimum_guarantee", { precision: 12, scale: 2 }).default('0'),
  
  // Service Level Agreements (SLAs)
  uptimeRequirement: decimal("uptime_requirement", { precision: 5, scale: 2 }).default('99.9'),
  responseTimeSla: integer("response_time_sla"), // in minutes
  resolutionTimeSla: integer("resolution_time_sla"), // in hours
  supportLevelRequired: varchar("support_level_required", { length: 30 }),
  performanceMetrics: jsonb("performance_metrics"),
  
  // Compliance & Legal
  governingLaw: varchar("governing_law", { length: 50 }).default('Ghana'),
  jurisdiction: varchar("jurisdiction", { length: 50 }).default('Ghana'),
  disputeResolutionMethod: varchar("dispute_resolution_method", { length: 30 }).default('arbitration'),
  confidentialityTerms: text("confidentiality_terms"),
  ipOwnershipTerms: text("ip_ownership_terms"),
  dataProtectionTerms: text("data_protection_terms"),
  
  // Contract Management
  contractDrafterUserId: integer("contract_drafter_user_id").references(() => users.id),
  approvedByUserId: integer("approved_by_user_id").references(() => users.id),
  partnerSignedDate: timestamp("partner_signed_date"),
  empAwaSignedDate: timestamp("empawa_signed_date"),
  
  // Document Management
  contractDocument: varchar("contract_document", { length: 500 }), // File path/URL
  signedCopyDocument: varchar("signed_copy_document", { length: 500 }),
  amendmentDocuments: text("amendment_documents").array(),
  
  // Performance Tracking
  lastPerformanceReview: date("last_performance_review"),
  nextPerformanceReview: date("next_performance_review"),
  complianceScore: decimal("compliance_score", { precision: 5, scale: 2 }),
  breachesRecorded: integer("breaches_recorded").default(0),
  
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  contractNumberIdx: index("contract_number_idx").on(table.contractNumber),
  contractPartnerIdx: index("contract_partner_idx").on(table.partnerOrganizationId),
  contractStatusIdx: index("contract_status_idx").on(table.contractStatus),
  contractTypeIdx: index("contract_type_idx").on(table.contractType),
  contractDatesIdx: index("contract_dates_idx").on(table.effectiveDate, table.expiryDate),
}));

// API MANAGEMENT & THIRD-PARTY INTEGRATIONS

// Third-Party API Keys - External integration management
export const thirdPartyApiKeys = pgTable("third_party_api_keys", {
  id: serial("id").primaryKey(),
  keyName: varchar("key_name", { length: 100 }).unique().notNull(),
  
  // API Key Details
  apiProvider: varchar("api_provider", { length: 100 }).notNull(), // 'twilio', 'mtn_momo', 'vodafone_cash', etc.
  serviceCategory: varchar("service_category", { length: 50 }).notNull(), // 'payment', 'sms', 'logistics', 'analytics'
  keyTier: apiKeyTierEnum("key_tier").default('basic'),
  keyStatus: apiKeyStatusEnum("key_status").default('active'),
  
  // Authentication Details
  apiKey: varchar("api_key", { length: 500 }).notNull(), // Encrypted
  apiSecret: varchar("api_secret", { length: 500 }), // Encrypted
  accessToken: text("access_token"), // Encrypted
  refreshToken: text("refresh_token"), // Encrypted
  webhookSecret: varchar("webhook_secret", { length: 200 }), // Encrypted
  
  // Configuration
  baseUrl: varchar("base_url", { length: 200 }),
  apiVersion: varchar("api_version", { length: 20 }),
  configurationJson: jsonb("configuration_json"),
  customHeaders: jsonb("custom_headers"),
  
  // Usage & Limits
  rateLimitPerMinute: integer("rate_limit_per_minute").default(60),
  rateLimitPerHour: integer("rate_limit_per_hour").default(1000),
  rateLimitPerDay: integer("rate_limit_per_day").default(10000),
  monthlyUsageLimit: integer("monthly_usage_limit"),
  currentMonthUsage: integer("current_month_usage").default(0),
  
  // Cost Tracking
  costPerRequest: decimal("cost_per_request", { precision: 8, scale: 6 }).default('0'),
  monthlyFixedCost: decimal("monthly_fixed_cost", { precision: 10, scale: 2 }).default('0'),
  currentMonthCost: decimal("current_month_cost", { precision: 12, scale: 2 }).default('0'),
  
  // Monitoring & Health
  lastUsedAt: timestamp("last_used_at"),
  lastHealthCheck: timestamp("last_health_check"),
  healthStatus: varchar("health_status", { length: 20 }).default('unknown'),
  errorRate: decimal("error_rate", { precision: 5, scale: 2 }).default('0'),
  averageResponseTime: integer("average_response_time"), // in milliseconds
  
  // Lifecycle Management
  provisionedAt: timestamp("provisioned_at"),
  expiresAt: timestamp("expires_at"),
  lastRotatedAt: timestamp("last_rotated_at"),
  nextRotationDue: date("next_rotation_due"),
  
  // Access Control
  allowedEnvironments: text("allowed_environments").array(), // 'development', 'staging', 'production'
  allowedIPs: text("allowed_ips").array(),
  restrictedEndpoints: text("restricted_endpoints").array(),
  
  // Compliance & Security
  complianceLevel: varchar("compliance_level", { length: 30 }),
  dataClassification: varchar("data_classification", { length: 30 }),
  encryptionRequired: boolean("encryption_required").default(true),
  auditLoggingEnabled: boolean("audit_logging_enabled").default(true),
  
  createdBy: integer("created_by").references(() => users.id).notNull(),
  managedBy: integer("managed_by").references(() => users.id),
  notes: text("notes"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  apiKeyNameIdx: index("api_key_name_idx").on(table.keyName),
  apiKeyProviderIdx: index("api_key_provider_idx").on(table.apiProvider),
  apiKeyStatusIdx: index("api_key_status_idx").on(table.keyStatus),
  apiKeyTierIdx: index("api_key_tier_idx").on(table.keyTier),
  apiKeyCategoryIdx: index("api_key_category_idx").on(table.serviceCategory),
}));

// API Usage Analytics - Track third-party API consumption
export const apiUsageAnalytics = pgTable("api_usage_analytics", {
  id: serial("id").primaryKey(),
  thirdPartyApiKeyId: integer("third_party_api_key_id").references(() => thirdPartyApiKeys.id).notNull(),
  
  // Usage Metrics
  usageDate: date("usage_date").notNull(),
  totalRequests: integer("total_requests").default(0),
  successfulRequests: integer("successful_requests").default(0),
  failedRequests: integer("failed_requests").default(0),
  errorRequests: integer("error_requests").default(0),
  
  // Performance Metrics
  averageResponseTime: integer("average_response_time"), // milliseconds
  minResponseTime: integer("min_response_time"),
  maxResponseTime: integer("max_response_time"),
  timeoutRequests: integer("timeout_requests").default(0),
  
  // Cost Analysis
  totalCost: decimal("total_cost", { precision: 12, scale: 4 }).default('0'),
  costPerRequest: decimal("cost_per_request", { precision: 8, scale: 6 }).default('0'),
  
  // Endpoint Usage Breakdown
  endpointUsageBreakdown: jsonb("endpoint_usage_breakdown"), // {"/api/endpoint": count}
  httpMethodBreakdown: jsonb("http_method_breakdown"), // {"GET": count, "POST": count}
  responseCodeBreakdown: jsonb("response_code_breakdown"), // {"200": count, "401": count}
  
  // Ghana-Specific Usage
  mobileMoneyRequests: integer("mobile_money_requests").default(0),
  smsRequests: integer("sms_requests").default(0),
  whatsappRequests: integer("whatsapp_requests").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  apiUsageKeyIdx: index("api_usage_key_idx").on(table.thirdPartyApiKeyId),
  apiUsageDateIdx: index("api_usage_date_idx").on(table.usageDate),
  apiUsageKeyDateIdx: index("api_usage_key_date_idx").on(table.thirdPartyApiKeyId, table.usageDate),
}));

// REVENUE SHARING & AFFILIATE PROGRAMS

// Revenue Sharing Models - Commission structures for partners
export const revenueSharingModels = pgTable("revenue_sharing_models", {
  id: serial("id").primaryKey(),
  modelName: varchar("model_name", { length: 100 }).unique().notNull(),
  modelCode: varchar("model_code", { length: 20 }).unique().notNull(),
  
  // Model Configuration
  shareType: revenueShareTypeEnum("share_type").notNull(),
  modelDescription: text("model_description"),
  isActive: boolean("is_active").default(true),
  
  // Commission Structure
  basePercentage: decimal("base_percentage", { precision: 5, scale: 2 }).default('0'), // Base commission %
  fixedAmount: decimal("fixed_amount", { precision: 10, scale: 2 }).default('0'), // Fixed amount per transaction
  minimumCommission: decimal("minimum_commission", { precision: 8, scale: 2 }).default('0'),
  maximumCommission: decimal("maximum_commission", { precision: 10, scale: 2 }),
  
  // Tiered Commission Structure
  tier1Threshold: decimal("tier1_threshold", { precision: 12, scale: 2 }).default('0'),
  tier1Rate: decimal("tier1_rate", { precision: 5, scale: 2 }).default('0'),
  tier2Threshold: decimal("tier2_threshold", { precision: 12, scale: 2 }).default('0'),
  tier2Rate: decimal("tier2_rate", { precision: 5, scale: 2 }).default('0'),
  tier3Threshold: decimal("tier3_threshold", { precision: 12, scale: 2 }).default('0'),
  tier3Rate: decimal("tier3_rate", { precision: 5, scale: 2 }).default('0'),
  
  // Performance Bonuses
  volumeBonusThreshold: decimal("volume_bonus_threshold", { precision: 12, scale: 2 }),
  volumeBonusRate: decimal("volume_bonus_rate", { precision: 5, scale: 2 }).default('0'),
  qualityBonusRate: decimal("quality_bonus_rate", { precision: 5, scale: 2 }).default('0'),
  loyaltyBonusRate: decimal("loyalty_bonus_rate", { precision: 5, scale: 2 }).default('0'),
  
  // Payment Terms
  paymentSchedule: paymentScheduleEnum("payment_schedule").default('monthly'),
  paymentDelay_Days: integer("payment_delay_days").default(30),
  minimumPayoutAmount: decimal("minimum_payout_amount", { precision: 8, scale: 2 }).default('10'),
  
  // Applicable Categories
  applicablePartnerTypes: text("applicable_partner_types").array(),
  applicableProductCategories: text("applicable_product_categories").array(),
  applicableRegions: text("applicable_regions").array(),
  
  // Ghana-Specific Features
  trotroOperatorBonus: decimal("trotro_operator_bonus", { precision: 5, scale: 2 }).default('0'),
  marketVendorBonus: decimal("market_vendor_bonus", { precision: 5, scale: 2 }).default('0'),
  regionalBonus: jsonb("regional_bonus"), // {"Greater Accra": 1.5, "Ashanti": 1.2}
  
  createdBy: integer("created_by").references(() => users.id).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  revenueModelCodeIdx: index("revenue_model_code_idx").on(table.modelCode),
  revenueModelTypeIdx: index("revenue_model_type_idx").on(table.shareType),
  revenueModelActiveIdx: index("revenue_model_active_idx").on(table.isActive),
}));

// Partner Revenue Tracking - Track earnings for each partner
export const partnerRevenueTracking = pgTable("partner_revenue_tracking", {
  id: serial("id").primaryKey(),
  partnerOrganizationId: integer("partner_organization_id").references(() => partnerOrganizations.id).notNull(),
  revenueSharingModelId: integer("revenue_sharing_model_id").references(() => revenueSharingModels.id).notNull(),
  
  // Tracking Period
  trackingMonth: varchar("tracking_month", { length: 7 }).notNull(), // "2025-09"
  
  // Volume Metrics
  totalTransactions: integer("total_transactions").default(0),
  totalVolume: decimal("total_volume", { precision: 15, scale: 2 }).default('0'),
  totalRevenue: decimal("total_revenue", { precision: 15, scale: 2 }).default('0'),
  averageTransactionValue: decimal("average_transaction_value", { precision: 10, scale: 2 }).default('0'),
  
  // Commission Calculation
  baseCommission: decimal("base_commission", { precision: 12, scale: 2 }).default('0'),
  tierBonuses: decimal("tier_bonuses", { precision: 10, scale: 2 }).default('0'),
  volumeBonuses: decimal("volume_bonuses", { precision: 10, scale: 2 }).default('0'),
  performanceBonuses: decimal("performance_bonuses", { precision: 10, scale: 2 }).default('0'),
  totalCommission: decimal("total_commission", { precision: 12, scale: 2 }).default('0'),
  
  // Deductions & Adjustments
  fees: decimal("fees", { precision: 8, scale: 2 }).default('0'),
  chargebacks: decimal("chargebacks", { precision: 8, scale: 2 }).default('0'),
  adjustments: decimal("adjustments", { precision: 8, scale: 2 }).default('0'),
  netPayout: decimal("net_payout", { precision: 12, scale: 2 }).default('0'),
  
  // Performance Metrics
  conversionRate: decimal("conversion_rate", { precision: 5, scale: 2 }).default('0'),
  customerRetentionRate: decimal("customer_retention_rate", { precision: 5, scale: 2 }).default('0'),
  qualityScore: decimal("quality_score", { precision: 5, scale: 2 }).default('0'),
  
  // Ghana-Specific Metrics
  trotroNetworkPerformance: decimal("trotro_network_performance", { precision: 5, scale: 2 }).default('0'),
  marketVendorEngagement: decimal("market_vendor_engagement", { precision: 5, scale: 2 }).default('0'),
  regionalCoverage: text("regional_coverage").array(),
  
  // Payment Status
  paymentStatus: varchar("payment_status", { length: 20 }).default('pending'),
  scheduledPaymentDate: date("scheduled_payment_date"),
  actualPaymentDate: timestamp("actual_payment_date"),
  paymentReferenceNumber: varchar("payment_reference_number", { length: 50 }),
  
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  partnerRevenuePartnerIdx: index("partner_revenue_partner_idx").on(table.partnerOrganizationId),
  partnerRevenueMonthIdx: index("partner_revenue_month_idx").on(table.trackingMonth),
  partnerRevenuePartnerMonthIdx: index("partner_revenue_partner_month_idx").on(table.partnerOrganizationId, table.trackingMonth),
  partnerRevenuePaymentIdx: index("partner_revenue_payment_idx").on(table.paymentStatus),
}));

// GHANA BUSINESS INTEGRATION

// Trotro Operator Networks - Local transport partnerships
export const trotroOperatorNetworks = pgTable("trotro_operator_networks", {
  id: serial("id").primaryKey(),
  networkCode: varchar("network_code", { length: 20 }).unique().notNull(),
  partnerOrganizationId: integer("partner_organization_id").references(() => partnerOrganizations.id).notNull(),
  
  // Network Details
  networkName: varchar("network_name", { length: 100 }).notNull(),
  stationName: varchar("station_name", { length: 100 }).notNull(),
  stationLocation: varchar("station_location", { length: 200 }).notNull(),
  region: ghanaRegionEnum("region").notNull(),
  gpsCoordinates: varchar("gps_coordinates", { length: 50 }),
  
  // Operational Details
  operatingHours: varchar("operating_hours", { length: 50 }),
  peakHours: text("peak_hours").array(), // ["07:00-09:00", "17:00-19:00"]
  majorRoutes: text("major_routes").array(), // Route descriptions
  dailyPassengerCapacity: integer("daily_passenger_capacity"),
  numberOfVehicles: integer("number_of_vehicles"),
  
  // Contact Information
  stationManagerName: varchar("station_manager_name", { length: 100 }),
  stationManagerPhone: varchar("station_manager_phone", { length: 20 }),
  alternateContactName: varchar("alternate_contact_name", { length: 100 }),
  alternateContactPhone: varchar("alternate_contact_phone", { length: 20 }),
  
  // Business Integration
  hasEmpawaPOSSystem: boolean("has_empawa_pos_system").default(false),
  acceptsMobilePayments: boolean("accepts_mobile_payments").default(false),
  offersCreditServices: boolean("offers_credit_services").default(false),
  participatesInPromotions: boolean("participates_in_promotions").default(false),
  
  // Performance Metrics
  monthlyTransactionCount: integer("monthly_transaction_count").default(0),
  monthlyRevenue: decimal("monthly_revenue", { precision: 10, scale: 2 }).default('0'),
  customerSatisfactionScore: decimal("customer_satisfaction_score", { precision: 3, scale: 2 }),
  
  // Partnership Terms
  commissionRate: decimal("commission_rate", { precision: 5, scale: 2 }),
  monthlyTarget: decimal("monthly_target", { precision: 10, scale: 2 }),
  incentiveStructure: jsonb("incentive_structure"),
  
  // Cultural & Language Support
  localLanguagesSpoken: text("local_languages_spoken").array(),
  culturalSpecializations: text("cultural_specializations"),
  communityConnections: text("community_connections"),
  
  partnershipStartDate: date("partnership_start_date"),
  isActive: boolean("is_active").default(true),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  trotroNetworkCodeIdx: index("trotro_network_code_idx").on(table.networkCode),
  trotroNetworkPartnerIdx: index("trotro_network_partner_idx").on(table.partnerOrganizationId),
  trotroNetworkRegionIdx: index("trotro_network_region_idx").on(table.region),
  trotroNetworkActiveIdx: index("trotro_network_active_idx").on(table.isActive),
}));

// Market Vendor Alliances - Partnerships with market traders
export const marketVendorAlliances = pgTable("market_vendor_alliances", {
  id: serial("id").primaryKey(),
  allianceCode: varchar("alliance_code", { length: 20 }).unique().notNull(),
  partnerOrganizationId: integer("partner_organization_id").references(() => partnerOrganizations.id).notNull(),
  
  // Market Details
  marketName: varchar("market_name", { length: 100 }).notNull(),
  marketLocation: varchar("market_location", { length: 200 }).notNull(),
  region: ghanaRegionEnum("region").notNull(),
  marketType: varchar("market_type", { length: 30 }), // 'central', 'community', 'specialized'
  
  // Vendor Information
  leadVendorName: varchar("lead_vendor_name", { length: 100 }),
  leadVendorPhone: varchar("lead_vendor_phone", { length: 20 }),
  numberOfVendors: integer("number_of_vendors"),
  productCategories: text("product_categories").array(),
  
  // Alliance Structure
  allianceType: varchar("alliance_type", { length: 30 }), // 'cooperative', 'association', 'informal_group'
  organizationLevel: varchar("organization_level", { length: 30 }), // 'registered', 'unregistered'
  leadershipStructure: text("leadership_structure"),
  meetingSchedule: varchar("meeting_schedule", { length: 50 }),
  
  // Business Integration
  hasGroupPOSSystem: boolean("has_group_pos_system").default(false),
  usesMobilePayments: boolean("uses_mobile_payments").default(false),
  participatesInCreditProgram: boolean("participates_in_credit_program").default(false),
  hasGroupBulkPurchasing: boolean("has_group_bulk_purchasing").default(false),
  
  // Market Operations
  operatingDays: text("operating_days").array(), // ["monday", "tuesday"]
  operatingHours: varchar("operating_hours", { length: 50 }),
  peakTradingHours: text("peak_trading_hours").array(),
  seasonalVariations: text("seasonal_variations"),
  majorSuppliers: text("major_suppliers").array(),
  
  // Performance & Economics
  monthlyTotalRevenue: decimal("monthly_total_revenue", { precision: 12, scale: 2 }),
  averageVendorRevenue: decimal("average_vendor_revenue", { precision: 10, scale: 2 }),
  empAwaIntegrationLevel: decimal("empawa_integration_level", { precision: 3, scale: 2 }), // 0-100%
  digitalPaymentAdoption: decimal("digital_payment_adoption", { precision: 3, scale: 2 }), // 0-100%
  
  // Support & Training
  trainingProgramsCompleted: text("training_programs_completed").array(),
  supportMaterialsProvided: text("support_materials_provided").array(),
  lastTrainingDate: date("last_training_date"),
  nextTrainingScheduled: date("next_training_scheduled"),
  
  // Cultural & Social Impact
  localLanguageSupport: text("local_language_support").array(),
  communityImpactMeasures: text("community_impact_measures"),
  womensParticipationRate: decimal("womens_participation_rate", { precision: 3, scale: 2 }),
  youthEngagement: text("youth_engagement"),
  
  partnershipStartDate: date("partnership_start_date"),
  isActive: boolean("is_active").default(true),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  marketAllianceCodeIdx: index("market_alliance_code_idx").on(table.allianceCode),
  marketAlliancePartnerIdx: index("market_alliance_partner_idx").on(table.partnerOrganizationId),
  marketAllianceRegionIdx: index("market_alliance_region_idx").on(table.region),
  marketAllianceActiveIdx: index("market_alliance_active_idx").on(table.isActive),
}));

// Enterprise Partnership Performance - Track partnership success metrics
export const enterprisePartnershipPerformance = pgTable("enterprise_partnership_performance", {
  id: serial("id").primaryKey(),
  partnerOrganizationId: integer("partner_organization_id").references(() => partnerOrganizations.id).notNull(),
  
  // Performance Period
  performanceMonth: varchar("performance_month", { length: 7 }).notNull(), // "2025-09"
  
  // Volume & Transaction Metrics
  totalTransactions: integer("total_transactions").default(0),
  transactionVolume: decimal("transaction_volume", { precision: 15, scale: 2 }).default('0'),
  averageTransactionSize: decimal("average_transaction_size", { precision: 10, scale: 2 }).default('0'),
  uniqueCustomers: integer("unique_customers").default(0),
  repeatCustomers: integer("repeat_customers").default(0),
  
  // Revenue Performance
  revenueGenerated: decimal("revenue_generated", { precision: 15, scale: 2 }).default('0'),
  commissionEarned: decimal("commission_earned", { precision: 12, scale: 2 }).default('0'),
  profitMargin: decimal("profit_margin", { precision: 5, scale: 2 }).default('0'),
  
  // Quality Metrics
  customerSatisfactionScore: decimal("customer_satisfaction_score", { precision: 3, scale: 2 }),
  averageRating: decimal("average_rating", { precision: 3, scale: 2 }),
  complaintCount: integer("complaint_count").default(0),
  resolutionRate: decimal("resolution_rate", { precision: 5, scale: 2 }).default('0'),
  
  // Operational Excellence
  onTimeDeliveryRate: decimal("on_time_delivery_rate", { precision: 5, scale: 2 }).default('0'),
  serviceUptimePercentage: decimal("service_uptime_percentage", { precision: 5, scale: 2 }).default('0'),
  responseTimeAverage: integer("response_time_average"), // in minutes
  processingTimeAverage: integer("processing_time_average"), // in minutes
  
  // Growth Metrics
  monthOverMonthGrowth: decimal("month_over_month_growth", { precision: 6, scale: 2 }).default('0'),
  customerAcquisitionCount: integer("customer_acquisition_count").default(0),
  customerRetentionRate: decimal("customer_retention_rate", { precision: 5, scale: 2 }).default('0'),
  marketPenetration: decimal("market_penetration", { precision: 5, scale: 2 }).default('0'),
  
  // Ghana-Specific Performance
  trotroNetworkUtilization: decimal("trotro_network_utilization", { precision: 5, scale: 2 }).default('0'),
  marketVendorEngagement: decimal("market_vendor_engagement", { precision: 5, scale: 2 }).default('0'),
  regionalCoverageExpansion: integer("regional_coverage_expansion").default(0),
  localLanguageAdoption: decimal("local_language_adoption", { precision: 5, scale: 2 }).default('0'),
  
  // Compliance & Risk
  complianceScore: decimal("compliance_score", { precision: 5, scale: 2 }).default('100'),
  riskScore: decimal("risk_score", { precision: 5, scale: 2 }).default('0'),
  auditFindingsCount: integer("audit_findings_count").default(0),
  correctiveActionsCount: integer("corrective_actions_count").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  enterprisePerformancePartnerIdx: index("enterprise_performance_partner_idx").on(table.partnerOrganizationId),
  enterprisePerformanceMonthIdx: index("enterprise_performance_month_idx").on(table.performanceMonth),
  enterprisePerformancePartnerMonthIdx: index("enterprise_performance_partner_month_idx").on(table.partnerOrganizationId, table.performanceMonth),
}));

// CREATE INSERT SCHEMAS FOR ALL ENTERPRISE & PARTNERSHIPS TABLES

export const insertEnterpriseAccountSchema = createInsertSchema(enterpriseAccounts).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertEnterpriseAccount = z.infer<typeof insertEnterpriseAccountSchema>;
export type EnterpriseAccount = typeof enterpriseAccounts.$inferSelect;

export const insertEnterpriseContactPersonSchema = createInsertSchema(enterpriseContactPersons).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertEnterpriseContactPerson = z.infer<typeof insertEnterpriseContactPersonSchema>;
export type EnterpriseContactPerson = typeof enterpriseContactPersons.$inferSelect;

export const insertPartnerOrganizationSchema = createInsertSchema(partnerOrganizations).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPartnerOrganization = z.infer<typeof insertPartnerOrganizationSchema>;
export type PartnerOrganization = typeof partnerOrganizations.$inferSelect;

export const insertPartnershipContractSchema = createInsertSchema(partnershipContracts).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPartnershipContract = z.infer<typeof insertPartnershipContractSchema>;
export type PartnershipContract = typeof partnershipContracts.$inferSelect;

export const insertThirdPartyApiKeySchema = createInsertSchema(thirdPartyApiKeys).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertThirdPartyApiKey = z.infer<typeof insertThirdPartyApiKeySchema>;
export type ThirdPartyApiKey = typeof thirdPartyApiKeys.$inferSelect;

export const insertApiUsageAnalyticsSchema = createInsertSchema(apiUsageAnalytics).omit({ id: true, createdAt: true });
export type InsertApiUsageAnalytics = z.infer<typeof insertApiUsageAnalyticsSchema>;
export type ApiUsageAnalytics = typeof apiUsageAnalytics.$inferSelect;

export const insertRevenueSharingModelSchema = createInsertSchema(revenueSharingModels).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertRevenueSharingModel = z.infer<typeof insertRevenueSharingModelSchema>;
export type RevenueSharingModel = typeof revenueSharingModels.$inferSelect;

export const insertPartnerRevenueTrackingSchema = createInsertSchema(partnerRevenueTracking).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPartnerRevenueTracking = z.infer<typeof insertPartnerRevenueTrackingSchema>;
export type PartnerRevenueTracking = typeof partnerRevenueTracking.$inferSelect;

export const insertTrotroOperatorNetworkSchema = createInsertSchema(trotroOperatorNetworks).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTrotroOperatorNetwork = z.infer<typeof insertTrotroOperatorNetworkSchema>;
export type TrotroOperatorNetwork = typeof trotroOperatorNetworks.$inferSelect;

export const insertMarketVendorAllianceSchema = createInsertSchema(marketVendorAlliances).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMarketVendorAlliance = z.infer<typeof insertMarketVendorAllianceSchema>;
export type MarketVendorAlliance = typeof marketVendorAlliances.$inferSelect;

export const insertEnterprisePartnershipPerformanceSchema = createInsertSchema(enterprisePartnershipPerformance).omit({ id: true, createdAt: true });
export type InsertEnterprisePartnershipPerformance = z.infer<typeof insertEnterprisePartnershipPerformanceSchema>;
export type EnterprisePartnershipPerformance = typeof enterprisePartnershipPerformance.$inferSelect;

// ==================================================================================
// COMPREHENSIVE SUPPORT MANAGEMENT ADMIN SYSTEM
// Complete customer support, dispute resolution, ticket management, and quality assurance
// ==================================================================================

// Support System Enums
export const supportTicketPriorityEnum = pgEnum('support_ticket_priority', ['low', 'medium', 'high', 'critical', 'emergency']);
export const supportTicketStatusEnum = pgEnum('support_ticket_status', ['open', 'in_progress', 'pending_customer', 'pending_internal', 'escalated', 'resolved', 'closed', 'reopened']);
export const supportTicketCategoryEnum = pgEnum('support_ticket_category', ['technical', 'billing', 'account', 'order', 'payment', 'delivery', 'dispute', 'feature_request', 'bug_report', 'general_inquiry']);
export const supportChannelEnum = pgEnum('support_channel', ['email', 'chat', 'phone', 'whatsapp', 'sms', 'in_app', 'social_media', 'community_forum']);
export const disputeResolutionStatusEnum = pgEnum('dispute_resolution_status', ['submitted', 'investigating', 'evidence_gathering', 'mediation', 'arbitration', 'resolved', 'closed', 'escalated']);
// Moved disputeCategoryEnum to earlier in file to avoid forward reference issues
export const agentStatusEnum = pgEnum('agent_status', ['available', 'busy', 'away', 'offline', 'break', 'training', 'meeting']);
export const agentSkillLevelEnum = pgEnum('agent_skill_level', ['trainee', 'junior', 'intermediate', 'senior', 'expert', 'supervisor']);
export const knowledgeBaseStatusEnum = pgEnum('knowledge_base_status', ['draft', 'review', 'published', 'archived', 'outdated']);
export const languageCodeEnum = pgEnum('language_code', ['en', 'tw', 'ga', 'ee', 'ha', 'ak', 'dag', 'gur']); // Ghana languages
export const satisfactionRatingEnum = pgEnum('satisfaction_rating', ['very_dissatisfied', 'dissatisfied', 'neutral', 'satisfied', 'very_satisfied']);
export const escalationReasonEnum = pgEnum('escalation_reason', ['sla_breach', 'customer_request', 'complexity', 'agent_unavailable', 'supervisor_required', 'policy_exception']);
export const resolutionTypeEnum = pgEnum('resolution_type', ['resolved_internally', 'escalated_external', 'refunded', 'replaced', 'compensation', 'policy_update', 'no_action_needed']);

// SUPPORT TICKETS SYSTEM

// Support Tickets - Core ticket management
export const supportTickets = pgTable("support_tickets", {
  id: serial("id").primaryKey(),
  ticketNumber: varchar("ticket_number", { length: 20 }).unique().notNull(),
  
  // Customer Information
  customerId: integer("customer_id").references(() => users.id),
  customerEmail: varchar("customer_email", { length: 100 }),
  customerPhone: varchar("customer_phone", { length: 20 }),
  customerName: varchar("customer_name", { length: 100 }),
  
  // Ticket Details
  subject: varchar("subject", { length: 200 }).notNull(),
  description: text("description").notNull(),
  category: supportTicketCategoryEnum("category").notNull(),
  priority: supportTicketPriorityEnum("priority").default('medium'),
  status: supportTicketStatusEnum("status").default('open'),
  channel: supportChannelEnum("channel").notNull(),
  
  // Assignment & Ownership
  assignedAgentId: integer("assigned_agent_id").references(() => users.id),
  assignedTeamId: integer("assigned_team_id"),
  previousAgentId: integer("previous_agent_id").references(() => users.id),
  
  // Ghana-Specific Features
  preferredLanguage: languageCodeEnum("preferred_language").default('en'),
  culturalContext: text("cultural_context"), // Cultural sensitivity notes
  ruralLocation: boolean("rural_location").default(false),
  
  // SLA & Performance Tracking
  slaTarget: timestamp("sla_target"), // When ticket should be resolved
  firstResponseAt: timestamp("first_response_at"),
  resolvedAt: timestamp("resolved_at"),
  closedAt: timestamp("closed_at"),
  reopenedAt: timestamp("reopened_at"),
  reopenCount: integer("reopen_count").default(0),
  
  // Resolution Details
  resolutionType: resolutionTypeEnum("resolution_type"),
  resolutionSummary: text("resolution_summary"),
  customerSatisfactionRating: satisfactionRatingEnum("customer_satisfaction_rating"),
  customerFeedback: text("customer_feedback"),
  
  // System References
  relatedOrderId: integer("related_order_id").references(() => orders.id),
  relatedTransactionId: varchar("related_transaction_id", { length: 50 }),
  relatedUserId: integer("related_user_id").references(() => users.id),
  
  // Metadata
  tags: text("tags").array().default(sql`ARRAY[]::text[]`),
  internalNotes: text("internal_notes"),
  customerVisible: boolean("customer_visible").default(true),
  
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  ticketStatusIdx: index("support_tickets_status_idx").on(table.status),
  ticketPriorityIdx: index("support_tickets_priority_idx").on(table.priority),
  ticketCategoryIdx: index("support_tickets_category_idx").on(table.category),
  ticketAssignedAgentIdx: index("support_tickets_assigned_agent_idx").on(table.assignedAgentId),
  ticketCustomerIdx: index("support_tickets_customer_idx").on(table.customerId),
  ticketSlaIdx: index("support_tickets_sla_idx").on(table.slaTarget),
  ticketChannelIdx: index("support_tickets_channel_idx").on(table.channel),
  ticketLanguageIdx: index("support_tickets_language_idx").on(table.preferredLanguage),
}));

// Support Ticket Messages - Communication thread
export const supportTicketMessages = pgTable("support_ticket_messages", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticket_id").references(() => supportTickets.id).notNull(),
  
  // Message Details
  content: text("content").notNull(),
  messageType: varchar("message_type", { length: 30 }).default('text'), // text, file, image, voice_note
  isInternal: boolean("is_internal").default(false),
  isAutomated: boolean("is_automated").default(false),
  
  // Sender Information
  senderId: integer("sender_id").references(() => users.id),
  senderType: varchar("sender_type", { length: 20 }), // agent, customer, system
  senderName: varchar("sender_name", { length: 100 }),
  
  // Communication Channel
  channel: supportChannelEnum("channel").notNull(),
  channelReference: varchar("channel_reference", { length: 100 }), // External message ID
  
  // Attachments & Media
  attachments: jsonb("attachments"), // File references and metadata
  
  // Language & Accessibility
  language: languageCodeEnum("language").default('en'),
  translatedFrom: languageCodeEnum("translated_from"),
  translatedContent: text("translated_content"),
  
  // Delivery Tracking
  sentAt: timestamp("sent_at").defaultNow(),
  readAt: timestamp("read_at"),
  deliveredAt: timestamp("delivered_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  ticketMessageTicketIdx: index("support_ticket_messages_ticket_idx").on(table.ticketId),
  ticketMessageSenderIdx: index("support_ticket_messages_sender_idx").on(table.senderId),
  ticketMessageChannelIdx: index("support_ticket_messages_channel_idx").on(table.channel),
  ticketMessageTypeIdx: index("support_ticket_messages_type_idx").on(table.messageType),
  ticketMessageDateIdx: index("support_ticket_messages_date_idx").on(table.sentAt),
}));

// DISPUTE RESOLUTION & CONFLICT MANAGEMENT

// Support Disputes - Advanced dispute resolution system
export const supportDisputes = pgTable("support_disputes", {
  id: serial("id").primaryKey(),
  disputeNumber: varchar("dispute_number", { length: 20 }).unique().notNull(),
  
  // Dispute Parties
  complainantId: integer("complainant_id").references(() => users.id).notNull(),
  respondentId: integer("respondent_id").references(() => users.id),
  
  // Dispute Details
  category: disputeCategoryEnum("category").notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  status: disputeResolutionStatusEnum("status").default('submitted'),
  
  // Financial Impact
  disputeAmount: decimal("dispute_amount", { precision: 12, scale: 2 }).default('0'),
  currency: varchar("currency", { length: 3 }).default('GHS'),
  refundRequested: boolean("refund_requested").default(false),
  refundAmount: decimal("refund_amount", { precision: 12, scale: 2 }).default('0'),
  
  // Related Records
  relatedOrderId: integer("related_order_id").references(() => orders.id),
  relatedTransactionId: varchar("related_transaction_id", { length: 50 }),
  supportTicketId: integer("support_ticket_id").references(() => supportTickets.id),
  
  // Resolution Tracking
  assignedMediatorId: integer("assigned_mediator_id").references(() => users.id),
  resolutionType: resolutionTypeEnum("resolution_type"),
  resolutionSummary: text("resolution_summary"),
  resolutionAmount: decimal("resolution_amount", { precision: 12, scale: 2 }).default('0'),
  
  // Evidence & Documentation
  evidence: jsonb("evidence"), // Files, screenshots, transaction records
  mediationNotes: text("mediation_notes"),
  
  // Ghana-Specific Features
  traditionalMediationRequested: boolean("traditional_mediation_requested").default(false),
  communityElderInvolved: boolean("community_elder_involved").default(false),
  
  // Timeline Tracking
  submittedAt: timestamp("submitted_at").defaultNow(),
  investigationStartedAt: timestamp("investigation_started_at"),
  mediationStartedAt: timestamp("mediation_started_at"),
  resolvedAt: timestamp("resolved_at"),
  closedAt: timestamp("closed_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  disputeStatusIdx: index("support_disputes_status_idx").on(table.status),
  disputeCategoryIdx: index("support_disputes_category_idx").on(table.category),
  disputeComplainantIdx: index("support_disputes_complainant_idx").on(table.complainantId),
  disputeRespondentIdx: index("support_disputes_respondent_idx").on(table.respondentId),
  disputeMediatorIdx: index("support_disputes_mediator_idx").on(table.assignedMediatorId),
  disputeOrderIdx: index("support_disputes_order_idx").on(table.relatedOrderId),
}));

// AGENT PERFORMANCE & MANAGEMENT

// Support Agents - Agent profile and performance tracking
export const supportAgents = pgTable("support_agents", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).unique().notNull(),
  
  // Agent Profile
  agentCode: varchar("agent_code", { length: 20 }).unique().notNull(),
  displayName: varchar("display_name", { length: 100 }).notNull(),
  status: agentStatusEnum("status").default('offline'),
  skillLevel: agentSkillLevelEnum("skill_level").default('trainee'),
  
  // Specializations & Languages
  specializations: text("specializations").array().default(sql`ARRAY[]::text[]`), // Categories they handle
  languages: text("languages").array().default(sql`ARRAY['en']::text[]`), // Languages they speak
  
  // Performance Metrics
  totalTicketsHandled: integer("total_tickets_handled").default(0),
  avgResolutionTime: integer("avg_resolution_time").default(0), // minutes
  avgResponseTime: integer("avg_response_time").default(0), // minutes
  customerSatisfactionScore: decimal("customer_satisfaction_score", { precision: 3, scale: 2 }).default('0'),
  firstContactResolutionRate: decimal("first_contact_resolution_rate", { precision: 5, scale: 2 }).default('0'),
  
  // Availability & Capacity
  maxConcurrentTickets: integer("max_concurrent_tickets").default(5),
  currentTicketLoad: integer("current_ticket_load").default(0),
  workingHours: jsonb("working_hours"), // Schedule definition
  timeZone: varchar("time_zone", { length: 50 }).default('Africa/Accra'),
  
  // Ghana-Specific Features
  regionAssignment: text("region_assignment").array(), // Ghana regions they cover
  culturalCompetency: text("cultural_competency").array(), // Cultural training completed
  
  // Training & Certification
  certifications: jsonb("certifications"),
  trainingCompleted: jsonb("training_completed"),
  lastTrainingDate: timestamp("last_training_date"),
  
  // Account Management
  isActive: boolean("is_active").default(true),
  hiredAt: timestamp("hired_at").defaultNow(),
  supervisorId: integer("supervisor_id").references(() => users.id),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  agentStatusIdx: index("support_agents_status_idx").on(table.status),
  agentSkillLevelIdx: index("support_agents_skill_level_idx").on(table.skillLevel),
  agentSupervisorIdx: index("support_agents_supervisor_idx").on(table.supervisorId),
  agentRegionIdx: index("support_agents_region_idx").on(table.regionAssignment),
}));

// KNOWLEDGE BASE & SELF-SERVICE

// Knowledge Base Articles - Multi-language help content
export const knowledgeBaseArticles = pgTable("knowledge_base_articles", {
  id: serial("id").primaryKey(),
  articleId: varchar("article_id", { length: 50 }).unique().notNull(),
  
  // Content Details
  title: varchar("title", { length: 200 }).notNull(),
  content: text("content").notNull(),
  summary: text("summary"),
  contentType: contentTypeEnum("content_type").notNull(),
  status: knowledgeBaseStatusEnum("status").default('draft'),
  
  // Categorization
  category: varchar("category", { length: 50 }).notNull(),
  subcategory: varchar("subcategory", { length: 50 }),
  tags: text("tags").array().default(sql`ARRAY[]::text[]`),
  keywords: text("keywords").array().default(sql`ARRAY[]::text[]`),
  
  // Language & Localization
  language: languageCodeEnum("language").default('en'),
  originalArticleId: varchar("original_article_id", { length: 50 }), // For translations
  translatedVersions: text("translated_versions").array().default(sql`ARRAY[]::text[]`),
  
  // Ghana-Specific Features
  isGhanaSpecific: boolean("is_ghana_specific").default(false),
  applicableRegions: text("applicable_regions").array(), // Ghana regions where applicable
  culturalNotes: text("cultural_notes"),
  
  // Media & Attachments
  featuredImage: varchar("featured_image", { length: 200 }),
  attachments: jsonb("attachments"),
  videoUrl: varchar("video_url", { length: 200 }),
  audioUrl: varchar("audio_url", { length: 200 }),
  
  // Performance Analytics
  viewCount: integer("view_count").default(0),
  helpfulVotes: integer("helpful_votes").default(0),
  unhelpfulVotes: integer("unhelpful_votes").default(0),
  avgRating: decimal("avg_rating", { precision: 3, scale: 2 }).default('0'),
  
  // SEO & Discovery
  slug: varchar("slug", { length: 200 }).unique(),
  metaDescription: text("meta_description"),
  searchPriority: integer("search_priority").default(0),
  
  // Content Management
  authorId: integer("author_id").references(() => users.id).notNull(),
  reviewerId: integer("reviewer_id").references(() => users.id),
  publishedAt: timestamp("published_at"),
  lastReviewedAt: timestamp("last_reviewed_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  articleStatusIdx: index("knowledge_base_articles_status_idx").on(table.status),
  articleCategoryIdx: index("knowledge_base_articles_category_idx").on(table.category),
  articleLanguageIdx: index("knowledge_base_articles_language_idx").on(table.language),
  articleContentTypeIdx: index("knowledge_base_articles_content_type_idx").on(table.contentType),
  articlePublishedIdx: index("knowledge_base_articles_published_idx").on(table.publishedAt),
  articleSlugIdx: uniqueIndex("knowledge_base_articles_slug_idx").on(table.slug),
}));

// MULTI-CHANNEL SUPPORT INTEGRATION

// Ambassador Chat Messages - Real-time ambassador-buyer communication
export const ambassadorChatMessages = pgTable("ambassador_chat_messages", {
  id: serial("id").primaryKey(),
  conversationId: varchar("conversation_id", { length: 100 }).notNull(),
  senderId: varchar("sender_id", { length: 50 }).notNull(),
  senderName: varchar("sender_name", { length: 100 }).notNull(),
  senderRole: userRoleEnum("sender_role").notNull(), // 'ambassador' | 'buyer' | 'seller'
  recipientId: varchar("recipient_id", { length: 50 }),
  message: text("message").notNull(),
  messageType: varchar("message_type", { length: 20 }).default('text'), // 'text' | 'voice' | 'image' | 'system'
  voiceUrl: varchar("voice_url", { length: 500 }),
  voiceDuration: integer("voice_duration"), // in seconds
  imageUrl: varchar("image_url", { length: 500 }),
  isRead: boolean("is_read").default(false),
  readAt: timestamp("read_at"),
  deliveredAt: timestamp("delivered_at"),
  status: varchar("status", { length: 20 }).default('sent'), // 'sent' | 'delivered' | 'read' | 'failed'
  metadata: jsonb("metadata").default({}), // Additional message data
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  conversationIdx: index("ambassador_chat_conversation_idx").on(table.conversationId),
  senderIdx: index("ambassador_chat_sender_idx").on(table.senderId),
  recipientIdx: index("ambassador_chat_recipient_idx").on(table.recipientId),
  createdAtIdx: index("ambassador_chat_created_at_idx").on(table.createdAt.desc()),
  statusIdx: index("ambassador_chat_status_idx").on(table.status)
}));

// Ambassador Chat Conversations - Manage chat sessions
export const ambassadorChatConversations = pgTable("ambassador_chat_conversations", {
  id: varchar("id", { length: 100 }).primaryKey(),
  ambassadorId: varchar("ambassador_id", { length: 50 }).notNull(),
  buyerId: varchar("buyer_id", { length: 50 }),
  sellerId: varchar("seller_id", { length: 50 }),
  title: varchar("title", { length: 200 }),
  requestId: varchar("request_id", { length: 100 }), // Link to buyer request
  productName: varchar("product_name", { length: 200 }),
  productPrice: decimal("product_price", { precision: 10, scale: 2 }),
  status: varchar("status", { length: 20 }).default('active'), // 'active' | 'resolved' | 'closed'
  lastMessageAt: timestamp("last_message_at"),
  isTyping: jsonb("is_typing").default({}), // Track who's typing
  metadata: jsonb("metadata").default({}),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  ambassadorIdx: index("ambassador_chat_conversations_ambassador_idx").on(table.ambassadorId),
  buyerIdx: index("ambassador_chat_conversations_buyer_idx").on(table.buyerId),
  sellerIdx: index("ambassador_chat_conversations_seller_idx").on(table.sellerId),
  statusIdx: index("ambassador_chat_conversations_status_idx").on(table.status),
  lastMessageIdx: index("ambassador_chat_conversations_last_message_idx").on(table.lastMessageAt.desc())
}));

// Support Chat Sessions - Real-time chat management
export const supportChatSessions = pgTable("support_chat_sessions", {
  id: serial("id").primaryKey(),
  sessionId: varchar("session_id", { length: 50 }).unique().notNull(),
  
  // Session Participants
  customerId: integer("customer_id").references(() => users.id),
  agentId: integer("agent_id").references(() => supportAgents.id),
  
  // Session Details
  status: varchar("status", { length: 20 }).default('waiting'), // waiting, active, closed, transferred
  channel: supportChannelEnum("channel").notNull(),
  supportTicketId: integer("support_ticket_id").references(() => supportTickets.id),
  
  // Performance Metrics
  waitTime: integer("wait_time").default(0), // seconds
  sessionDuration: integer("session_duration").default(0), // seconds
  messageCount: integer("message_count").default(0),
  
  // Customer Experience
  customerSatisfactionRating: satisfactionRatingEnum("customer_satisfaction_rating"),
  customerFeedback: text("customer_feedback"),
  
  // Session Management
  startedAt: timestamp("started_at").defaultNow(),
  endedAt: timestamp("ended_at"),
  transferredAt: timestamp("transferred_at"),
  transferredFromAgentId: integer("transferred_from_agent_id").references(() => supportAgents.id),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  chatSessionStatusIdx: index("support_chat_sessions_status_idx").on(table.status),
  chatSessionCustomerIdx: index("support_chat_sessions_customer_idx").on(table.customerId),
  chatSessionAgentIdx: index("support_chat_sessions_agent_idx").on(table.agentId),
  chatSessionChannelIdx: index("support_chat_sessions_channel_idx").on(table.channel),
}));

// ANALYTICS & PERFORMANCE MONITORING

// Support Analytics Events - Comprehensive tracking
export const supportAnalyticsEvents = pgTable("support_analytics_events", {
  id: serial("id").primaryKey(),
  
  // Event Identification
  eventType: varchar("event_type", { length: 50 }).notNull(), // ticket_created, ticket_resolved, etc.
  eventCategory: varchar("event_category", { length: 30 }).notNull(), // performance, quality, customer_experience
  
  // Event Context
  ticketId: integer("ticket_id").references(() => supportTickets.id),
  agentId: integer("agent_id").references(() => supportAgents.id),
  customerId: integer("customer_id").references(() => users.id),
  
  // Event Data
  eventData: jsonb("event_data").notNull(),
  duration: integer("duration"), // Event duration in seconds
  value: decimal("value", { precision: 12, scale: 2 }), // Monetary or score value
  
  // Performance Tracking
  responseTime: integer("response_time"), // milliseconds
  qualityScore: decimal("quality_score", { precision: 3, scale: 2 }),
  
  // Context & Metadata
  sessionId: varchar("session_id", { length: 50 }),
  channel: supportChannelEnum("channel"),
  
  occurredAt: timestamp("occurred_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  analyticsEventTypeIdx: index("support_analytics_events_type_idx").on(table.eventType),
  analyticsEventCategoryIdx: index("support_analytics_events_category_idx").on(table.eventCategory),
  analyticsEventAgentIdx: index("support_analytics_events_agent_idx").on(table.agentId),
  analyticsEventTicketIdx: index("support_analytics_events_ticket_idx").on(table.ticketId),
  analyticsEventDateIdx: index("support_analytics_events_date_idx").on(table.occurredAt),
}));

// ==================================================================================
// RECEIPT MANAGEMENT SYSTEM - English-only SMS Receipt Logging
// ==================================================================================

export const receiptStatusEnum = pgEnum('receipt_status', ['sent', 'failed']);
export const receiptViaEnum = pgEnum('receipt_via', ['auto', 'manual']);

// Receipt Logs Table - Track all SMS receipt sends (auto and manual)
export const receiptLogs = pgTable("receipt_logs", {
  id: serial("id").primaryKey(),
  
  // Receipt Identity
  saleId: varchar("sale_id", { length: 50 }).notNull(), // Links to transaction/sale ID
  phone: varchar("phone", { length: 20 }).notNull(), // Customer phone number
  sellerId: integer("seller_id").notNull().references(() => users.id), // Seller who owns the sale
  
  // Receipt Content
  messagePreview: varchar("message_preview", { length: 100 }).notNull(), // First part of receipt message
  status: receiptStatusEnum("status").notNull(),
  via: receiptViaEnum("via").notNull(), // How was this receipt sent
  
  // Tracking
  attempts: integer("attempts").default(1), // Number of send attempts
  messageId: varchar("message_id", { length: 100 }), // SMS provider message ID
  cost: decimal("cost", { precision: 6, scale: 4 }).default("0.0200"), // SMS cost in GHS
  
  // Offline sync support for Ghana's unreliable connectivity
  idempotencyKey: varchar("idempotency_key", { length: 100 }).unique(), // Prevents duplicate receipts
  clientId: varchar("client_id", { length: 50 }), // Which device created this receipt
  clientTimestamp: timestamp("client_timestamp"), // When receipt was created on device
  syncStatus: syncStatusEnum("sync_status").default('pending'), // pending → synced/failed
  
  // Timestamps
  sentAt: timestamp("sent_at").defaultNow(),
}, (table) => ({
  receiptLogsSaleIdx: index("receipt_logs_sale_idx").on(table.saleId),
  receiptLogsPhoneIdx: index("receipt_logs_phone_idx").on(table.phone),
  receiptLogsSellerIdx: index("receipt_logs_seller_idx").on(table.sellerId),
  receiptLogsSentAtIdx: index("receipt_logs_sent_at_idx").on(table.sentAt),
  // Offline sync performance indexes
  receiptLogsSyncStatusTimestampIdx: index("receipt_logs_sync_status_timestamp_idx").on(table.syncStatus, table.clientTimestamp),
  receiptLogsSyncStatusIdx: index("receipt_logs_sync_status_idx").on(table.syncStatus),
}));

// Offline Operations Queue - Critical for Ghana's unreliable connectivity
export const offlineOperations = pgTable("offline_operations", {
  id: serial("id").primaryKey(),
  
  // Operation identity
  idempotencyKey: varchar("idempotency_key", { length: 100 }).unique().notNull(), // Prevents duplicate processing
  operationType: offlineOperationTypeEnum("operation_type").notNull(), // sale, credit_ledger, receipt, momo_pending
  
  // Operation payload - stores the data to sync
  payload: jsonb("payload").notNull(), // The actual data (sale, credit entry, etc.)
  
  // Sync tracking
  attempts: integer("attempts").default(0), // Number of sync attempts
  maxAttempts: integer("max_attempts").default(5), // Max retries before giving up
  lastError: text("last_error"), // Last sync error message
  nextRetryAt: timestamp("next_retry_at"), // When to retry next (exponential backoff)
  
  // Metadata
  clientId: varchar("client_id", { length: 50 }).notNull(), // Which device created this
  userId: integer("user_id").references(() => users.id).notNull(), // Seller who created this
  priority: integer("priority").default(1), // Higher numbers = higher priority
  
  // Status tracking
  status: syncStatusEnum("status").default('pending'), // pending → synced/failed
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  syncedAt: timestamp("synced_at"), // When successfully synced
}, (table) => ({
  offlineOpsStatusIdx: index("offline_operations_status_idx").on(table.status),
  offlineOpsTypeIdx: index("offline_operations_type_idx").on(table.operationType),
  offlineOpsUserIdx: index("offline_operations_user_idx").on(table.userId),
  offlineOpsRetryIdx: index("offline_operations_retry_idx").on(table.nextRetryAt),
  offlineOpsCreatedIdx: index("offline_operations_created_idx").on(table.createdAt),
}));

export const insertReceiptLogSchema = createInsertSchema(receiptLogs).omit({ id: true });
export type InsertReceiptLog = z.infer<typeof insertReceiptLogSchema>;
export type ReceiptLog = typeof receiptLogs.$inferSelect;

// Offline Operations Types
export const insertOfflineOperationSchema = createInsertSchema(offlineOperations).omit({ id: true, createdAt: true, syncedAt: true });
export type InsertOfflineOperation = z.infer<typeof insertOfflineOperationSchema>;
export type OfflineOperation = typeof offlineOperations.$inferSelect;

// CREATE INSERT SCHEMAS FOR ALL SUPPORT MANAGEMENT TABLES

export const insertSupportTicketSchema = createInsertSchema(supportTickets).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSupportTicket = z.infer<typeof insertSupportTicketSchema>;
export type SupportTicket = typeof supportTickets.$inferSelect;

export const insertSupportTicketMessageSchema = createInsertSchema(supportTicketMessages).omit({ id: true, createdAt: true });
export type InsertSupportTicketMessage = z.infer<typeof insertSupportTicketMessageSchema>;
export type SupportTicketMessage = typeof supportTicketMessages.$inferSelect;

export const insertSupportDisputeSchema = createInsertSchema(supportDisputes).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSupportDispute = z.infer<typeof insertSupportDisputeSchema>;
export type SupportDispute = typeof supportDisputes.$inferSelect;

export const insertSupportAgentSchema = createInsertSchema(supportAgents).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSupportAgent = z.infer<typeof insertSupportAgentSchema>;
export type SupportAgent = typeof supportAgents.$inferSelect;

export const insertKnowledgeBaseArticleSchema = createInsertSchema(knowledgeBaseArticles).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertKnowledgeBaseArticle = z.infer<typeof insertKnowledgeBaseArticleSchema>;
export type KnowledgeBaseArticle = typeof knowledgeBaseArticles.$inferSelect;

export const insertSupportChatSessionSchema = createInsertSchema(supportChatSessions).omit({ id: true, createdAt: true });
export type InsertSupportChatSession = z.infer<typeof insertSupportChatSessionSchema>;
export type SupportChatSession = typeof supportChatSessions.$inferSelect;

export const insertSupportAnalyticsEventSchema = createInsertSchema(supportAnalyticsEvents).omit({ id: true, createdAt: true });
export type InsertSupportAnalyticsEvent = z.infer<typeof insertSupportAnalyticsEventSchema>;
export type SupportAnalyticsEvent = typeof supportAnalyticsEvents.$inferSelect;

// ==================================================================================
// SUBSCRIPTION SYSTEM INSERT SCHEMAS & TYPES
// ==================================================================================

// User Subscriptions
export const insertUserSubscriptionSchema = createInsertSchema(userSubscriptions).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUserSubscription = z.infer<typeof insertUserSubscriptionSchema>;
export type UserSubscription = typeof userSubscriptions.$inferSelect;

// Feature Entitlements  
export const insertFeatureEntitlementSchema = createInsertSchema(featureEntitlements).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertFeatureEntitlement = z.infer<typeof insertFeatureEntitlementSchema>;
export type FeatureEntitlement = typeof featureEntitlements.$inferSelect;

// Subscription Payments
export const insertSubscriptionPaymentSchema = createInsertSchema(subscriptionPayments).omit({ id: true, createdAt: true });
export type InsertSubscriptionPayment = z.infer<typeof insertSubscriptionPaymentSchema>;
export type SubscriptionPayment = typeof subscriptionPayments.$inferSelect;

// ==================================================================================
// PHASE 1: ORGANIZATION MANAGEMENT INSERT SCHEMAS & TYPES
// ==================================================================================

// Seller Organizations
export const insertSellerOrganizationSchema = createInsertSchema(sellerOrganizations).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSellerOrganization = z.infer<typeof insertSellerOrganizationSchema>;
export type SellerOrganization = typeof sellerOrganizations.$inferSelect;

// Organization Memberships
export const insertSellerOrgMembershipSchema = createInsertSchema(sellerOrgMemberships).omit({ id: true, createdAt: true });
export type InsertSellerOrgMembership = z.infer<typeof insertSellerOrgMembershipSchema>;
export type SellerOrgMembership = typeof sellerOrgMemberships.$inferSelect;

// Device Sessions
export const insertDeviceSessionSchema = createInsertSchema(deviceSessions).omit({ id: true, createdAt: true });
export type InsertDeviceSession = z.infer<typeof insertDeviceSessionSchema>;
export type DeviceSession = typeof deviceSessions.$inferSelect;

// ==================================================================================
// AMBASSADOR RECRUITMENT SYSTEM INSERT SCHEMAS & TYPES
// ==================================================================================

// Ambassador Leads
export const insertAmbassadorLeadSchema = createInsertSchema(ambassadorLeads).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAmbassadorLead = z.infer<typeof insertAmbassadorLeadSchema>;
export type AmbassadorLead = typeof ambassadorLeads.$inferSelect;

// Ambassador Assistance Actions
export const insertAmbassadorAssistanceActionSchema = createInsertSchema(ambassadorAssistanceActions).omit({ id: true, createdAt: true });
export type InsertAmbassadorAssistanceAction = z.infer<typeof insertAmbassadorAssistanceActionSchema>;
export type AmbassadorAssistanceAction = typeof ambassadorAssistanceActions.$inferSelect;

// Ambassador Commissions
export const insertAmbassadorCommissionSchema = createInsertSchema(ambassadorCommissions).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAmbassadorCommission = z.infer<typeof insertAmbassadorCommissionSchema>;
export type AmbassadorCommission = typeof ambassadorCommissions.$inferSelect;

// Ambassador Payout Requests
export const insertAmbassadorPayoutRequestSchema = createInsertSchema(ambassadorPayoutRequests).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAmbassadorPayoutRequest = z.infer<typeof insertAmbassadorPayoutRequestSchema>;
export type AmbassadorPayoutRequest = typeof ambassadorPayoutRequests.$inferSelect;

// ========== PREMIUM AMBASSADOR SYSTEM INSERT SCHEMAS ==========

// Ambassador Tasks
export const insertAmbassadorTaskSchema = createInsertSchema(ambassadorTasks).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAmbassadorTask = z.infer<typeof insertAmbassadorTaskSchema>;

// Seller Health Metrics
export const insertSellerHealthMetricSchema = createInsertSchema(sellerHealthMetrics).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSellerHealthMetric = z.infer<typeof insertSellerHealthMetricSchema>;

// Ambassador Lead Funnel
export const insertAmbassadorLeadFunnelSchema = createInsertSchema(ambassadorLeadFunnel).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAmbassadorLeadFunnel = z.infer<typeof insertAmbassadorLeadFunnelSchema>;

// Ambassador Commission Ledger
export const insertAmbassadorCommissionLedgerSchema = createInsertSchema(ambassadorCommissionLedger).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAmbassadorCommissionLedger = z.infer<typeof insertAmbassadorCommissionLedgerSchema>;

// Ambassador Territories
export const insertAmbassadorTerritorySchema = createInsertSchema(ambassadorTerritories).omit({ id: true, assignedAt: true, createdAt: true, updatedAt: true });
export type InsertAmbassadorTerritory = z.infer<typeof insertAmbassadorTerritorySchema>;

// Ambassador Interventions
export const insertAmbassadorInterventionSchema = createInsertSchema(ambassadorInterventions).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAmbassadorIntervention = z.infer<typeof insertAmbassadorInterventionSchema>;

// Ambassador Daily Summary
export const insertAmbassadorDailySummarySchema = createInsertSchema(ambassadorDailySummary).omit({ id: true, createdAt: true });
export type InsertAmbassadorDailySummary = z.infer<typeof insertAmbassadorDailySummarySchema>;

// Ambassador Contact Seller Schema
export const ambassadorContactSellerSchema = z.object({
  sellerId: z.string().transform(val => parseInt(val, 10)).pipe(z.number().int().positive()),
  method: z.enum(['sms', 'whatsapp', 'call']),
  message: z.string().max(500).optional()
});
export type AmbassadorContactSeller = z.infer<typeof ambassadorContactSellerSchema>;

// Ambassador Provide Assistance Schema - Using proper enum
export const ambassadorProvideAssistanceSchema = z.object({
  sellerId: z.string().transform(val => parseInt(val, 10)).pipe(z.number().int().positive()),
  action: z.enum(['phone_call', 'whatsapp_message', 'sms', 'in_person_visit', 'technical_support']), // Uses assistanceTypeEnum values
  notes: z.string().max(1000).optional()
});
export type AmbassadorProvideAssistance = z.infer<typeof ambassadorProvideAssistanceSchema>;

// Ambassador Alert Update Schema - Using proper status values
export const ambassadorAlertUpdateSchema = z.object({
  status: z.enum(['pending', 'in_progress', 'resolved', 'dismissed']), // Logical alert states
  notes: z.string().max(1000).optional()
});
export type AmbassadorAlertUpdate = z.infer<typeof ambassadorAlertUpdateSchema>;

// ==================================================================================
// DATABASE INDEXES - PERFORMANCE OPTIMIZATION
// ==================================================================================

// Performance optimization indexes for Fatima AI system - TEMPORARILY DISABLED
// export const fatimaDatasetStatusIndex = index('fatima_datasets_status_idx').on(fatimaDatasets.status);
// export const fatimaDatasetTypeIndex = index('fatima_datasets_type_idx').on(fatimaDatasets.datasetType);
// export const fatimaPublicationStatusIndex = index('fatima_publications_status_idx').on(fatimaPublications.status);
// export const fatimaPublicationAccessIndex = index('fatima_publications_access_idx').on(fatimaPublications.accessLevel);
// export const fatimaApiEndpointPathIndex = uniqueIndex('fatima_api_endpoints_path_idx').on(fatimaApiEndpoints.path);
// export const fatimaQualityMetricsTypeIndex = index('fatima_quality_metrics_type_idx').on(fatimaQualityMetrics.metricType);
// export const fatimaContentSettingsFeatureIndex = uniqueIndex('fatima_content_settings_feature_idx').on(fatimaContentSettings.featureName);

// ==================================================================================
// A2 SETUP ASSISTANCE API VALIDATION SCHEMAS - Production-Ready Request/Response Validation
// ==================================================================================

// Onboarding Checklist API Validation Schemas
export const createOnboardingChecklistRequestSchema = z.object({
  sellerId: z.coerce.number().int().positive(),
  expectedCompletionDate: z.coerce.date().optional(),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  customNotes: z.string().max(500).optional(),
});

export const updateOnboardingChecklistRequestSchema = z.object({
  currentStep: z.enum(['phone_verification', 'ghana_card_upload', 'shop_photo', 'product_listing', 'payment_setup', 'first_sale']).optional(),
  phoneVerificationCompleted: z.boolean().optional(),
  ghanaCardUploaded: z.boolean().optional(),
  shopPhotoUploaded: z.boolean().optional(),
  firstProductListed: z.boolean().optional(),
  paymentMethodSetup: z.boolean().optional(),
  firstSaleCompleted: z.boolean().optional(),
  needsAssistance: z.boolean().optional(),
  assistanceNotes: z.string().max(500).optional(),
  urgencyLevel: z.enum(['normal', 'high', 'critical']).optional(),
  expectedCompletionDate: z.coerce.date().optional(),
});

export const onboardingStatusQuerySchema = z.object({
  isCompleted: z.enum(['true', 'false']).optional().transform(val => val === 'true' ? true : val === 'false' ? false : undefined),
  needsAssistance: z.enum(['true', 'false']).optional().transform(val => val === 'true'),
  urgencyLevel: z.enum(['normal', 'high', 'critical']).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

// Assistance Messaging API Validation Schemas
export const sendAssistanceMessageRequestSchema = z.object({
  sellerId: z.coerce.number().int().positive(),
  templateId: z.coerce.number().int().positive().optional(),
  messageType: z.enum(['whatsapp', 'sms']),
  customMessage: z.string().min(1).max(1000).optional(),
  currentStep: z.string().max(100).optional(),
}).refine(data => data.templateId || data.customMessage, {
  message: "Either templateId or customMessage must be provided"
});

export const createAssistanceWithSLARequestSchema = z.object({
  sellerId: z.coerce.number().int().positive(),
  assistanceType: z.enum(['setup_assistance', 'technical_support', 'account_issues', 'payment_help']),
  description: z.string().min(1).max(500),
  urgencyLevel: z.enum(['normal', 'high', 'critical']).default('normal'),
  templateId: z.coerce.number().int().positive().optional(),
  messageType: z.enum(['whatsapp', 'sms']).optional(),
  customMessage: z.string().min(1).max(1000).optional(),
});

// SLA Tracking API Validation Schemas
export const updateSLARequestSchema = z.object({
  firstResponseAt: z.coerce.date().optional(),
  resolutionCompletedAt: z.coerce.date().optional(),
  notes: z.string().max(500).optional(),
  escalationReason: z.string().max(300).optional(),
});

// Path Parameter Validation Schemas
export const sellerIdParamSchema = z.object({
  sellerId: z.coerce.number().int().positive(),
});

export const checklistIdParamSchema = z.object({
  checklistId: z.coerce.number().int().positive(),
});

export const slaIdParamSchema = z.object({
  slaId: z.coerce.number().int().positive(),
});

// Contact Template Query Schema
export const contactTemplateQuerySchema = z.object({
  templateType: z.enum(['whatsapp', 'sms', 'all']).default('all'),
  targetStep: z.string().max(100).optional(),
});

// Type exports for A2 API validation
export type CreateOnboardingChecklistRequest = z.infer<typeof createOnboardingChecklistRequestSchema>;
export type UpdateOnboardingChecklistRequest = z.infer<typeof updateOnboardingChecklistRequestSchema>;
export type OnboardingStatusQuery = z.infer<typeof onboardingStatusQuerySchema>;
export type SendAssistanceMessageRequest = z.infer<typeof sendAssistanceMessageRequestSchema>;
export type CreateAssistanceWithSLARequest = z.infer<typeof createAssistanceWithSLARequestSchema>;
export type UpdateSLARequest = z.infer<typeof updateSLARequestSchema>;
export type SellerIdParam = z.infer<typeof sellerIdParamSchema>;
export type ChecklistIdParam = z.infer<typeof checklistIdParamSchema>;
export type SLAIdParam = z.infer<typeof slaIdParamSchema>;
export type ContactTemplateQuery = z.infer<typeof contactTemplateQuerySchema>;

// ===========================================
// AMBASSADOR CHAT SCHEMAS & TYPES
// ===========================================

// Ambassador Chat Schemas
export const insertAmbassadorChatMessageSchema = createInsertSchema(ambassadorChatMessages).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deliveredAt: true,
  readAt: true
});

export const insertAmbassadorChatConversationSchema = createInsertSchema(ambassadorChatConversations).omit({
  createdAt: true,
  updatedAt: true,
  lastMessageAt: true
});

// Ambassador Chat Types
export type InsertAmbassadorChatMessage = z.infer<typeof insertAmbassadorChatMessageSchema>;
export type SelectAmbassadorChatMessage = typeof ambassadorChatMessages.$inferSelect;
export type InsertAmbassadorChatConversation = z.infer<typeof insertAmbassadorChatConversationSchema>;
export type SelectAmbassadorChatConversation = typeof ambassadorChatConversations.$inferSelect;

// ============================================================================
// V2 UNIFIED PROGRESS TRACKING SYSTEM
// ============================================================================

// Progress Stage enum for unified business setup tracking
export const progressStageEnum = pgEnum('progress_stage', ['setup', 'settings', 'organization', 'advanced']);
export const progressStatusEnum = pgEnum('progress_status', ['not_started', 'in_progress', 'completed', 'skipped']);
export const contextualPromotionTypeEnum = pgEnum('contextual_promotion_type', ['next_step', 'cross_sell', 'upsell', 'milestone_reward']);
export const promotionTriggerEnum = pgEnum('promotion_trigger', ['stage_completion', 'time_based', 'action_based', 'manual']);

// Business Progress Tracking - Core data for unified progress system
export const businessProgress = pgTable("business_progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  
  // Core business identity
  businessName: varchar("business_name", { length: 255 }),
  businessType: businessTypeEnum("business_type"), 
  description: text("description"),
  location: varchar("location", { length: 500 }),
  
  // Verification & compliance status
  phoneVerified: boolean("phone_verified").default(false),
  ghanaCardVerified: boolean("ghana_card_verified").default(false),
  registryStatus: varchar("registry_status", { length: 50 }).default('unregistered'),
  
  // Business operations metrics
  hasPayments: boolean("has_payments").default(false),
  catalogItemCount: integer("catalog_item_count").default(0),
  hasOrganization: boolean("has_organization").default(false),
  staffCount: integer("staff_count").default(0),
  
  // Advanced features adoption
  hasAnalytics: boolean("has_analytics").default(false),
  hasPromotions: boolean("has_promotions").default(false),
  hasIntegrations: boolean("has_integrations").default(false),
  
  // Progress metadata
  currentStage: progressStageEnum("current_stage").default('setup'),
  overallProgress: integer("overall_progress").default(0), // 0-100%
  lastActivityAt: timestamp("last_activity_at").defaultNow(),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  completedAt: timestamp("completed_at"), // When all stages are completed
});

// Stage Progress - Detailed tracking for each business setup stage
export const stageProgress = pgTable("stage_progress", {
  id: serial("id").primaryKey(),
  businessProgressId: integer("business_progress_id").notNull().references(() => businessProgress.id, { onDelete: 'cascade' }),
  
  stage: progressStageEnum("stage").notNull(),
  status: progressStatusEnum("status").default('not_started'),
  progress: integer("progress").default(0), // 0-100%
  
  // Stage-specific data (flexible JSON for different stage requirements)
  stageData: jsonb("stage_data"), // Store stage-specific progress data
  
  // Milestone tracking
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  lastUpdatedAt: timestamp("last_updated_at").defaultNow(),
  
  // Estimated completion
  estimatedCompletionAt: timestamp("estimated_completion_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Progress Milestones - Key achievements and rewards
export const progressMilestones = pgTable("progress_milestones", {
  id: serial("id").primaryKey(),
  businessProgressId: integer("business_progress_id").notNull().references(() => businessProgress.id, { onDelete: 'cascade' }),
  
  // Milestone definition
  milestoneKey: varchar("milestone_key", { length: 100 }).notNull(), // e.g., 'phone_verified', 'first_product', 'team_setup'
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  
  // Achievement data
  achieved: boolean("achieved").default(false),
  achievedAt: timestamp("achieved_at"),
  progress: integer("progress").default(0), // 0-100% towards milestone
  
  // Reward information
  rewardType: varchar("reward_type", { length: 50 }), // e.g., 'badge', 'discount', 'feature_unlock'
  rewardData: jsonb("reward_data"), // Flexible reward metadata
  rewardClaimed: boolean("reward_claimed").default(false),
  rewardClaimedAt: timestamp("reward_claimed_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Contextual Promotions - Cross-selling and next-step recommendations
export const contextualPromotions = pgTable("contextual_promotions", {
  id: serial("id").primaryKey(),
  
  // Promotion metadata
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  promotionType: contextualPromotionTypeEnum("contextual_promotion_type").notNull(),
  
  // Targeting
  targetStage: progressStageEnum("target_stage"), // Which stage this promotion targets
  targetProgress: integer("target_progress"), // Minimum progress % to show promotion
  
  // Trigger conditions
  triggerType: promotionTriggerEnum("trigger_type").notNull(),
  triggerData: jsonb("trigger_data"), // Flexible trigger conditions
  
  // Promotion content
  actionText: varchar("action_text", { length: 100 }).notNull(), // CTA button text
  actionRoute: varchar("action_route", { length: 255 }), // Where to redirect
  iconName: varchar("icon_name", { length: 50 }), // Lucide icon name
  iconColor: varchar("icon_color", { length: 20 }).default('blue'), // Color variant
  
  // Display settings
  priority: integer("priority").default(50), // 0-100, higher = more important
  maxDisplays: integer("max_displays").default(5), // Max times to show
  
  // Lifecycle
  active: boolean("active").default(true),
  validFrom: timestamp("valid_from").defaultNow(),
  validUntil: timestamp("valid_until"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Promotion Interactions - Track user engagement with promotions
export const promotionInteractions = pgTable("promotion_interactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  promotionId: integer("promotion_id").notNull().references(() => contextualPromotions.id, { onDelete: 'cascade' }),
  
  // Interaction data
  action: varchar("action", { length: 50 }).notNull(), // 'viewed', 'clicked', 'dismissed'
  sessionId: varchar("session_id", { length: 100 }), // For session tracking
  
  // Context
  currentStage: progressStageEnum("current_stage"),
  currentProgress: integer("current_progress"),
  route: varchar("route", { length: 255 }), // Where promotion was shown
  
  // Metadata
  metadata: jsonb("metadata"), // Additional tracking data
  
  createdAt: timestamp("created_at").defaultNow(),
});


// ============================================================================
// V2 UNIFIED PROGRESS TRACKING - DRIZZLE-ZOD SCHEMAS
// ============================================================================

// Business Progress Schemas
export const insertBusinessProgressSchema = createInsertSchema(businessProgress).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  lastActivityAt: true
});
export type InsertBusinessProgress = z.infer<typeof insertBusinessProgressSchema>;
export type SelectBusinessProgress = typeof businessProgress.$inferSelect;

// Stage Progress Schemas
export const insertStageProgressSchema = createInsertSchema(stageProgress).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  lastUpdatedAt: true
});
export type InsertStageProgress = z.infer<typeof insertStageProgressSchema>;
export type SelectStageProgress = typeof stageProgress.$inferSelect;

// Progress Milestones Schemas  
export const insertProgressMilestoneSchema = createInsertSchema(progressMilestones).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  achievedAt: true,
  rewardClaimedAt: true
});
export type InsertProgressMilestone = z.infer<typeof insertProgressMilestoneSchema>;
export type SelectProgressMilestone = typeof progressMilestones.$inferSelect;

// Contextual Promotions Schemas
export const insertContextualPromotionSchema = createInsertSchema(contextualPromotions).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true
});
export type InsertContextualPromotion = z.infer<typeof insertContextualPromotionSchema>;
export type SelectContextualPromotion = typeof contextualPromotions.$inferSelect;

// Promotion Interactions Schemas
export const insertPromotionInteractionSchema = createInsertSchema(promotionInteractions).omit({ 
  id: true, 
  createdAt: true
});
export type InsertPromotionInteraction = z.infer<typeof insertPromotionInteractionSchema>;
export type SelectPromotionInteraction = typeof promotionInteractions.$inferSelect;

// ============================================================================
// V2 UNIFIED PROGRESS API VALIDATION SCHEMAS
// ============================================================================

// Business Progress Update Schema
export const updateBusinessProgressSchema = z.object({
  businessName: z.string().max(255).optional(),
  businessType: z.enum(['retail', 'restaurant', 'wholesale', 'mini_supermarket', 'general_store']).optional(),
  description: z.string().max(1000).optional(),
  location: z.string().max(500).optional(),
  phoneVerified: z.boolean().optional(),
  ghanaCardVerified: z.boolean().optional(),
  registryStatus: z.string().max(50).optional(),
  hasPayments: z.boolean().optional(),
  catalogItemCount: z.number().int().min(0).optional(),
  hasOrganization: z.boolean().optional(),
  staffCount: z.number().int().min(0).optional(),
  hasAnalytics: z.boolean().optional(),
  hasPromotions: z.boolean().optional(),
  hasIntegrations: z.boolean().optional(),
});
export type UpdateBusinessProgress = z.infer<typeof updateBusinessProgressSchema>;

// Stage Completion Schema
export const completeStageSchema = z.object({
  stage: z.enum(['setup', 'settings', 'organization', 'advanced']),
  stageData: z.any().optional(), // Flexible stage-specific data
});
export type CompleteStage = z.infer<typeof completeStageSchema>;

// Promotion Interaction Schema
export const promotionInteractionSchema = z.object({
  promotionId: z.number().int().positive(),
  action: z.enum(['viewed', 'clicked', 'dismissed']),
  route: z.string().max(255).optional(),
  metadata: z.any().optional(),
});
export type PromotionInteraction = z.infer<typeof promotionInteractionSchema>;
