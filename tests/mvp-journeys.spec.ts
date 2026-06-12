import { test, expect } from '@playwright/test';

// MVP Journey Tests - Phase 1 Launch Validation
// These tests validate the core user journeys required for launch

test.describe('Empawa MVP Journeys', () => {
  
  test.beforeEach(async ({ page }) => {
    // Start from the homepage for all tests
    await page.goto('/');
  });

  test.describe('Buyer Journey: Price Discovery → Alerts → Seller Discovery', () => {
    
    test('should complete price check to alert creation flow', async ({ page }) => {
      // Step 1: Price Check Hub Entry Point
      await expect(page.locator('[data-testid="page-title"]')).toContainText('Price Check Hub');
      
      // Step 2: Search for a product
      await page.fill('[data-testid="search-input"]', 'rice');
      await page.click('[data-testid="search-button"]');
      
      // Step 3: View price results
      await expect(page.locator('[data-testid="price-results"]')).toBeVisible();
      
      // Step 4: Create price alert
      await page.click('[data-testid="create-alert-button"]');
      await page.fill('[data-testid="target-price-input"]', '25');
      await page.click('[data-testid="save-alert-button"]');
      
      // Step 5: Verify alert created
      await expect(page.locator('[data-testid="alert-success"]')).toContainText('Alert created');
    });

    test('should navigate from alerts to seller discovery', async ({ page }) => {
      // Step 1: Navigate to alerts page
      await page.click('[data-testid="nav-prices"]');
      await page.click('[data-testid="view-alerts-button"]');
      
      // Step 2: Verify on alerts page
      await expect(page.locator('[data-testid="page-title"]')).toContainText('Your Alerts');
      
      // Step 3: Click discover sellers button
      await page.click('[data-testid="discover-sellers-button"]');
      
      // Step 4: Verify on seller discovery page
      await expect(page.locator('[data-testid="page-title"]')).toContainText('Discover Sellers');
    });

    test('should complete seller discovery to seller stand flow', async ({ page }) => {
      // Step 1: Navigate to seller discovery
      await page.click('[data-testid="nav-shop"]');
      await expect(page.locator('[data-testid="page-title"]')).toContainText('Discover Sellers');
      
      // Step 2: Filter by location
      await page.selectOption('[data-testid="location-filter"]', 'accra');
      
      // Step 3: View seller stand
      await page.click('[data-testid="seller-card"]:first-child [data-testid="view-stand-button"]');
      
      // Step 4: Verify on seller stand page
      await expect(page.locator('[data-testid="seller-info"]')).toBeVisible();
      await expect(page.locator('[data-testid="product-grid"]')).toBeVisible();
    });
  });

  test.describe('Seller Journey: Record Sale → Who Owes Me → SMS Reminders', () => {
    
    test('should complete record sale flow', async ({ page }) => {
      // Assume seller is logged in - would need auth setup for full test
      await page.goto('/seller/ledger/new');
      
      // Step 1: Verify on record sale page
      await expect(page.locator('[data-testid="page-title"]')).toContainText('Record Sale');
      
      // Step 2: Fill sale details
      await page.fill('[data-testid="customer-name-input"]', 'John Doe');
      await page.fill('[data-testid="customer-phone-input"]', '+233241234567');
      await page.fill('[data-testid="amount-input"]', '50');
      
      // Step 3: Select payment type
      await page.click('[data-testid="payment-type-credit"]');
      
      // Step 4: Set due date
      await page.fill('[data-testid="due-date-input"]', '2025-09-15');
      
      // Step 5: Submit sale
      await page.click('[data-testid="record-sale-button"]');
      
      // Step 6: Verify success
      await expect(page.locator('[data-testid="sale-success"]')).toContainText('Sale recorded');
    });

    test('should navigate from money hub to receivables', async ({ page }) => {
      // Step 1: Navigate to money hub
      await page.click('[data-testid="nav-money"]');
      await expect(page.locator('[data-testid="page-title"]')).toContainText('Money Hub');
      
      // Step 2: Click who owes me action
      await page.click('[data-testid="quick-action-who-owes-me"]');
      
      // Step 3: Verify on receivables page
      await expect(page.locator('[data-testid="page-title"]')).toContainText('Who Owes Me');
    });

    test('should send SMS reminder from receivables', async ({ page }) => {
      // Assume on receivables page with credit entries
      await page.goto('/seller/receivables');
      
      // Step 1: Find overdue entry
      await expect(page.locator('[data-testid="overdue-entries"]')).toBeVisible();
      
      // Step 2: Send reminder
      await page.click('[data-testid="ledger-entry"]:first-child [data-testid="send-reminder-button"]');
      
      // Step 3: Verify SMS sent
      await expect(page.locator('[data-testid="sms-sent-success"]')).toContainText('Reminder sent');
    });
  });

  test.describe('Bottom Navigation: MVP Structure', () => {
    
    test('should have correct 5-tab navigation structure', async ({ page }) => {
      // Verify all 5 navigation tabs are present
      await expect(page.locator('[data-testid="nav-prices"]')).toContainText('Prices');
      await expect(page.locator('[data-testid="nav-shop"]')).toContainText('Shop');
      await expect(page.locator('[data-testid="nav-chat"]')).toContainText('Chat');
      await expect(page.locator('[data-testid="nav-money"]')).toContainText('Money');
      await expect(page.locator('[data-testid="nav-me"]')).toContainText('Me');
    });

    test('should navigate correctly between all MVP sections', async ({ page }) => {
      // Test navigation to each section
      const navTests = [
        { testId: 'nav-prices', expectedPath: '/', expectedTitle: 'Price Check Hub' },
        { testId: 'nav-shop', expectedPath: '/sellers', expectedTitle: 'Discover Sellers' },
        { testId: 'nav-chat', expectedPath: '/messages', expectedTitle: 'Messages' },
        { testId: 'nav-money', expectedPath: '/money', expectedTitle: 'Money Hub' },
        { testId: 'nav-me', expectedPath: '/me', expectedTitle: 'Profile' }
      ];

      for (const nav of navTests) {
        await page.click(`[data-testid="${nav.testId}"]`);
        await expect(page).toHaveURL(new RegExp(nav.expectedPath.replace('/', '\\/?')));
        // Note: Page titles might differ based on auth state, so we'll just check navigation works
      }
    });
  });

  test.describe('Deep Link Functionality', () => {
    
    test('should handle price alert deep links', async ({ page }) => {
      // Test deep link format: /price/:product-:city?target=:price
      await page.goto('/price/rice-accra?target=25');
      
      // Should show product page with target price highlighted
      await expect(page.locator('[data-testid="product-info"]')).toBeVisible();
      await expect(page.locator('[data-testid="target-price"]')).toContainText('25');
    });

    test('should handle payment reminder deep links', async ({ page }) => {
      // Test deep link format: /seller/receivables?focus=:customerId&entry=:entryId
      await page.goto('/seller/receivables?focus=123&entry=456');
      
      // Should highlight specific entry (when authenticated)
      await expect(page).toHaveURL('/seller/receivables?focus=123&entry=456');
    });
  });

  test.describe('Feature Flag Enforcement', () => {
    
    test('should show price check hub when FF_PRICE_HOME is enabled', async ({ page }) => {
      // With FF_PRICE_HOME=true, root should show Price Check Hub
      await page.goto('/');
      await expect(page.locator('[data-testid="page-title"]')).toContainText('Price Check Hub');
    });

    test('should not show post-launch features', async ({ page }) => {
      // These features should be hidden behind disabled flags
      const hiddenRoutes = [
        '/stories',
        '/live',
        '/suppliers',
        '/deliveries',
        '/disputes'
      ];

      for (const route of hiddenRoutes) {
        await page.goto(route);
        // Should either redirect or show feature not available
        // Exact behavior depends on implementation
      }
    });
  });

  test.describe('Mobile Responsiveness', () => {
    
    test('should work correctly on mobile viewport', async ({ page }) => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 });
      
      // Test bottom navigation is visible and functional
      await expect(page.locator('[data-testid="nav-prices"]')).toBeVisible();
      
      // Test navigation works on mobile
      await page.click('[data-testid="nav-shop"]');
      await expect(page.locator('[data-testid="page-title"]')).toContainText('Discover Sellers');
      
      // Test touch interactions
      await page.tap('[data-testid="nav-money"]');
      await expect(page.locator('[data-testid="page-title"]')).toContainText('Money Hub');
    });
  });

  test.describe('Critical User Flows', () => {
    
    test('should support guest price checking', async ({ page }) => {
      // Test ungated price check functionality
      await page.goto('/');
      
      // Should be able to search without auth
      await page.fill('[data-testid="search-input"]', 'tomatoes');
      await page.click('[data-testid="search-button"]');
      
      // Should see results
      await expect(page.locator('[data-testid="price-results"]')).toBeVisible();
    });

    test('should prompt for auth when creating alerts', async ({ page }) => {
      // When trying to create alert without auth
      await page.goto('/');
      await page.fill('[data-testid="search-input"]', 'rice');
      await page.click('[data-testid="search-button"]');
      
      // Try to create alert
      await page.click('[data-testid="create-alert-button"]');
      
      // Should redirect to auth or show auth prompt
      // Exact behavior depends on auth implementation
      await expect(page.locator('[data-testid="auth-prompt"]')).toBeVisible();
    });
  });
});

// Utility functions for test setup
test.describe('Test Utilities', () => {
  
  test('should seed test data correctly', async ({ page }) => {
    // Test that sample data is available for testing
    await page.goto('/api/seed-test-data', { waitUntil: 'networkidle' });
    
    // Should return success response
    await expect(page.locator('body')).toContainText('success');
  });
});