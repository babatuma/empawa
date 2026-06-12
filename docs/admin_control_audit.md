# 🔍 Admin Command Center - Forensic Control Audit

**Generated:** 2025-09-14  
**System:** Empawa Admin Command Center  
**Scope:** All admin controls and their downstream effects  

## 🎯 EXECUTIVE SUMMARY

| **Category** | **Total Controls** | **Working** | **Broken** | **Status** |
|--------------|-------------------|-------------|------------|------------|
| User Management | 8 | ⏳ TBD | ⏳ TBD | 🔍 AUDITING |
| Feature Flags | 79+ | ⏳ TBD | ⏳ TBD | 🔍 AUDITING |
| Seller Controls | 12 | ⏳ TBD | ⏳ TBD | 🔍 AUDITING |
| Financial Controls | 6 | ⏳ TBD | ⏳ TBD | 🔍 AUDITING |
| System Controls | 15 | ⏳ TBD | ⏳ TBD | 🔍 AUDITING |

---

## 🏛️ ADMIN CONTROL MAPPING

### 1. **TENANT & USER MANAGEMENT**

| **Admin Control** | **API Endpoint** | **Frontend Screens Affected** | **Feature Flags** | **Status** |
|-------------------|------------------|--------------------------------|-------------------|------------|
| **Suspend Tenant** | `POST /api/admin/tenants/{id}/suspend` | All user screens → Access denied | N/A | 🔍 TESTING |
| **Reactivate Tenant** | `POST /api/admin/tenants/{id}/reactivate` | All user screens → Restored access | N/A | 🔍 TESTING |
| **Change Subscription Plan** | `PUT /api/admin/tenants/{id}/subscription` | Feature access changes by tier | Multiple tier flags | 🔍 TESTING |
| **Create New Tenant** | `POST /api/admin/tenants` | New organization access | N/A | 🔍 TESTING |

### 2. **SELLER REGISTRY & KYC CONTROLS**

| **Admin Control** | **API Endpoint** | **Frontend Screens Affected** | **Feature Flags** | **Status** |
|-------------------|------------------|--------------------------------|-------------------|------------|
| **Approve KYC** | `PATCH /api/admin/seller-registry/kyc-reviews/{id}` | Seller discovery, verified badge | N/A | 🔍 TESTING |
| **Reject KYC** | `PATCH /api/admin/seller-registry/kyc-reviews/{id}` | KYC required screens | N/A | 🔍 TESTING |
| **Upgrade Seller Tier** | `PATCH /api/admin/seller-registry/upgrade-reviews/{id}` | Premium features unlock | Multiple POS flags | 🔍 TESTING |
| **Suspend Seller** | `POST /api/sellers/{id}/suspend` | Hidden from discovery, orders blocked | N/A | 🔍 TESTING |

### 3. **FEATURE FLAG SYSTEM (79+ FLAGS)**

#### **🎛️ Core Platform Flags**

| **Feature Flag** | **Admin Control** | **Frontend Screens Affected** | **API Endpoint** | **Status** |
|------------------|-------------------|--------------------------------|------------------|------------|
| `FF_POS_INTERFACE` | Mobile App Release Console | POS screens show/hide | `/api/feature-flags` | 🔍 TESTING |
| `ENABLE_POS_INTERFACE` | **Master Override** | All POS features disabled instantly | `/api/feature-flags` | 🔍 TESTING |
| `FF_SIMPLIFIED_SELLER_UI` | Mobile App Release Console | Seller navigation (5 vs 8+ tabs) | `/api/feature-flags` | ✅ ENABLED |
| `FF_MOMO_LIVE` | Mobile App Release Console | Mobile Money options in payments | `/api/feature-flags` | ❌ DISABLED |
| `FF_SMS_PROVIDER_LIVE` | Mobile App Release Console | Live SMS vs sandbox mode | `/api/feature-flags` | ✅ ENABLED |

#### **🍽️ POS System Flags**

| **Feature Flag** | **Admin Control** | **Frontend Screens Affected** | **Status** |
|------------------|-------------------|--------------------------------|------------|
| `FF_FOOD_SERVICE_POS` | Feature Flag Toggle | Food menu builder, ordering | ✅ ENABLED |
| `FF_MENU_BUILDER` | Feature Flag Toggle | Menu creation screens | ✅ ENABLED |
| `FF_PRODUCT_CATALOG` | Feature Flag Toggle | Product management screens | ✅ ENABLED |
| `FF_RETAIL_POS` | Feature Flag Toggle | Retail inventory management | ✅ ENABLED |
| `FF_PRODUCT_VARIANTS` | Feature Flag Toggle | Size/color variant options | ✅ ENABLED |

#### **📱 UI & Experience Flags**

