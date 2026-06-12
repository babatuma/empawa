# Empawa — Complete Hand-off Document
**For: Claude Code (or any AI-powered development environment)**
**Date: June 12, 2026**
**From: Replit Agent**

---

## 1. What This Product Is

**Empawa** is a social commerce platform for Ghanaian micro-sellers. Its strategic goal is to be the **Financial Operating System for informal entrepreneurs** — think MTN MoMo + WhatsApp + a silent credit score, all in one app.

### The Two-Sided Problem It Solves
- **Sellers**: No bankable financial history → can't get loans. Empawa builds that history through daily selling activity.
- **Financial Institutions**: No validated data on informal market sellers. Empawa sells them anonymised credit intelligence via a B2B2C API.

### Who Uses It
| Role | What they do |
|------|-------------|
| `seller` | Lists products, receives MoMo payments, builds credit score |
| `buyer` | Discovers products, earns gamification rewards (Empawa Coins), builds credit profile |
| `ambassador` | Field agent — recruits and verifies sellers in markets |
| `ops` | Internal operations staff |
| `partner` | Financial institution with API access to credit insights |
| `admin` | Full platform control |

---

## 2. Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui |
| **Routing** | Wouter |
| **Data Fetching** | TanStack Query v5 |
| **State** | Zustand + React Context |
| **Backend** | Express.js + TypeScript |
| **Database ORM** | Drizzle ORM |
| **Database** | PostgreSQL (Neon serverless) |
| **Mobile** | React Native (Expo-compatible) |
| **AI** | Anthropic Claude (Fatima AI assistant) |
| **Payments** | MTN MoMo, Vodafone Cash, AirtelTigo Money (NO Stripe) |
| **Messaging** | WhatsApp Business API (Meta Cloud), Ghana SMS providers (mNotify, Arkesel, Hubtel) |

---

## 3. Project File Structure

```
/
├── client/                        # React web frontend
│   ├── src/
│   │   ├── pages/                 # 237 route components
│   │   │   ├── seller-settings-simplified.tsx  # Main seller hub (recently rebuilt)
│   │   │   ├── buyer-dashboard.tsx
│   │   │   ├── ambassador-dashboard.tsx
│   │   │   ├── AdminDashboard.tsx
│   │   │   └── ... (230+ more)
│   │   ├── components/
│   │   │   ├── ui/                # shadcn base components
│   │   │   └── unified/           # Premium reusable blocks (DarkCard, BankabilityMeter, etc.)
│   │   ├── contexts/              # AuthContext, UnifiedProgressContext, etc.
│   │   ├── hooks/                 # use-auth, use-toast, use-offline, etc.
│   │   └── lib/                   # analytics.ts, feature-flags.ts, offline-sync.ts
│
├── server/                        # Express backend
│   ├── index.ts                   # Entry point
│   ├── routes.ts                  # Root router (assembles all sub-routers)
│   ├── storage.ts                 # HybridDatabaseStorage (DB + in-memory fallback)
│   ├── db.ts                      # Drizzle + Neon connection
│   ├── auth/                      # authService.ts, RBAC, JWT, OTP
│   ├── routes/                    # Modular route files:
│   │   ├── smsRoutes.ts           # SMS messaging
│   │   ├── whatsappRoutes.ts      # WhatsApp Business
│   │   ├── ussdRoutes.ts          # USSD menu system
│   │   ├── voiceRoutes.ts         # Voice call integration
│   │   ├── paymentsAdminRoutes.ts # Payment management
│   │   ├── phase3-admin.ts        # Ambassador admin
│   │   └── mobileClientRoutes.ts  # Mobile app API
│   └── services/                  # Business logic:
│       ├── fatimaAI.ts            # Claude-powered AI assistant
│       ├── creditScoringEngine.ts # Silent credit scoring
│       ├── marketIntelligenceEngine.ts  # Price intelligence
│       ├── behavioralAnalytics.ts # User behaviour tracking
│       ├── fraudDetection.ts      # Fraud prevention
│       └── culturalIntelligence.ts # Ghana cultural context
│
├── shared/
│   ├── schema.ts                  # Single source of truth — ALL DB tables (14,700+ lines)
│   ├── types/                     # Shared TypeScript types
│   └── configuration/
│       └── featureFlags.ts        # Feature flag system
│
├── mobile/                        # React Native app
│   ├── src/
│   │   ├── screens/               # Native screen equivalents of web pages
│   │   ├── navigation/            # React Navigation setup
│   │   └── services/              # API client, push notifications
│   └── app.json                   # Expo config
│
├── migrations/                    # Drizzle SQL migrations
├── docs/                          # Audit docs, journey maps, launch checklists
├── tests/                         # Enterprise, UAT, and unit tests
├── scripts/                       # DB seed scripts, maintenance
│
├── drizzle.config.ts              # Drizzle CLI config (DO NOT EDIT)
├── vite.config.ts                 # Vite config (DO NOT EDIT)
└── package.json                   # DO NOT EDIT scripts section
```

