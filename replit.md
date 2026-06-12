# Empawa - Social Commerce Platform for Ghana

## Overview
Empawa is a social commerce platform for Ghanaian micro-sellers designed to build bankable financial profiles for underserved communities. It integrates social commerce with silent credit scoring and buyer gamification. The platform aims to be the Financial Operating System for informal entrepreneurs, providing daily utility, financial empowerment, and social commerce within a robust ecosystem, while offering financial institutions validated credit insights.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture
Empawa's architecture is designed for a mobile-first, responsive experience tailored for the Ghanaian market.

### Frontend
The frontend uses React 19, TypeScript, Wouter for routing, TanStack Query for data fetching, and Tailwind CSS with shadcn/ui for styling, including a theme system. It features distinct navigation for ungated (discovery) and authenticated (retention) users and employs a Progressive Web App (PWA) enhancement strategy with future plans for native wrapping and potential React Native migration for core features.

### Backend
The backend is built with Express.js and TypeScript, currently using in-memory storage with an interface for future database migration. It supports session-based authentication, a modular route structure, Ghana-specific phone number validation, and optional Ghana Card integration for sellers.

### Database
Drizzle ORM for PostgreSQL manages schemas for user management (buyers/sellers), product catalog, transaction systems (cash, credit, mobile money), a credit ledger, and a messaging system.

### Core Features
-   **Social Commerce**: Includes visual product discovery, live auctions, channels & stories, enhanced search, product engagement (likes, shares, comments), and seller following.
-   **Authentication & Payments**: SMS verification for Ghana phone numbers and integration with MTN Mobile Money and Vodafone Cash.
-   **Gamification & Rewards**: Features a buyer level system, achievement badges, Empawa Coins, daily challenges, and an integrated credit insights dashboard.
-   **Silent Credit Scoring**: Behavioral tracking based on payment history, social engagement, and platform activity contributes to a transparent credit score.
-   **B2B2C Monetization**: Provides financial institutions with APIs for aggregated credit insights, population analytics, and merchant analytics.
-   **Market Intelligence**: Offers a dashboard for price comparison and seller discovery, providing real-time market trends, smart price analysis, and predictive analytics. It includes voice integration and SMS price alerts, leveraging data from direct price collection by field teams across Ghana's markets.
-   **Ghana Bundle-Aware Architecture**: Adapts to various mobile data bundles for optimized data usage and user experience, including offline-first capabilities.
-   **Ambassador Program**: A dual-path strategy for business partnerships and youth employment, integrating track savings pages, role-aware action bars, and partnership landing pages.
-   **Seller Registry System**: A tiered registry (Basic, Verified, Premium) designed to integrate sellers into the platform, enhancing visibility and enabling features like SMS notifications for customer referrals and QR-based sales for premium users. It emphasizes direct phone visibility for cultural alignment and relies on ambassador verification for higher tiers.

## External Dependencies
-   **Core Frameworks**: @tanstack/react-query, wouter, drizzle-orm, @neondatabase/serverless.
-   **UI & Styling**: @radix-ui/react-\*, tailwindcss, class-variance-authority, lucide-react.
-   **Form Management**: react-hook-form, @hookform/resolvers, zod.
-   **Development Tools**: tsx, vite, postcss.
-   **Ghana-Specific Integrations**: Mobile Money APIs (MTN Mobile Money, Vodafone Cash, AirtelTigo Money), Ghana Card verification, local phone number validation.

## Recent Changes

### September 21, 2025
- **ARCHITECTURAL: Fixed Seller Setup Route Placement**: Resolved critical routing architecture issue where seller business setup functionality was improperly placed in general routing
  - ✅ **Root Cause**: `/setup` and `/setup/quick` routes contained rich seller-specific business setup features but were accessible without seller authentication and placed outside seller-specific routing structure
  - ✅ **Solution**: Moved routes to `/seller/setup` and `/seller/setup/quick` with proper seller authentication guards (sellers, admins, ambassadors only)
  - ✅ **Authentication**: Non-authenticated users redirected to login with proper return path; non-seller roles redirected to seller dashboard
  - ✅ **Backward Compatibility**: Added automatic redirects from old `/setup*` paths to new `/seller/setup*` paths
  - ✅ **Integration**: Updated internal navigation to use seller-specific paths and proper setup parameters
  - ✅ **Result**: Seller business setup features (Ghana Card integration, Mobile Money configuration, product catalog, growth intelligence) now properly secured and integrated into authenticated seller journey