| **Feature Flag** | **Admin Control** | **Frontend Screens Affected** | **Status** |
|------------------|-------------------|--------------------------------|------------|
| `FF_PRICE_HOME` | Feature Flag Toggle | Home screen = price check vs dashboard | ✅ ENABLED |
| `FF_ALERT_NOTIFICATIONS` | Feature Flag Toggle | Price alert creation/management | ✅ ENABLED |
| `FF_NOTIF_CENTER` | Feature Flag Toggle | Notification center icon/screen | ✅ ENABLED |
| `FF_QUICK_SALE_MODE` | Feature Flag Toggle | Quick sale vs detailed sale interface | ✅ ENABLED |

### 4. **MESSAGING & COMMUNICATION CONTROLS**

| **Admin Control** | **API Endpoint** | **Frontend Screens Affected** | **Feature Flags** | **Status** |
|-------------------|------------------|--------------------------------|-------------------|------------|
| **SMS Template Changes** | `PUT /api/admin/messaging/templates` | Next SMS alerts use new template | `FF_SMS_PROVIDER_LIVE` | 🔍 TESTING |
| **WhatsApp Template Updates** | `PUT /api/admin/messaging/whatsapp` | WhatsApp confirmations | N/A | 🔍 TESTING |
| **DND List Management** | `POST /api/admin/messaging/dnd` | Users removed from messaging | N/A | 🔍 TESTING |

### 5. **FINANCIAL & PAYMENT CONTROLS**

| **Admin Control** | **API Endpoint** | **Frontend Screens Affected** | **Feature Flags** | **Status** |
|-------------------|------------------|--------------------------------|-------------------|------------|
| **Enable Mobile Money** | Feature Flag Toggle | Payment options in checkout | `FF_MOMO_LIVE` | ❌ DISABLED |
| **Suspend Payment Method** | `POST /api/admin/financial/suspend` | Payment method hidden | N/A | 🔍 TESTING |
| **Risk Flag User** | `POST /api/admin/financial/risk-flag` | Enhanced verification required | N/A | 🔍 TESTING |

### 6. **AMBASSADOR & ACCESS CONTROLS**

| **Admin Control** | **API Endpoint** | **Frontend Screens Affected** | **Feature Flags** | **Status** |
|-------------------|------------------|--------------------------------|-------------------|------------|
| **Suspend Ambassador** | `POST /api/admin/ambassadors/{id}/suspend` | Ambassador console access blocked | `FF_AMBASSADOR_MODE` | 🔍 TESTING |
| **Revoke Access** | `POST /api/admin/access/revoke` | User session terminated | N/A | 🔍 TESTING |

---

## 🚨 CRITICAL TEST SCENARIOS

### **Scenario 1: Buyer Disable**
- **Expected**: Price check works, but alerts/follows/messages hidden
- **Test Path**: Admin Dashboard → Suspend user → Check buyer screens
- **Status**: 🔍 TO TEST

### **Scenario 2: Seller Suspend** 
- **Expected**: Hidden from discovery + can't receive new orders
- **Test Path**: Seller Registry → Suspend seller → Check discovery/ordering
- **Status**: 🔍 TO TEST

### **Scenario 3: KYC Approve**
- **Expected**: Verified badge shows in discovery within 1 refresh
- **Test Path**: KYC Console → Approve review → Check seller profile
- **Status**: 🔍 TO TEST

### **Scenario 4: Feature Flag Toggle**
- **Expected**: UI shows/hides instantly (alerts, MoMo, POS)
- **Test Path**: Feature Flag Console → Toggle flag → Check UI
- **Status**: 🔍 TO TEST

### **Scenario 5: POS Enable/Disable**
- **Expected**: POS entry shows only when enabled per seller
- **Test Path**: Feature Flags → Toggle POS → Check seller interface
- **Status**: 🔍 TO TEST

### **Scenario 6: SMS Template Update**
- **Expected**: Next alert/reminder uses new template
- **Test Path**: Messaging Console → Update template → Trigger alert
- **Status**: 🔍 TO TEST

### **Scenario 7: Ambassador Suspend**
- **Expected**: Console access blocked immediately
- **Test Path**: Admin → Suspend ambassador → Check ambassador login
- **Status**: 🔍 TO TEST

---

## 🔧 IDENTIFIED ISSUES (PRELIMINARY)

### **🔴 Confirmed Broken Routes**
- TBD (Testing in progress)

### **🟡 Dead Buttons/Toggles** 
- TBD (Testing in progress)

### **🟠 Missing API Endpoints**
- TBD (Testing in progress)

---

## 📋 NEXT STEPS

1. ✅ **Complete Control Mapping** (In Progress)
2. 🔍 **Execute Test Scenarios** (Next)
3. 📝 **Document Broken Wiring** (Pending)
4. 🔧 **Fix Critical Issues** (Pending)
5. ✅ **End-to-End Validation** (Final)

---

*This audit is being conducted systematically to ensure every admin control actually affects the downstream user experience as intended.*