---

## 4. Environment Variables Required

Create a `.env` file at the root. These are all the variables the app references:

```bash
# ── CORE ──────────────────────────────────────────────────────
DATABASE_URL=postgresql://...       # Neon PostgreSQL connection string (REQUIRED)
JWT_SECRET=your-long-random-secret  # JWT signing key (REQUIRED)
NODE_ENV=development                # or 'production'
JWT_EXPIRES_IN=8h
REFRESH_TOKEN_EXPIRES_IN=7d

# ── MTN MOBILE MONEY ──────────────────────────────────────────
MTN_MOMO_SANDBOX_SUBSCRIPTION_KEY=
MTN_MOMO_SANDBOX_USER_ID=
MTN_MOMO_SANDBOX_API_KEY=
MTN_MOMO_LIVE_SUBSCRIPTION_KEY=      # For production only
MTN_MOMO_LIVE_USER_ID=
MTN_MOMO_LIVE_API_KEY=
MTN_MOMO_WEBHOOK_SECRET=

# ── VODAFONE CASH ─────────────────────────────────────────────
VODAFONE_SANDBOX_CLIENT_ID=
VODAFONE_SANDBOX_CLIENT_SECRET=
VODAFONE_SANDBOX_MERCHANT_CODE=
VODAFONE_LIVE_CLIENT_ID=             # For production only
VODAFONE_LIVE_CLIENT_SECRET=
VODAFONE_LIVE_MERCHANT_CODE=
VODAFONE_WEBHOOK_SECRET=

# ── AIRTELTIGO ────────────────────────────────────────────────
AIRTELTIGO_WEBHOOK_SECRET=

# ── WHATSAPP (Meta Cloud API) ─────────────────────────────────
WHATSAPP_PROVIDER=sandbox            # 'meta_cloud' for production
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_BUSINESS_ID=
WHATSAPP_WEBHOOK_VERIFY_TOKEN=

# ── SMS ───────────────────────────────────────────────────────
SMS_PROVIDER=sandbox                 # 'mnotify' | 'arkesel' | 'hubtel' for production
SMS_API_KEY=
SMS_SENDER_ID=Empawa

# ── AI ────────────────────────────────────────────────────────
ANTHROPIC_API_KEY=                   # Claude API key for Fatima AI

# ── GHANA CARD ENCRYPTION ─────────────────────────────────────
GHANA_CARD_ENCRYPTION_KEY=           # AES key for ID document encryption
GHANA_CARD_LEGACY_KEY=               # For decrypting old records

# ── FEATURE FLAGS (set to 'true' to enable live modes) ────────
FF_MOMO_LIVE=false
FF_WHATSAPP_LIVE=false
FF_SMS_LIVE=false
FF_AMBASSADOR_MODE=true
FF_CHANNELS_CORE=true
```

> **Note**: In development mode (NODE_ENV=development), all payment and messaging services default to SANDBOX mode automatically. You do not need real API keys to run locally.

---

## 5. How to Run Locally

```bash
# Install dependencies
npm install

# Push DB schema (first time setup)
npm run db:push

# Start the development server (backend + frontend together on port 5000)
npm run dev
```