### September 20, 2025
- **CRITICAL: Fixed Ambassador Authentication Routing**: Resolved database enum issue preventing ambassador role assignment
  - ✅ **Root Cause**: Database `user_role` enum was missing 'ambassador' value despite being defined in schema
  - ✅ **Database Error**: `invalid input value for enum user_role: "ambassador"` prevented role upgrades from completing
  - ✅ **Solution**: Added missing 'ambassador' value to database enum with `ALTER TYPE user_role ADD VALUE 'ambassador'`
  - ✅ **Result**: Ambassador phone number +233201111222 now correctly redirects to ambassador dashboard instead of buyer interface
  - ✅ **Verification**: Database enum now contains all required roles: ['seller', 'buyer', 'ops', 'partner', 'admin', 'ambassador']

### September 20, 2025
- **CRITICAL: Fixed Buyer Logout Functionality**: Resolved major authentication security flaw where buyers couldn't properly log out
  - ✅ **Root Cause**: Buyer logout button in `/me` page was using broken HTML link instead of proper AuthContext logout function
  - ✅ **Security Issue**: Sessions remained active after "logout" because HTTP-only cookies weren't being cleared on server
  - ✅ **Solution**: Updated buyer-more-unified.tsx to call AuthContext.logout() which properly calls POST /api/auth/logout endpoint
  - ✅ **Session Invalidation**: Server logout endpoint now clears auth-token and refresh-token cookies and invalidates sessions
  - ✅ **Auto-restore Prevention**: Nuclear "userLoggedOut" flags prevent immediate re-authentication after logout
  - ✅ **Result**: Buyers can now successfully log out, sessions are properly terminated, and users are redirected to login without loops

- **CRITICAL: Fixed Infinite Redirection Loop**: Resolved major architectural flaw causing login/logout infinite loops
  - ✅ **Root Cause**: First Run Wizard interceptor in `AppContent` was capturing all authenticated users and forcing page reloads instead of client-side navigation
  - ✅ **Solution**: Removed problematic interceptor logic from `AppContent` component
  - ✅ **Proper Integration**: Moved onboarding flow to dedicated `/onboarding` route with proper client-side routing
  - ✅ **Login Flow**: Updated login component to check `hasCompletedOnboarding` and redirect new users to `/onboarding` route
  - ✅ **Navigation**: Changed FirstRunWizard to accept `redirectPath` parameter and use client-side navigation instead of `window.location.reload()`
  - ✅ **Result**: Users now have seamless login experience without infinite loops, proper role-based dashboard access, and working onboarding flow
  
### September 18, 2025
- **Stripe Complete Removal**: All Stripe code and dependencies have been completely removed from the application
  - ✅ Uninstalled all @stripe packages (@stripe/react-stripe-js, @stripe/stripe-js, stripe)
  - ✅ Removed SubscriptionUpgrade component and replaced with Ghana contact-based enterprise upgrades
  - ✅ Updated database schema to remove Stripe customer/subscription ID fields
  - ✅ All payment processing now exclusively uses Ghana Mobile Money providers (MTN Mobile Money, Vodafone Cash, AirtelTigo Money)
  
  **IMPORTANT NOTE**: The `.replit` configuration file still contains a reference to `javascript_stripe:1.0.0` integration which cannot be removed due to system restrictions. This causes the system to show Stripe keys as "missing secrets" but this does NOT affect the application in any way. The app runs perfectly without any Stripe keys since all Stripe code has been removed. Only Ghana's native payment systems are used.