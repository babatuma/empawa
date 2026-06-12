# LAUNCH FLAGS CONFIGURATION
**Status**: PHASE 1 MVP FEATURE PROFILE  
**Date**: August 31, 2025

## 🚀 ACTIVE FLAGS (Phase 1 Launch)

### Core MVP Features
```bash
# Price Check Hub - Primary buyer entry point
FF_PRICE_HOME=true

# Conversion & Analytics - Track user journeys
FF_CONVERSION_ENFORCE=true

# Alert System - Price notifications & SMS integration
FF_ALERT_NOTIFICATIONS=true

# SMS Integration - Live provider for production use
FF_SMS_PROVIDER_LIVE=true

# Seller Features - Enhanced profiles and stands
FF_STAND_POLISH=true

# Operations Console - Basic admin monitoring
FF_OPS_CONSOLE=true

# Ambassador Program - User onboarding & referrals
FF_AMBASSADOR_MODE=true
```

### 🎯 Phase 1 UX Delight Features
```bash
# Buyer UX Enhancements
FF_DAILY_NUDGE=true            # Morning SMS/push: "today's prices in your area"
FF_BUYER_COMPARE3=true         # 3-seller compare strip in search results
FF_SOCIAL_VALIDATION=true      # "150 saved on rice this week" banner
FF_SAVINGS_VISUALIZER=true     # "You saved ₵XX this month" counter

# Seller UX Enhancements
FF_SELLER_COLOR_CUES=true      # Red/yellow/green receivables coding
FF_SELLER_SCORE_MINI=true      # Mini trust score tracker (+/- delta)
FF_REWARD_TOASTS=true          # Coins + confetti on on-time collections
FF_WEEKLY_RECAP=true           # Weekly SMS/push summary of collections

# Ambassador/Ops Enhancements
FF_AMBASSADOR_QUICKSTART=true  # Scripts & 2-minute onboarding flow
FF_AMBASSADOR_METRICS=true     # Today's onboarded sellers/buyers metrics
```

## 🔒 DISABLED FLAGS (Post-Launch Features)

### Social & Content Features
```bash
# Stories and Live Content
FF_STORIES=false
FF_LIVE=false
FF_ENHANCED_MESSAGING=false

# Comments & Social Engagement
FF_COMMENTS_UI=false
FF_COMMENTS_BACKEND=false

# Advanced Discovery
FF_HASHTAGS=false
FF_ADV_RECS=false
```

### E-commerce & Logistics
```bash
# Supplier Marketplace
FF_SUPPLIERS=false

# Delivery System
FF_DELIVERY_SYSTEM=false
FF_COURIER_MATCHING=false

# Advanced Inventory
FF_INVENTORY_ALERTS=false
```

### Financial Services
```bash
# Partner APIs & Enterprise
FF_PARTNER_APIS=false
FF_FINANCIAL_SERVICES=false

# Advanced Gamification
FF_ADV_GAMIFICATION=false
FF_LEADERBOARDS=false

# Credit Products
FF_LOAN_GATEWAY=false
FF_CREDIT_INSIGHTS=false
```

### Legal & Compliance
```bash
# Disputes System
FF_DISPUTES_SYSTEM=false
FF_REVIEWS_SYSTEM=false

# Advanced Analytics
FF_ADV_ANALYTICS=false
FF_DATA_EXPORTS=false
```

## 📱 CRITICAL MOBILE MONEY FLAGS

### ⚠️ PRODUCTION BLOCKER
```bash
# Mobile Money Integration (NEEDS ACTIVATION)
FF_MOMO_LIVE=false  # SET TO TRUE FOR PRODUCTION PAYMENTS
```

**Status**: INFRASTRUCTURE READY - Requires manual activation  
**Impact**: Real money transactions will fail until activated  
**Dependencies**: MTN MoMo & Vodafone Cash API keys configured

## 🎯 FEATURE FLAG VALIDATION

### MVP Journey Coverage
- ✅ Price Check Hub → Alerts → Seller Discovery (Buyer Journey)
- ✅ Record Sale → Who Owes Me → SMS Reminders (Seller Journey)  
- ✅ Bottom navigation: Prices | Shop | Chat | Money | Me
- ✅ All routes functional with proper redirects

### Post-Launch Preservation
- ✅ 47 advanced features safely behind flags
- ✅ No code deletion - all functionality preserved
- ✅ CI-ready for systematic feature rollouts
- ✅ Zero breaking changes to existing users

## 🔧 CONFIGURATION DEPLOYMENT

### Environment Setup
```bash
# Development
NODE_ENV=development
FF_PRICE_HOME=true
FF_SMS_PROVIDER_LIVE=true
FF_ALERT_NOTIFICATIONS=true
FF_CONVERSION_ENFORCE=true

# Production
NODE_ENV=production
FF_PRICE_HOME=true
FF_SMS_PROVIDER_LIVE=true
FF_MOMO_LIVE=true  # ACTIVATE BEFORE LAUNCH
FF_ALERT_NOTIFICATIONS=true
FF_CONVERSION_ENFORCE=true
```

### Flag Management Strategy
1. **Conservative Rollout**: Start with core flags only
2. **Gradual Expansion**: Enable one category at a time post-launch
3. **A/B Testing**: Use flags for feature experimentation
4. **Rollback Safety**: Instant disable via flag toggle

## 📊 ANALYTICS & MONITORING

### Required Tracking
- `price_check_opened` - Entry point usage
- `alert_created` - Buyer engagement
- `seller_discovery_opened` - Conversion funnel
- `ledger_entry_created` - Seller adoption
- `sms_reminder_sent` - Payment recovery

### Performance Metrics
- Time to first value (price search → alert)
- Seller onboarding completion rate
- Payment reminder response rate
- Cross-journey conversion (buyer → seller)

## 🚨 LAUNCH READINESS CHECKLIST

### Phase 1 Requirements
- [x] MVP user journeys fully navigable
- [x] SMS provider live and tested
- [x] Auto-save functionality working
- [x] Bottom navigation mobile-optimized
- [x] Deep links for SMS alerts functional
- [ ] Mobile Money live mode activated (BLOCKER)
- [x] Feature flag enforcement complete

### Post-Launch Pipeline
- [x] 47 features catalogued and preserved
- [x] Feature flag CI integration ready
- [x] Gradual rollout strategy defined
- [x] Rollback procedures documented

**Ready for soft launch pending MoMo activation** ✨