The app serves everything from **port 5000**. Vite proxies frontend requests through the Express backend — do not change this setup.

---

## 6. Demo Accounts (Development / Sandbox)

These accounts work in sandbox mode without real phone verification:

| Role | Phone Number | OTP |
|------|-------------|-----|
| **Seller** | +233244123456 | `000000` |
| **Buyer** | +233555987654 | `000000` |
| **Ambassador** | +233201111222 | `000000` |
| **Admin** | +233244654321 | `000000` |

> The OTP `000000` is a development bypass — any 6-digit code also works in sandbox mode.

---

## 7. Key Features Map

### Seller Features
- **Mobile Money payments**: MTN MoMo + Vodafone Cash + AirtelTigo
- **QR Code ordering**: Customers scan to place orders
- **WhatsApp catalog**: Share product catalog via WhatsApp
- **SMS notifications**: Order and payment alerts in real-time
- **Silent credit score**: Built automatically from transaction history
- **Bankability Meter**: Visual credit score UI showing loan eligibility
- **Product catalog**: Add, manage, and share products
- **Business verification**: Phone → Ghana Card → Business Registration tiers
- **Offline-first**: All settings persist locally and sync when online

### Buyer Features
- **Product discovery**: Browse seller catalogs
- **Gamification**: Empawa Coins, achievement badges, daily challenges
- **Buyer levels**: Bronze → Silver → Gold → Platinum
- **Credit profile**: Builds silently from purchase behaviour
- **WhatsApp chat**: Direct messaging with sellers

### Ambassador Features
- **Seller recruitment**: Onboard new market sellers via mobile
- **Verification**: Verify seller identity in field
- **Commission tracking**: Earn per verified seller + transaction fees
- **Market visits**: Log and track market visits
- **Lead funnel**: Manage recruitment pipeline

### Financial Institution Features (B2B API)
- **Credit insights API**: Anonymised seller credit scores
- **Population analytics**: Market-level financial behaviour
- **Merchant analytics**: Business performance data
- **Enterprise dashboard**: API usage, rate limits, billing

### Admin Features
- **Seller Registry Console**: Manage all sellers and verification tiers
- **Credit Monitor**: Watch credit score trends in real-time
- **Price Intelligence**: Market price data from field reports
- **Ambassador Panel**: Manage ambassador network
- **Compliance Audit**: Full audit log
- **Fatima AI Controls**: Manage AI moderation and publishing

---

## 8. Database Schema Overview

The schema (`shared/schema.ts`) is the single source of truth. Key tables:

| Table | Purpose |
|-------|---------|
| `users` | All users (sellers, buyers, ambassadors, etc.) |
| `products` | Product catalog with pricing, images, inventory |
| `orders` | Orders with Ghana-specific status flow |
| `transactions` | Payment records (MoMo, cash, credit) |
| `credit_ledger` | Credit score components and history |
| `seller_registry` | Verification tiers (Basic/Verified/Premium) |
| `conversations` / `messages` | WhatsApp-style in-app messaging |
| `posts` | Social commerce feed (products, stories) |
| `buyer_gamification` | Coins, badges, levels, challenges |
| `qr_codes` | Seller QR codes for ordering |
| `organizations` | Business registration data |
| `ambassadors` | Ambassador profiles and commission records |
| `price_observations` | Market price intelligence from field |
| `share_links` | WhatsApp/social sharing tracking |
| `api_keys` | B2B partner API access |
| `audit_log` | Full compliance audit trail |

### Database Commands
```bash
npm run db:push      # Sync schema to database (non-destructive)
npm run db:studio    # Open Drizzle Studio (visual DB browser)
npm run db:generate  # Generate migration files
npm run db:migrate   # Run pending migrations
```

---

## 9. Architecture Decisions to Preserve

1. **No Stripe** — All payment processing is Ghana Mobile Money only. The Stripe integration appears in `.replit` config but is unused. Never add Stripe back.

