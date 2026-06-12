import React from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { UnifiedProgressProvider } from "@/contexts/UnifiedProgressContext";
import { ThemeToggle } from "@/components/theme-toggle";
import { BottomNavigation } from "@/components/bottom-navigation";
import { useLocation } from "wouter";
import { Zap, Package, DollarSign, Users, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useFeatureFlag, isFeatureEnabled } from "@/lib/feature-flags";
import { initializeV2Flags } from "@/lib/unified-v2-flags";
import { UXEnhancementProvider } from "@/components/ux-enhancements-integration";
import { OfflineIndicator, OfflineAutoSync } from "@/components/offline-capability";
import { GhanaBundleProvider } from "@/components/ghana-mobile-optimizations";
import { ErrorBoundary as CustomErrorBoundary } from "@/components/ErrorBoundary";
import { LocationPermissionHandler } from "@/components/LocationPermissionHandler";
import FirstRunWizard from "@/components/first-run-wizard";
import { getRedirectPath } from "@/pages/login";
import Home from "@/pages/home";
import FinancialHub from "@/pages/financial-hub";
import Feed from "@/pages/feed";
import SocialFeed from "@/pages/social-feed";
import VisualFeed from "@/pages/visual-feed";
import Channels from "@/pages/channels";
import MessagesDemo from "@/pages/messages-demo";
import Auctions from "@/pages/auctions";
import Login from "@/pages/login";
import Signup from "@/pages/signup";
import InvitationPage from "@/pages/invitation";
import SellerDashboard from "@/pages/seller-dashboard";
import SellerDashboardSimplified from "@/pages/seller-dashboard-simplified";
import SellerDashboardMVP from "@/pages/seller-dashboard-mvp";
import SellerReferenceManagement from "@/pages/seller-reference-management";
import Sales from "@/pages/sales";
import SalesSimplified from "@/pages/sales-simplified";
import SalesHistory from "@/pages/sales-history";
import Analytics from "@/pages/analytics";
import SellerProfile from "@/pages/seller-profile";
import BuyerDashboard from "@/pages/buyer-dashboard";
import UnifiedBuyerHome from "@/pages/buyer-home-unified";
import AddictiveBuyerHome from "@/pages/buyer-home-addictive";
import SimpleBuyerHome from "@/pages/buyer-home-simple";
import InstantBuyerHomeClean from "@/pages/instant-buyer-home-clean";
import Onboarding30s from "@/pages/onboarding-30s";
import AtMarketInstant from "@/pages/at-market-instant";
import PreShoppingFlow from "@/pages/pre-shopping-flow";
import DiscoveryFlow from "@/pages/discovery-flow";
import TimingFlow from "@/pages/timing-flow";
import SocialFlow from "@/pages/social-flow";
import ProgressFlow from "@/pages/progress-flow";
import ProductDetails from "@/pages/product-details";
import AddProduct from "@/pages/add-product";
import CreditManagement from "@/pages/credit-management";
import CreditInsights from "@/pages/CreditInsights";
import SearchResults from "@/pages/search-results";
import Stories from "@/pages/stories";
import ModernStories from "@/pages/modern-stories";
import EnterpriseFeed from "@/pages/enterprise-feed";
import TikTokFeed from "@/pages/tiktok-feed";
import WhatsAppStories from "@/pages/whatsapp-stories";
import Demo from "@/pages/demo";
import CreditPayment from "@/pages/credit-payment";
import CreditFlywheel from "@/pages/credit-flywheel";
import SellerOnboarding from "@/pages/seller-onboarding";
// Disabled conflicting record sale pages
// import RecordSale from "@/pages/record-sale";
// import RecordSaleSimplified from "@/pages/record-sale-simplified";
import FourStepLedger from "@/pages/four-step-ledger";
import PaymentReminders from "@/pages/payment-reminders";
import FinancialFingerprint from "@/pages/financial-fingerprint";
import DynamicCreditScore from "@/pages/dynamic-credit-score";
import LoanGateway from "@/pages/loan-gateway";
import CreditBatchMonitor from "@/pages/credit-batch-monitor";
import CustomerOrder from "@/pages/CustomerOrder";
import CreditLedger from "@/pages/credit-ledger";
import DemoSellerSimple from "@/pages/demo-seller-simple";
import FeatureDemo from "@/pages/feature-demo";
import PriceCheck from "@/pages/price-check";
import NotFound from "@/pages/not-found";
import Auth from "@/pages/auth";
import HomeFeed from "@/pages/home-feed";
import MobileMoney from "@/pages/mobile-money";
import Gamification from "@/pages/gamification";
import Reviews from "@/pages/reviews";
import ChannelDetail from "@/pages/channel-detail";
import ShareLink from "@/pages/share-link";
import DeliveriesPage from "@/pages/deliveries";
import CourierRegistration from "@/pages/courier-registration";
import RequestDelivery from "@/pages/request-delivery";
import MobileMoneyPayment from "@/pages/mobile-money-payment";
import InventoryPage from "@/pages/inventory";
import SuppliersPage from "@/pages/suppliers";
import TutorialsPage from "@/pages/tutorials";
import SupportPage from "@/pages/support";
import SellerTierManagement from "@/pages/seller-tier-management";
import TierTesting from "@/pages/tier-testing";
import ConversationPage from "@/pages/messages/[conversationId]";
import DigitalSafe from "@/pages/digital-safe";
import PriceCheckSimple from "@/pages/price-check-simple";
import SellerStand from "@/pages/seller-stand";
import NotificationsSimple from "@/pages/notifications-simple";
import Disputes from "@/pages/disputes";
import PublicPrice from "@/pages/public-price";
import OpsDashboard from "@/pages/ops-dashboard";
import MarketingLanding from "@/pages/marketing-landing";
import OpsConsole from "@/pages/ops-console";
import OpsConsoleTest from "@/pages/ops-console-test";
import AmbassadorPanel from "@/pages/ambassador-panel";
import BuyerAlertsSimple from "@/pages/buyer-alerts-simple";
import CreateAlert from "@/pages/create-alert";
import SettingsSimple from "@/pages/settings-simple";
import AddMoney from "@/pages/add-money";
import SavingsGoals from "@/pages/savings-goals";
import MoneyAnalytics from "@/pages/money-analytics";
import SellerDiscovery from "@/pages/seller-discovery";
import Shop from "@/pages/shop";
import SellerShopSettings from "@/pages/seller-shop-settings";
import SellerShopMarketMode from "@/pages/seller-shop-market-mode";
import SellerSettings from "@/pages/seller-settings";
import SellerSettingsSimplified from "@/pages/seller-settings-simplified";
import SellerSettingsMobileHub from "@/pages/seller-settings-mobile-hub";
import FeatureTest from "@/pages/feature-test";
import MoneySimple from "@/pages/money-simple";
import BuyerMoreSimple from "@/pages/buyer-more-simple";
import BuyerMoreUnified from "@/pages/buyer-more-unified";
import SupportSimple from "@/pages/support-simple";
import OrderCreate from "@/pages/order-create";
import CustomerDetail from "@/pages/customer-detail";
import Customers from "@/pages/customers";
import SellerAddProduct from "@/pages/seller-add-product";
import SellerRegistryBasic from "@/pages/seller-registry-basic";
import SellerDirectory from "@/pages/seller-directory";
import ErrorPage from "@/pages/error";
import SellerRecordSaleEnhanced from "@/pages/seller-record-sale-enhanced";
import SellerReceivables from "@/pages/seller-receivables-simplified";
import MessagesList from "@/pages/messages-list";
import ConversationSimple from "@/pages/conversation-simple";
import Cart from "@/pages/cart";
import AmbassadorOnboarding from "@/pages/ambassador-onboarding";
import AmbassadorSellerManagement from "@/pages/ambassador-seller-management";
import AmbassadorPersonalDashboard from "@/pages/ambassador-dashboard";
import AmbassadorShopRecruitment from "@/pages/ambassador-shop-recruitment";
import AmbassadorProfile from "@/pages/ambassador-profile";
import AdminSetupOversight from "@/pages/AdminSetupOversight";
import PlatformHub from "@/pages/platform-hub";
import SellerTypeSelection from "@/pages/seller-type-selection";
import SellerDashboardMarketMode from "@/pages/seller-dashboard-market-mode";
import SellerDashboardShopMode from "@/pages/seller-dashboard-shop-mode";
import AmbassadorChat from "@/pages/ambassador-chat";
import AmbassadorAlerts from "@/pages/ambassador-alerts";
import AmbassadorLeads from "@/pages/ambassador-leads";
import AmbassadorVisits from "@/pages/ambassador-visits";
import SmartCustomerMessages from "@/pages/smart-customer-messages";
import FatimaChat from "@/pages/fatima-chat";
import VoiceTest from "@/pages/voice-test";
import Settings from "@/pages/settings";
import Reservations from "@/pages/reservations";
import MarketIntelligenceDashboard from "@/pages/market-intelligence-dashboard";
import CommunityMilestones from "@/pages/community-milestones";
import SmartSavingsDashboard from "@/pages/smart-savings-dashboard";
import SellLanding from "@/pages/sell-landing";
import AmbassadorLanding from "@/pages/ambassador-landing";
import TrackSavings from "@/pages/track-savings";
import Partnership from "@/pages/partnership";
import FieldDataDemo from "@/pages/field-data-demo";
import EnterprisePortal from "@/pages/EnterprisePortal";
import EnterpriseLogin from "@/pages/EnterpriseLogin";
import EnterpriseDashboard from "@/pages/EnterpriseDashboard";
import EnterpriseDemo from "@/pages/EnterpriseDemo";
import EnterpriseAnalysis from "@/pages/EnterpriseAnalysis";
import { EnterpriseRoleProvider } from "@/contexts/EnterpriseRoleContext";
import EnterpriseSettings from "@/pages/EnterpriseSettings";
import EnterpriseHelp from "@/pages/EnterpriseHelp";
import EnterpriseApiManagementConsole from "@/pages/EnterpriseApiManagementConsole";
import ApiManagementConsole from "@/pages/ApiManagementConsole";
import DataIngestionDashboard from "@/pages/DataIngestionDashboard";
import DataIngestionGovernanceConsole from "@/pages/DataIngestionGovernanceConsole";
import MobileAppReleaseAdminConsole from "@/pages/MobileAppReleaseAdminConsole";
import LandingPage from "@/pages/LandingPage";
import ApiSignup from "@/pages/ApiSignup";
import CollectorApp from "@/pages/CollectorApp";
import CollectorInfo from "@/pages/collector-info";
import CollectorApply from "@/pages/collector-apply";
import QRLanding from "@/pages/QRLanding";
import OrderTracking from "@/pages/OrderTracking";
import SellerKDS from "@/pages/SellerKDS";
import BuyerCreditDashboard from "@/pages/buyer-credit-dashboard";
import ReferenceCodesPage from "@/pages/reference-codes";
import MyActivitiesPage from "@/pages/my-activities";
import SellerPromotionDashboard from "@/pages/seller-promotion-dashboard";
import AdminPromotionManagement from "@/pages/admin-promotion-management";
import SellerPosCatalog from "@/pages/seller-pos-catalog";
import POSComplete from "@/pages/pos-complete";
import POS from "@/pages/pos";
import POSRestaurant from "@/pages/pos-restaurant";
import POSRetail from "@/pages/pos-retail";
import CustomerFoodOrderingPage from "@/pages/customer-food-ordering";
import SellerOrdersPage from "@/pages/seller-orders";
import QueueManagementPage from "@/pages/queue-management";
import UnifiedSellerConsole from "@/pages/seller-console";
import AdminDashboard from "@/pages/AdminDashboard";
import UnifiedAdminDashboard from "@/pages/UnifiedAdminDashboard";
import AdminLogin from "@/pages/AdminLogin";
import AdminSellerRegistryConsole from "@/pages/AdminSellerRegistryConsole";
import AdminSetup from "@/pages/AdminSetup";
import MultiChannelOperationsCenter from "@/pages/MultiChannelOperationsCenter";
import ReferenceManagementConsole from "@/pages/ReferenceManagementConsole";
import FatimaPublishingControl from "@/pages/FatimaPublishingControl";
import PaymentsSettlementsAdminConsole from "@/pages/PaymentsSettlementsAdminConsole";
import CoverageValidationAdminConsole from "@/pages/CoverageValidationAdminConsole";
import AnalyticsReportingAdminConsole from "@/pages/AnalyticsReportingAdminConsole";
import FoundationGovernanceAdminConsole from "@/pages/FoundationGovernanceAdminConsole";
import SuperAdminLayout from "@/components/SuperAdminLayout";
import MarketplaceOperationsAdmin from "@/pages/MarketplaceOperationsAdmin";
import FinancialServicesAdmin from "@/pages/FinancialServicesAdmin";
import MessagingCommunicationsAdmin from "@/pages/MessagingCommunicationsAdmin";
import LogisticsOperationsAdmin from "@/pages/LogisticsOperationsAdmin";
import IntelligenceAnalyticsAdmin from "@/pages/IntelligenceAnalyticsAdmin";
import SecurityAuditAdmin from "@/pages/SecurityAuditAdmin";
import ComplianceAuditAdmin from "@/pages/ComplianceAuditAdmin";
import SupportManagementAdmin from "@/pages/SupportManagementAdmin";
import PromotionsCampaignsAdmin from "@/pages/PromotionsCampaignsAdmin";
import EnterprisePartnershipsAdmin from "@/pages/EnterprisePartnershipsAdmin";
import MobileAppControlCenter from "@/pages/MobileAppControlCenter";
import SandboxManagementConsole from "@/pages/SandboxManagementConsole";

