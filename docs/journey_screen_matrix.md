# JOURNEY-SCREEN MATRIX
**Status**: MVP USER FLOWS MAPPED TO ROUTES & COMPONENTS  
**Date**: August 31, 2025

## 🛒 BUYER JOURNEY: Price Check → Alert → Sellers → Contact

| Step | Route | Component | Flags | Analytics Event | CTA/Action |
|------|--------|-----------|-------|-----------------|------------|
| Open app (anonymous) | `/` | PriceCheckHome | FF_PRICE_HOME=ON | price_check_opened | Search bar visible |
| Search product | `/` | PriceSearchBar + results list | - | price_query_submitted | Results with price comparison |
| Set price alert | Modal on results | PriceAlertModal | FF_ALERT_NOTIFICATIONS=ON | price_alert_created | "Set Alert" button |
| Manage alerts | `/alerts` | BuyerAlertsDashboard | - | alerts_viewed | "Manage Alerts" nav |
| View sellers near me | `/sellers?prod=:slug&city=:c` | SellerDiscoveryList | FF_STAND_POLISH=ON | seller_discovery_opened | "View Sellers" CTA |
| Open stand | `/stand/:handle` | StandPage | - | stand_viewed | Seller card click |
| Contact seller | `/messages/:threadId` | ChatThread | - | stand_message_started | "Contact Seller" button |

### Deep Links:
- Price alert SMS → `/price/:slug?city=:c`
- "View sellers" CTA → `/sellers?prod=:slug&city=:c`

## 💰 SELLER JOURNEY: Ledger 4-Step → Who Owes Me → Remind → Auto-Save

| Step | Route | Component | Flags | Analytics Event | CTA/Action |
|------|--------|-----------|-------|-----------------|------------|
| Seller home | `/seller` | SellerHome | - | seller_home_opened | Dashboard view |
| New sale (start) | `/seller/ledger/new` | LedgerNewSale (Step 1–4) | - | ledger_entry_started | "New Sale" button |
| Step 1: Customer | `/seller/ledger/new?step=customer` | LedgerStepCustomer | - | - | Customer selection |
| Step 2: Sale details | `/seller/ledger/new?step=details` | LedgerStepDetails | - | - | Product & amount entry |
| Step 3: Review | `/seller/ledger/new?step=review` | LedgerStepReview | - | - | Confirm details |
| Step 4: Success | `/seller/ledger/new?step=success` | LedgerStepSuccess | - | ledger_entry_created | Success confirmation |
| Who owes me | `/seller/receivables` | ReceivablesDashboard | - | receivables_viewed | "Who Owes Me" link |
| Send SMS reminder | Action from receivables | ReminderAction | FF_SMS_PROVIDER_LIVE=ON | reminder_sent | "Send Reminder" button |
| Auto-save | Server hook → DigitalSafe | n/a (server) | - | autosave_incremented | Automatic background |

### Deep Links:
- Payment reminder SMS → `/seller/receivables?focus=:customerId`

## 📱 BOTTOM NAVIGATION (MOBILE-FIRST)

| Tab | Route | Component | Description |
|-----|-------|-----------|-------------|
| Prices | `/` | PriceCheckHome | Price search & alerts |
| Shop | `/sellers` | SellerDiscoveryList | Browse sellers |
| Chat | `/messages` | MessagesList | Direct messages |
| Money | `/money` | MoneyHub | Savings + ledger shortcuts |
| Me | `/me` | ProfilePage | Profile & settings |

## 🔐 AUTHENTICATION FLOWS

### Anonymous User Guards:
- **Manage Alerts** → OTP prompt → redirect back to `/alerts`
- **View Sellers** → lightweight profile → redirect back to `/sellers?...`
- **Contact Seller** → full registration → redirect to `/messages/:threadId`

### Seller Flow Guards:
- **New Sale incomplete** → redirect to Step 1 at `/seller/ledger/new?step=customer`
- **Receivables access** → seller role verification

## 📊 COMPONENT MAPPING TO FILES