2. **Hybrid Storage** — `server/storage.ts` uses `HybridDatabaseStorage` which tries PostgreSQL first and falls back to in-memory. This is intentional for offline resilience.

3. **Offline-first Frontend** — Seller settings and critical data persist in `localStorage` with a sync queue. Changes made offline are queued and synced when online.

4. **Feature Flags** — Major features are gated by `shared/configuration/featureFlags.ts`. Check flags before enabling live payment/messaging.

5. **Phone-First Auth** — Users authenticate via phone number + OTP (SMS). No email/password. Ghana phone validation enforced (+233 format).

6. **Role-Based Access** — Six roles: `seller`, `buyer`, `ops`, `partner`, `ambassador`, `admin`. The database `user_role` enum must include all six. Ambassador was added via `ALTER TYPE`.

7. **Cultural Localisation** — UI copy, examples, and flows are Ghana-specific (e.g., "You got ₵50 from Akosua", Twi/Hausa/Ga language strings in WhatsApp confirmations).

8. **Vite + Express on Same Port** — The `server/vite.ts` file serves both backend and frontend through one Express server on port 5000. **Never separate these or add a Vite proxy.**

---

## 10. Known Issues & Caveats

| Issue | Status | Notes |
|-------|--------|-------|
| QR code API returns 403 for seller | Minor auth bug | The `GET /api/seller/qr-codes` endpoint has a session-role mismatch in some flows |
| Duplicate phone errors on startup | Benign | Demo seed data tries to re-insert existing users — falls back to in-memory gracefully |
| Service Worker registration fails | Browser compat | Vite PWA setup — not critical for core functionality |
| `caniuse-lite` 11 months old | Warning only | Run `npx update-browserslist-db@latest` to suppress |
| `schema.ts` is 14,700+ lines | Technical debt | Has grown large — consider splitting into domain-specific schema files |

---

## 11. What Was Recently Built / Current State

The most recent work focused on the **Seller Settings page** (`client/src/pages/seller-settings-simplified.tsx`):

- Rebuilt from a cluttered single-page layout into a **clean 3-tab interface** (Payments, Products, Account)
- Mobile-first with hamburger menu + slide-out drawer navigation (PayPal-style)
- All key seller features restored across tabs:
  - **Payments tab**: MTN MoMo, Vodafone Cash, QR Code management, SMS notifications
  - **Products tab**: Add products, manage inventory, share catalog
  - **Account tab**: Business verification, team management, analytics, security, data sync
- Offline-first with localStorage persistence and sync queue
- Fixed multiple JSX structure issues that caused 104 TypeScript errors

---

## 12. Suggested Next Steps

From the parking lot / backlog (`docs/parking_lot_future_features.md`):

1. **Live payment integration** — Flip `FF_MOMO_LIVE=true` and configure real MTN/Vodafone credentials
2. **Push notifications** — Firebase setup for Android/iOS (mobile app)
3. **Fatima AI** — Wire `ANTHROPIC_API_KEY` to enable the AI assistant fully
4. **Market price onboarding** — Train field team to submit via WhatsApp/SMS/USSD
5. **Ghana Card verification** — Complete the `GHANA_CARD_ENCRYPTION_KEY` setup
6. **B2B API launch** — Enable partner API keys for financial institutions
7. **PWA enhancements** — Improve service worker for full offline capability

---

## 13. Handing Off to Claude Code

When starting in Claude Code:

1. **Clone / copy** the full project directory
2. **Set environment variables** — copy the `.env` template from Section 4 above
3. **Run `npm install && npm run db:push && npm run dev`**
4. **Sign in** as seller with `+233244123456` / OTP `000000`
5. **Read `docs/`** — especially `audit_mvp.md` and `journey_screen_matrix.md` for the full feature map
6. **Read `replit.md`** — contains the project overview and recent change history

The codebase is large (237 frontend pages, 14,700-line schema) but well-organised. The biggest complexity is in `server/storage.ts` (the hybrid storage layer) and `shared/schema.ts` (the data model). Start there to understand the full domain model.

---

*Generated by Replit Agent — June 12, 2026*