// Phase 1: Organization Management Pages
import OrganizationSetup from "@/pages/organization-setup";
import OrganizationStaff from "@/pages/organization-staff";
import OrganizationSettings from "@/pages/organization-settings";

// Phase 1: Unified Business Setup System
import SetupHome from "@/pages/setup";
import QuickSetup from "@/pages/setup-quick";

function Router() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const isPriceHomeEnabled = useFeatureFlag('FF_PRICE_HOME');
  const simplifiedSellerUI = useFeatureFlag('FF_SIMPLIFIED_SELLER_UI');
  const simpleAdminUI = useFeatureFlag('FF_SIMPLE_ADMIN_UI');

  // NUCLEAR LOGOUT GUARD: If user explicitly logged out, only show public routes
  const hasLoggedOut = localStorage.getItem('userLoggedOut') === 'true' || 
                      sessionStorage.getItem('userLoggedOut') === 'true';
  
  if (hasLoggedOut) {
    console.log('🔥 LOGOUT GUARD: User logged out - only rendering public routes');
    return (
      <Switch>
        {/* ROOT PATH FIX: Handle "/" explicitly to prevent buyer homepage access after logout */}
        <Route path="/" component={Login} />
        <Route path="/login" component={Login} />
        <Route path="/signup" component={Signup} />
        <Route path="/prices" component={PriceCheckSimple} />
        <Route path="/price-check-hub" component={PriceCheckSimple} />
        <Route path="/public-price" component={PublicPrice} />
        <Route path="/market-intelligence" component={MarketIntelligenceDashboard} />
        <Route path="/sellers" component={SellerDiscovery} />
        <Route path="/qr-landing" component={QRLanding} />
        <Route path="/enterprise/login" component={EnterpriseLogin} />
        <Route path="/landing" component={LandingPage} />
        <Route path="/support" component={SupportSimple} />
        {/* FALLBACK: Simple, non-looping login page */}
        <Route component={Login} />
      </Switch>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🏪</div>
          <div className="text-lg text-gray-600 dark:text-gray-400">Loading Empawa...</div>
        </div>
      </div>
    );
  }

  // GUEST USERS: Focus on Authentication First
  if (!user) {
    return (
      <Switch>
        {/* PRIMARY: Login for authentication */}
        <Route path="/" component={Login} />
        <Route path="/prices" component={PriceCheckSimple} />
        <Route path="/price-check-hub" component={PriceCheckSimple} />
        
        {/* SECONDARY: Seller Discovery for marketplace browsing */}
        <Route path="/sellers" component={SellerDiscovery} />
        <Route path="/seller-discovery" component={SellerDiscovery} />
        
        {/* FOOD ORDERING: Public access for customer ordering */}
        <Route path="/sellers/:sellerId/food-ordering" component={CustomerFoodOrderingPage} />
        <Route path="/seller/:sellerId/food-ordering" component={CustomerFoodOrderingPage} />
        <Route path="/order-food" component={CustomerFoodOrderingPage} />
        <Route path="/stands" component={SellerDiscovery} />
        <Route path="/discover" component={SellerDiscovery} />
        
        {/* MARKET INTELLIGENCE: Fatima-powered dashboard */}
        <Route path="/market-intelligence" component={MarketIntelligenceDashboard} />
        <Route path="/fatima-intelligence" component={MarketIntelligenceDashboard} />
        
        {/* PHASE 3: Role-Specific Landing Pages */}
        <Route path="/sell" component={SellLanding} />
        <Route path="/ambassador" component={AmbassadorLanding} />
        <Route path="/track-savings" component={TrackSavings} />
        <Route path="/partnership" component={Partnership} />
        <Route path="/field-data-demo" component={FieldDataDemo} />
        
        {/* ENTERPRISE INTELLIGENCE PLATFORM */}
        <Route path="/enterprise" component={EnterprisePortal} />
        <Route path="/enterprise/login" component={EnterpriseLogin} />
        <Route path="/enterprise/dashboard" component={() => (
          <EnterpriseRoleProvider>
            <EnterpriseDashboard />
          </EnterpriseRoleProvider>
        )} />
        <Route path="/enterprise/demo" component={EnterpriseDemo} />
        <Route path="/enterprise/analysis" component={EnterpriseAnalysis} />
        <Route path="/enterprise/settings" component={EnterpriseSettings} />
        <Route path="/enterprise/admin" component={() => (
          <EnterpriseRoleProvider>
            <EnterpriseApiManagementConsole />
          </EnterpriseRoleProvider>
        )} />
        
        {/* QR Landing Page */}
        <Route path="/seller/:sellerId" component={QRLanding} />
        <Route path="/qr-landing" component={QRLanding} />
        
        {/* QR Order Flow - Redirect to unified Customer Order */}
        <Route path="/qr-order" component={() => {
          // Extract seller ID from URL params and redirect to unified interface
          const urlParams = new URLSearchParams(window.location.search);
          const sellerId = urlParams.get('seller') || urlParams.get('sellerId') || '1';
          
          // Ensure QR context is preserved with proper value
          if (!urlParams.has('qr')) {
            urlParams.set('qr', `QR${sellerId}`);
          }
          
          // Ensure sellerId is in params for consistent access
          if (!urlParams.has('sellerId')) {
            urlParams.set('sellerId', sellerId);
          }
          
          const redirectUrl = `/order/${sellerId}?${urlParams.toString()}`;
          console.log('QR Redirect:', { sellerId, redirectUrl, originalParams: window.location.search });
          window.location.href = redirectUrl;
          return null;
        }} />
        
        {/* Unified Customer Order Interface - handles both direct and QR entry */}
        <Route path="/order/:sellerId" component={CustomerOrder} />
        
        {/* Order Tracking Interface */}
        <Route path="/track/:orderId" component={OrderTracking} />
        
        {/* Kitchen Display System for Sellers */}
        <Route path="/seller/kds" component={SellerKDS} />
        
        <Route path="/enterprise/help" component={EnterpriseHelp} />
        <Route path="/api-management" component={ApiManagementConsole} />
        <Route path="/data-ingestion" component={DataIngestionDashboard} />
        {/* Removed unauthenticated admin route - moved to secure nested admin router */}
        <Route path="/collector" component={CollectorApp} />
        <Route path="/collector-info" component={CollectorInfo} />
        <Route path="/collector-apply" component={CollectorApply} />
        <Route path="/landing" component={LandingPage} />
        <Route path="/api-signup" component={ApiSignup} />
        
        {/* COMMUNITY MILESTONES: Cultural celebration layer */}
        <Route path="/community-milestones" component={CommunityMilestones} />
        <Route path="/community" component={CommunityMilestones} />
        
        {/* SMART SAVINGS: Mobile money integration dashboard */}
        <Route path="/smart-savings" component={SmartSavingsDashboard} />
        <Route path="/savings" component={SmartSavingsDashboard} />
        
        {/* SUPPORT: Help and support for ungated users */}
        <Route path="/support" component={SupportSimple} />
        
        {/* SEARCH: Allow guest access to search results */}
        <Route path="/search" component={SearchResults} />
        
        {/* MESSAGING: Allow guest access for conversation flow */}
        <Route path="/messages/:conversationId" component={ConversationPage} />
        <Route path="/ambassador-chat" component={AmbassadorChat} />
        <Route path="/ambassador/ai-chat" component={AmbassadorChat} />
        <Route path="/fatima-chat" component={FatimaChat} />
        <Route path="/fatima" component={FatimaChat} />
        
        {/* AUTH GATES: Force login for other interactions */}
        <Route path="/messages" component={Login} />
        <Route path="/money" component={Login} />
        <Route path="/me" component={Login} />
        
        {/* AUTH ROUTES */}
        <Route path="/login" component={Login} />
        <Route path="/signup" component={Signup} />
        <Route path="/invitation" component={InvitationPage} />
        <Route path="/auth" component={Login} />
        
        {/* PUBLIC CONTENT */}
        <Route path="/price/:slug" component={PublicPrice} />
        <Route path="/channel/:handle" component={ChannelDetail} />
        
        {/* UNIFIED PLATFORM HUB - The Master Connection Point */}
        <Route path="/platform" component={PlatformHub} />
        <Route path="/hub" component={PlatformHub} />
        
        {/* AMBASSADOR ONBOARDING - PUBLIC ACCESS */}
        <Route path="/ambassador-onboarding" component={AmbassadorOnboarding} />
        
        {/* AMBASSADOR AUTH GATES: Require ambassador permissions */}
        <Route path="/ambassador-sellers" component={Login} />
        <Route path="/ambassador-shop-recruitment" component={Login} />
        
        {/* FALLBACK: Always price check for guests */}
        <Route component={PriceCheckSimple} />
      </Switch>
    );
  }

  // AUTHENTICATED USERS: Role-based primary experiences
  return (
    <Switch>
      {/* LOGIN ACCESS: Allow authenticated users to access login for logout/switching */}
      <Route path="/login" component={Login} />
      
      {/* AUTHENTICATED ROOT: Single redirect using getRedirectPath as sole source of truth */}
      <Route path="/">{() => {
        // Only redirect if user is actually on root path to prevent hijacking deep links
        const [location] = useLocation();
        if (location.pathname !== '/') {
          return null; // Don't interfere with navigation to other paths
        }
        const redirectPath = getRedirectPath(user);
        setLocation(redirectPath);
        return null;
      }}</Route>
      
      {/* ONBOARDING FLOW - Simplified */}
      <Route path="/onboarding">{() => {
        if (!user) {
          return <Login />;
        }
        return (
          <FirstRunWizard 
            userRole={user.role as 'seller' | 'buyer'} 
            redirectPath={getRedirectPath(user)}
            onComplete={(redirectPath) => {
              setLocation(redirectPath);
            }} 
          />
        );
      }}</Route>
      
      {/* BUYER CORE FLOWS - Mobile-first instant flows */}
      <Route path="/instant-buyer-home-clean" component={InstantBuyerHomeClean} />
      <Route path="/pre-shopping" component={PreShoppingFlow} />
      <Route path="/discovery" component={DiscoveryFlow} />
      <Route path="/timing" component={TimingFlow} />
      <Route path="/social" component={SocialFlow} />
      <Route path="/progress" component={ProgressFlow} />
      <Route path="/at-market" component={AtMarketInstant} />
      <Route path="/prices" component={PriceCheckSimple} />
      <Route path="/price-check-hub" component={PriceCheckSimple} />
      <Route path="/shop">{() => {
        if (user.role === 'seller') {
          // Route to appropriate shop page based on seller type
          const sellerType = localStorage.getItem('sellerType');
          if (sellerType === 'market') {
            return <SellerShopMarketMode />; // Simplified for Market Mode
          } else {
            return <SellerShopSettings />; // Full features for Shop Mode
          }
        } else {
          return <Shop />; // Main buyer shopping experience
        }
      }}</Route>
      <Route path="/cart" component={Cart} />
      <Route path="/sellers" component={SellerDiscovery} />
      <Route path="/seller-discovery" component={SellerDiscovery} />
      <Route path="/seller-directory" component={SellerDirectory} />
      
      {/* SELLER TYPE SELECTION & DASHBOARDS */}
      <Route path="/seller/type-selection" component={SellerTypeSelection} />
      <Route path="/seller/market-dashboard" component={SellerDashboardMarketMode} />
      <Route path="/seller/shop-dashboard" component={SellerDashboardShopMode} />
      
      {/* SELLER CORE FLOWS - MUST BE BEFORE /seller/:handle */}
      <Route path="/seller/shop" component={SellerShopMarketMode} />
      <Route path="/seller/record-sale" component={SellerRecordSaleEnhanced} />
      <Route path="/seller/receivables" component={SellerReceivables} />
      <Route path="/seller/pos-catalog" component={SellerPosCatalog} />
      {/* NEW UNIFIED POS SYSTEM */}
      <Route path="/pos" component={POS} />
      <Route path="/pos/restaurant/:view" component={POSRestaurant} />
      <Route path="/pos/retail/:view" component={POSRetail} />
      
      {/* LEGACY POS (will be deprecated) */}
      <Route path="/pos-complete" component={POSComplete} />
      <Route path="/order-food" component={CustomerFoodOrderingPage} />
      <Route path="/seller/orders" component={() => {
        // Strategic redirect: /seller/orders → /seller/console?tab=records
        window.location.href = '/seller/console?tab=records';
        return null;
      }} />
      <Route path="/seller/queue" component={() => {
        // Strategic redirect: /seller/queue → /seller/console?tab=live
        window.location.href = '/seller/console?tab=live';
        return null;
      }} />
      <Route path="/seller/console" component={UnifiedSellerConsole} />
      <Route path="/seller/settings" component={SellerSettingsSimplified} />
      <Route path="/seller/settings/mobile" component={SellerSettingsMobileHub} />
      <Route path="/seller-settings-simplified" component={SellerSettingsSimplified} />
      
      {/* SELLER BUSINESS SETUP - Protected Routes */}
      <Route path="/seller/setup">{() => {
        const { user } = useAuth();
        const [, navigate] = useLocation();
        
        if (!user) {
          navigate('/login?redirect=%2Fseller%2Fsetup');
          return null;
        }
        if (!['seller', 'admin', 'ambassador'].includes(user.role)) {
          navigate('/seller');
          return null;
        }
        return <SetupHome />;
      }}</Route>
      <Route path="/seller/setup/quick">{() => {
        const { user } = useAuth();
        const [, navigate] = useLocation();
        
        if (!user) {
          navigate('/login?redirect=%2Fseller%2Fsetup%2Fquick');
          return null;
        }
        if (!['seller', 'admin', 'ambassador'].includes(user.role)) {
          navigate('/seller');
          return null;
        }
        return <QuickSetup />;
      }}</Route>
      
      <Route path="/seller/add-product" component={SellerAddProduct} />
      <Route path="/seller/registry" component={SellerRegistryBasic} />
      <Route path="/seller/customers/:id" component={CustomerDetail} />
      <Route path="/seller/references" component={SellerReferenceManagement} />
      <Route path="/seller/reference-management" component={SellerReferenceManagement} />
      <Route path="/references" component={SellerReferenceManagement} />
      <Route path="/reference-codes" component={ReferenceCodesPage} />
      <Route path="/seller/channel" component={Channels} />
      <Route path="/seller" component={SellerDashboardSimplified} />
      <Route path="/sales" component={Sales} />
      <Route path="/sales/history" component={SalesHistory} />
      <Route path="/analytics" component={Analytics} />
      
      {/* DYNAMIC SELLER PROFILE - MUST BE LAST */}
      <Route path="/seller/:handle" component={SellerProfile} />
      <Route path="/record-sale" component={SellerRecordSaleEnhanced} />
      <Route path="/receivables" component={SellerReceivables} />
      <Route path="/analytics" component={CreditInsights} />
      
      {/* SHARED FLOWS */}
      <Route path="/messages" component={MessagesList} />
      <Route path="/messages/new" component={ConversationSimple} />
      <Route path="/messages/:conversationId" component={ConversationPage} />
      <Route path="/ambassador-chat" component={AmbassadorChat} />
      <Route path="/fatima-chat" component={FatimaChat} />
      <Route path="/fatima" component={FatimaChat} />
      <Route path="/smart-messages" component={SmartCustomerMessages} />
      <Route path="/money" component={MoneySimple} />
      <Route path="/money/add" component={AddMoney} />
      <Route path="/money/goals" component={SavingsGoals} />
      <Route path="/money/analytics" component={MoneyAnalytics} />
      
      {/* PHASE 3 CULTURAL CELEBRATION LAYER - Authenticated Access */}
      <Route path="/community-milestones" component={CommunityMilestones} />
      <Route path="/community" component={CommunityMilestones} />
      <Route path="/smart-savings" component={SmartSavingsDashboard} />
      <Route path="/savings" component={SmartSavingsDashboard} />
      <Route path="/market-intelligence" component={MarketIntelligenceDashboard} />
      <Route path="/fatima-intelligence" component={MarketIntelligenceDashboard} />
      
      {/* BACKWARD COMPATIBILITY - Redirect old setup routes */}
      <Route path="/setup">{() => {
        const [, navigate] = useLocation();
        navigate('/seller/setup');
        return null;
      }}</Route>
      <Route path="/setup/quick">{() => {
        const [, navigate] = useLocation(); 
        navigate('/seller/setup/quick');
        return null;
      }}</Route>

      {/* SUPPORT: Available for all users - ungated friendly */}
      <Route path="/support" component={SupportSimple} />
      
      {/* PHASE 1: ORGANIZATION MANAGEMENT - Multi-user coordination for Ghana market */}
      <Route path="/organization/setup" component={OrganizationSetup} />
      <Route path="/organization/staff" component={OrganizationStaff} />
      <Route path="/organization/settings" component={OrganizationSettings} />
      
      {/* PROFILE: Role-aware */}
      <Route path="/me">{() => {
        return user.role === 'seller' ? <SellerSettingsSimplified /> : <BuyerMoreUnified />;
      }}</Route>
      
      {/* A4/E2: Buyer Alerts Management */}
      <Route path="/me/alerts" component={BuyerAlertsSimple} />
      <Route path="/alerts/create" component={CreateAlert} />
      
      {/* A3: Buy Now Order Creation */}
      <Route path="/orders/create" component={OrderCreate} />
      <Route path="/order-create" component={OrderCreate} />
      
      {/* RESERVATION SYSTEM: World-class booking experience */}
      <Route path="/reservations" component={Reservations} />
      
      {/* UNIFIED PLATFORM HUB - Available to authenticated users too */}
      <Route path="/platform" component={PlatformHub} />
      <Route path="/hub" component={PlatformHub} />
      
      {/* Unified Buyer Dashboard */}
      <Route path="/buyer" component={BuyerDashboard} />
      
      {/* Money & Digital Safe */}
      <Route path="/money" component={MoneySimple} />
      <Route path="/digital-safe" component={DigitalSafe} />
      
      {/* AMBASSADOR ROUTES - AUTHENTICATED */}
      <Route path="/ambassador-dashboard">{() => {
        console.log('🔍 Ambassador route check:', { user, permissions: user?.permissions, hasAccess: user?.permissions?.includes('ambassador_access') });
        return user.permissions?.includes('ambassador_access') ? <AmbassadorPersonalDashboard /> : <div className="p-8 text-center"><h2 className="text-xl font-bold text-red-600">Access Denied</h2><p className="text-gray-600 mt-2">This page requires ambassador permissions.</p><p className="text-xs text-gray-400 mt-2">Debug: {JSON.stringify(user?.permissions)}</p></div>;
      }}</Route>
      <Route path="/ambassador-sellers">{() => {
        return user.permissions?.includes('ambassador_access') ? <AmbassadorSellerManagement /> : <div className="p-8 text-center"><h2 className="text-xl font-bold text-red-600">Access Denied</h2><p className="text-gray-600 mt-2">This page requires ambassador permissions.</p></div>;
      }}</Route>
      <Route path="/ambassador/sellers">{() => {
        return user.permissions?.includes('ambassador_access') ? <AmbassadorSellerManagement /> : <div className="p-8 text-center"><h2 className="text-xl font-bold text-red-600">Access Denied</h2><p className="text-gray-600 mt-2">This page requires ambassador permissions.</p></div>;
      }}</Route>
      <Route path="/ambassador/sellers/:sellerId">{() => {
        return user.permissions?.includes('ambassador_access') ? <AmbassadorSellerManagement /> : <div className="p-8 text-center"><h2 className="text-xl font-bold text-red-600">Access Denied</h2><p className="text-gray-600 mt-2">This page requires ambassador permissions.</p></div>;
      }}</Route>
      <Route path="/ambassador/contact/:sellerId">{() => {
        return user.permissions?.includes('ambassador_access') ? <AmbassadorSellerManagement /> : <div className="p-8 text-center"><h2 className="text-xl font-bold text-red-600">Access Denied</h2><p className="text-gray-600 mt-2">This page requires ambassador permissions.</p></div>;
      }}</Route>
      <Route path="/ambassador-shop-recruitment">{() => {
        return user.permissions?.includes('ambassador_access') ? <AmbassadorShopRecruitment /> : <div className="p-8 text-center"><h2 className="text-xl font-bold text-red-600">Access Denied</h2><p className="text-gray-600 mt-2">This page requires ambassador permissions.</p></div>;
      }}</Route>
      <Route path="/ambassador/alerts">{() => {
        return user.permissions?.includes('ambassador_access') ? <AmbassadorAlerts /> : <div className="p-8 text-center"><h2 className="text-xl font-bold text-red-600">Access Denied</h2><p className="text-gray-600 mt-2">This page requires ambassador permissions.</p></div>;
      }}</Route>
      <Route path="/ambassador/leads">{() => {
        return user.permissions?.includes('ambassador_access') ? <AmbassadorLeads /> : <div className="p-8 text-center"><h2 className="text-xl font-bold text-red-600">Access Denied</h2><p className="text-gray-600 mt-2">This page requires ambassador permissions.</p></div>;
      }}</Route>
      <Route path="/ambassador/visits">{() => {
        return user.permissions?.includes('ambassador_access') ? <AmbassadorVisits /> : <div className="p-8 text-center"><h2 className="text-xl font-bold text-red-600">Access Denied</h2><p className="text-gray-600 mt-2">This page requires ambassador permissions.</p></div>;
      }}</Route>
      <Route path="/ambassador/ai-chat">{() => {
        return user.permissions?.includes('ambassador_access') ? <AmbassadorChat /> : <div className="p-8 text-center"><h2 className="text-xl font-bold text-red-600">Access Denied</h2><p className="text-gray-600 mt-2">This page requires ambassador permissions.</p></div>;
      }}</Route>
      <Route path="/ambassador/products">{() => {
        return user.permissions?.includes('ambassador_access') ? <AmbassadorSellerManagement /> : <div className="p-8 text-center"><h2 className="text-xl font-bold text-red-600">Access Denied</h2><p className="text-gray-600 mt-2">This page requires ambassador permissions.</p></div>;
      }}</Route>
      <Route path="/ambassador/activity">{() => {
        return user.permissions?.includes('ambassador_access') ? <AmbassadorPersonalDashboard /> : <div className="p-8 text-center"><h2 className="text-xl font-bold text-red-600">Access Denied</h2><p className="text-gray-600 mt-2">This page requires ambassador permissions.</p></div>;
      }}</Route>
      <Route path="/ambassador/training">{() => {
        return user.permissions?.includes('ambassador_access') ? <AmbassadorPersonalDashboard /> : <div className="p-8 text-center"><h2 className="text-xl font-bold text-red-600">Access Denied</h2><p className="text-gray-600 mt-2">This page requires ambassador permissions.</p></div>;
      }}</Route>
      <Route path="/ambassador-panel" component={AmbassadorPanel} />
      <Route path="/ambassador-profile" component={AmbassadorProfile} />
      
      {/* Ops/Admin Routes (Launch Script) */}
      <Route path="/ops" component={OpsConsole} />
      <Route path="/ops/ambassador" component={AmbassadorPanel} />
      <Route path="/ops/admin" component={OpsConsole} />
      <Route path="/ops/seller-tiers" component={SellerTierManagement} />
      <Route path="/test-tiers" component={TierTesting} />
      
      
      {/* Authentication */}
      <Route path="/auth/login" component={Auth} />
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route path="/error" component={ErrorPage} />
      
      {/* Legacy routes for backward compatibility */}
      <Route path="/tiktok" component={TikTokFeed} />
      <Route path="/visual-feed" component={VisualFeed} />
      <Route path="/enterprise" component={EnterpriseFeed} />
      <Route path="/social" component={SocialFeed} />
      <Route path="/feed" component={Feed} />
      <Route path="/home" component={Home} />
      <Route path="/channels/:id" component={ChannelDetail} />
      <Route path="/s/:shareId" component={ShareLink} />
      <Route path="/p/:id" component={ShareLink} />
      <Route path="/stories" component={WhatsAppStories} />
      <Route path="/demo" component={Demo} />
      <Route path="/credit-payment" component={CreditPayment} />
      <Route path="/product/:id" component={ProductDetails} />
      <Route path="/credit-flywheel" component={CreditFlywheel} />
      <Route path="/seller-onboarding" component={SellerOnboarding} />
      <Route path="/record-sale-ledger" component={FourStepLedger} />
      <Route path="/payment-reminders" component={PaymentReminders} />
      <Route path="/financial-fingerprint" component={FinancialFingerprint} />
      <Route path="/dynamic-credit-score" component={DynamicCreditScore} />
      <Route path="/loan-gateway" component={LoanGateway} />
      <Route path="/credit-batch-monitor" component={CreditBatchMonitor} />
      <Route path="/credit-ledger" component={CreditLedger} />
      <Route path="/demo-seller" component={DemoSellerSimple} />
      <Route path="/features" component={FeatureDemo} />
      <Route path="/feature-test" component={FeatureTest} />
      <Route path="/price-check" component={PriceCheck} />
      <Route path="/market-intelligence" component={MarketIntelligenceDashboard} />
      <Route path="/fatima-intelligence" component={MarketIntelligenceDashboard} />
      <Route path="/notifications" component={NotificationsSimple} />
      <Route path="/settings" component={Settings} />
      <Route path="/settings-simple" component={SettingsSimple} />
      <Route path="/disputes" component={Disputes} />
      <Route path="/ops-console" component={OpsConsole} />
      <Route path="/ops-test" component={OpsConsoleTest} />
      
      {/* ADMIN ROUTES - SECURED */}
      <Route path="/admin/login" component={AdminLogin} />
      
      {/* Admin dashboard routes with permission checking */}
      <Route path="/admin/analytics">{() => {
        const hasAdminAccess = user && (
          user.role === 'admin' || 
          user.permissions?.includes('superadmin_access')
        );
        if (!hasAdminAccess) {
          return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0-6v2m0-7a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-red-600 mb-2">Access Denied</h2>
                <p className="text-gray-600 mb-4">This area requires administrator permissions.</p>
              </div>
            </div>
          );
        }
        return <AnalyticsReportingAdminConsole />;
      }}</Route>

      <Route path="/admin/health">{() => {
        const hasAdminAccess = user && (
          user.role === 'admin' || 
          user.permissions?.includes('superadmin_access')
        );
        if (!hasAdminAccess) {
          return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0-6v2m0-7a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-red-600 mb-2">Access Denied</h2>
                <p className="text-gray-600 mb-4">This area requires administrator permissions.</p>
              </div>
            </div>
          );
        }
        return <UnifiedAdminDashboard />;
      }}</Route>

      <Route path="/admin/customers">{() => {
        const hasAdminAccess = user && (
          user.role === 'admin' || 
          user.permissions?.includes('superadmin_access')
        );
        if (!hasAdminAccess) {
          return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0-6v2m0-7a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-red-600 mb-2">Access Denied</h2>
                <p className="text-gray-600 mb-4">This area requires administrator permissions.</p>
              </div>
            </div>
          );
        }
        return <Customers />;
      }}</Route>

      <Route path="/admin/sellers">{() => {
        const hasAdminAccess = user && (
          user.role === 'admin' || 
          user.permissions?.includes('superadmin_access')
        );
        if (!hasAdminAccess) {
          return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0-6v2m0-7a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-red-600 mb-2">Access Denied</h2>
                <p className="text-gray-600 mb-4">This area requires administrator permissions.</p>
              </div>
            </div>
          );
        }
        return <AdminSellerRegistryConsole />;
      }}</Route>

      <Route path="/admin/subscriptions">{() => {
        const hasAdminAccess = user && (
          user.role === 'admin' || 
          user.permissions?.includes('superadmin_access')
        );
        if (!hasAdminAccess) {
          return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0-6v2m0-7a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-red-600 mb-2">Access Denied</h2>
                <p className="text-gray-600 mb-4">This area requires administrator permissions.</p>
              </div>
            </div>
          );
        }
        return <PaymentsSettlementsAdminConsole />;
      }}</Route>

      <Route path="/admin/settings">{() => {
        const hasAdminAccess = user && (
          user.role === 'admin' || 
          user.permissions?.includes('superadmin_access')
        );
        if (!hasAdminAccess) {
          return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0-6v2m0-7a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-red-600 mb-2">Access Denied</h2>
                <p className="text-gray-600 mb-4">This area requires administrator permissions.</p>
              </div>
            </div>
          );
        }
        return <FoundationGovernanceAdminConsole />;
      }}</Route>

      <Route path="/admin/api">{() => {
        const hasAdminAccess = user && (
          user.role === 'admin' || 
          user.permissions?.includes('superadmin_access')
        );
        if (!hasAdminAccess) {
          return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0-6v2m0-7a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-red-600 mb-2">Access Denied</h2>
                <p className="text-gray-600 mb-4">This area requires administrator permissions.</p>
              </div>
            </div>
          );
        }
        return <EnterpriseApiManagementConsole />;
      }}</Route>

      <Route path="/admin/security">{() => {
        const hasAdminAccess = user && (
          user.role === 'admin' || 
          user.permissions?.includes('superadmin_access')
        );
        if (!hasAdminAccess) {
          return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0-6v2m0-7a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-red-600 mb-2">Access Denied</h2>
                <p className="text-gray-600 mb-4">This area requires administrator permissions.</p>
              </div>
            </div>
          );
        }
        return <SecurityAuditAdmin />;
      }}</Route>

      <Route path="/admin/notifications">{() => {
        const hasAdminAccess = user && (
          user.role === 'admin' || 
          user.permissions?.includes('superadmin_access')
        );
        if (!hasAdminAccess) {
          return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0-6v2m0-7a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-red-600 mb-2">Access Denied</h2>
                <p className="text-gray-600 mb-4">This area requires administrator permissions.</p>
              </div>
            </div>
          );
        }
        return <MessagingCommunicationsAdmin />;
      }}</Route>

      {/* Main admin route */}
      <Route path="/admin">{() => {
        // Use unified admin check - either admin role or superadmin_access permission
        const hasAdminAccess = user && (
          user.role === 'admin' || 
          user.permissions?.includes('superadmin_access')
        );
        
        if (!hasAdminAccess) {
          return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0-6v2m0-7a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-red-600 mb-2">Access Denied</h2>
                <p className="text-gray-600 mb-4">This area requires administrator permissions.</p>
                <p className="text-sm text-gray-500">Contact system administrators if you believe this is an error.</p>
              </div>
            </div>
          );
        }
        return <UnifiedAdminDashboard />;
      }}</Route>
      {/* TODO: Remove these legacy duplicate admin routes in future cleanup */}
      <Route path="/price-check-hub" component={PriceCheckSimple} />
      <Route path="/mobile-money" component={MobileMoney} />
      <Route path="/mobile-money-payment" component={MobileMoneyPayment} />
      <Route path="/rewards" component={Gamification} />
      <Route path="/auctions" component={Auctions} />
      <Route path="/sellers" component={SellerDiscovery} />
      <Route path="/stand/:handle" component={SellerStand} />
      <Route path="/reviews" component={Reviews} />
      <Route path="/deliveries" component={DeliveriesPage} />
      <Route path="/courier-registration" component={CourierRegistration} />
      <Route path="/request-delivery" component={RequestDelivery} />
      <Route path="/financial-hub" component={FinancialHub} />
      
      {/* TEST ROUTES: Voice feature testing - temporarily available without auth */}
      <Route path="/add-product-test" component={AddProduct} />
      <Route path="/voice-test" component={VoiceTest} />
      
      {/* TRAINING ROUTES: Available to everyone */}
      <Route path="/tutorials" component={TutorialsPage} />
      <Route path="/support-advanced" component={SupportPage} />

      {user && user.role === 'seller' && (
        <>
          <Route path="/seller" component={SellerDashboard} /> {/* Main seller homepage */}
          <Route path="/seller-dashboard" component={SellerDashboard} /> {/* Legacy - redirects to /seller */}
          <Route path="/add-product" component={AddProduct} />
          <Route path="/credit-management" component={CreditManagement} />
          <Route path="/inventory" component={InventoryPage} />
          <Route path="/suppliers" component={SuppliersPage} />
          <Route path="/tutorials" component={TutorialsPage} />
          <Route path="/support-advanced" component={SupportPage} />
          <Route path="/seller-tiers" component={SellerTierManagement} />
          <Route path="/seller-reference-codes" component={SellerReferenceManagement} />
          <Route path="/seller-record-sale-enhanced" component={SellerRecordSaleEnhanced} />
          <Route path="/seller-promotions" component={SellerPromotionDashboard} />
          <Route path="/create-channel" component={Channels} />
          <Route path="/seller-receivables" component={SellerReceivables} />
          <Route path="/customers" component={Customers} />
          <Route path="/customer-detail/:id" component={CustomerDetail} />
        </>
      )}
      
      {user && user.role === 'buyer' && (
        <>
          {/* NEW: Unified Buyer Home - Primary Experience */}
          <Route path="/buyer-home" component={UnifiedBuyerHome} />
          
          {/* User Settings - Buyer profile and logout */}
          <Route path="/me" component={BuyerMoreSimple} />
          
          {/* Legacy buyer routes - preserved for existing functionality */}
          <Route path="/buyer-dashboard" component={BuyerDashboard} />
          <Route path="/credit-insights" component={CreditInsights} />
          <Route path="/my-credit" component={BuyerCreditDashboard} />
          <Route path="/reference-codes" component={ReferenceCodesPage} />
          <Route path="/my-activities" component={MyActivitiesPage} />
          <Route path="/search" component={SearchResults} />
          <Route path="/alerts" component={BuyerAlertsSimple} />
          <Route path="/shop" component={SellerDiscovery} />
          <Route path="/tutorials" component={TutorialsPage} />
          <Route path="/support-advanced" component={SupportPage} />
        </>
      )}
      
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const [location] = useLocation();
  const isOpsPage = location.startsWith('/ops');
  const isEnterprisePage = location.startsWith('/enterprise');
  const isApiManagementPage = location.startsWith('/api-management');
  const isVisualFeed = location === '/visual-feed' || location.startsWith('/visual-feed');
  const isAdminPage = location.startsWith('/admin');
  const { user } = useAuth();
  
  // Check if user explicitly logged out - if so, avoid ALL redirect providers
  const hasUserLoggedOut = localStorage.getItem('userLoggedOut') === 'true' || sessionStorage.getItem('userLoggedOut') === 'true';
  
  if (hasUserLoggedOut) {
    console.log('🔥 LOGOUT GUARD: User logged out - showing login');
    return (
      <>
        <ThemeToggle />
        <Switch>
          <Route path="/signup" component={Signup} />
          <Route component={Login} />
        </Switch>
        <Toaster />
      </>
    );
  }
  
  // Removed the needsOnboarding interceptor logic - onboarding is now handled via routing

  return (
    <UXEnhancementProvider>
      <OfflineIndicator />
      <OfflineAutoSync />
      <ThemeToggle />
      <Router />
      {!isOpsPage && !isVisualFeed && !isEnterprisePage && !isApiManagementPage && !isAdminPage && <BottomNavigation />}
      <Toaster />
      
    </UXEnhancementProvider>
  );
}

// Error boundary to catch any remaining React errors
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.log('🔧 React Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.children; // Continue rendering normally
    }
    return this.props.children;
  }
}

function App() {
  // Initialize V2 unified design feature flag system on app startup
  React.useEffect(() => {
    initializeV2Flags();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <UnifiedProgressProvider>
          <TooltipProvider>
            <ErrorBoundary>
              <div className="min-h-screen bg-background text-foreground">
                <AppContent />
              </div>
            </ErrorBoundary>
          </TooltipProvider>
        </UnifiedProgressProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