### Buyer Components:
- `PriceCheckHome` → `client/src/pages/price-check-hub.tsx`
- `PriceSearchBar` → Embedded in PriceCheckHome
- `PriceAlertModal` → Component in price-check-hub.tsx
- `BuyerAlertsDashboard` → `client/src/pages/buyer-alerts.tsx` (create)
- `SellerDiscoveryList` → `client/src/pages/seller-discovery.tsx` (create)
- `StandPage` → `client/src/pages/seller-stand.tsx`
- `ChatThread` → `client/src/pages/messages.tsx`

### Seller Components:
- `SellerHome` → `client/src/pages/seller-dashboard.tsx`
- `LedgerNewSale` → `client/src/pages/record-sale-simplified.tsx`
- `LedgerStepCustomer` → Step 1 in record-sale-simplified.tsx
- `LedgerStepDetails` → Step 2 in record-sale-simplified.tsx
- `LedgerStepReview` → Step 3 in record-sale-simplified.tsx
- `LedgerStepSuccess` → Step 4 in record-sale-simplified.tsx
- `ReceivablesDashboard` → `client/src/pages/credit-management.tsx`
- `ReminderAction` → Component in credit-management.tsx

### Navigation:
- `BottomNavigation` → `client/src/components/bottom-navigation.tsx`
- `Navigation` → `client/src/components/navigation.tsx`

## 🎯 CRITICAL CTAS REQUIRED

### Price Check Hub:
- ✅ "Set Alert" button on search results
- ✅ "View Sellers Near You" prominent CTA
- ❌ "Manage Alerts" navigation (needs implementation)

### Seller Dashboard:
- ✅ "New Sale" prominent button
- ❌ "Who Owes Me" quick link (needs prominence)
- ✅ Navigation to receivables dashboard

### Receivables Dashboard:
- ✅ "Send Reminder" per customer row
- ✅ "Send All Reminders" bulk action
- ✅ Filter and status management

## 🚨 IMPLEMENTATION STATUS

### ✅ COMPLETE ROUTES:
- `/` (PriceCheckHome) - price-check-hub.tsx
- `/seller/ledger/new` (4-step process) - record-sale-simplified.tsx
- `/seller/receivables` (Who Owes Me) - credit-management.tsx
- `/stand/:handle` (Seller profiles) - seller-stand.tsx
- `/messages` (Chat system) - messages.tsx

### ❌ MISSING ROUTES (NEED IMPLEMENTATION):
- `/alerts` (Buyer alerts dashboard)
- `/sellers?prod=:slug&city=:c` (Seller discovery)
- `/seller` (Seller home dashboard)
- `/money` (Financial hub with shortcuts)
- `/me` (Profile page)

### 🔧 MISSING COMPONENTS:
- Step-based ledger navigation with URL params
- Deep link handlers for SMS integration
- Guard redirects for anonymous users
- Bottom navigation mobile-first implementation

## 📱 MOBILE-FIRST REQUIREMENTS

### Screen Sizes:
- Primary: 375px (iPhone SE) to 428px (iPhone Pro Max)
- Secondary: 360px (Android) to 414px (iPhone Plus)
- Bottom nav height: 60px with safe area
- Top nav height: 56px with status bar

### Navigation Pattern:
- Bottom nav always visible on core screens
- Back navigation for modal/detail screens
- Swipe gestures for tab switching (future enhancement)

### Touch Targets:
- Minimum 44px height for interactive elements
- Primary CTAs: 48px+ height
- Secondary actions: 40px+ height
- Adequate spacing between touch targets (8px+)

## 🔍 DEEP LINK ARCHITECTURE

### URL Patterns:
- `empawa.app/price/:slug?city=:c` → Price detail with location
- `empawa.app/stand/:handle` → Seller profile
- `empawa.app/receivables?focus=:customerId` → Highlight specific customer
- `empawa.app/s/:shareId` → Shared product (existing)

### SMS Integration:
- Price alerts include branded short links
- Payment reminders include direct action links
- Links open native app if installed, web fallback otherwise