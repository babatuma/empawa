/**
 * ENTERPRISE SAVED VIEWS & BOOKMARKED QUERIES SERVICE
 * Strategic Focus: Enable BoG, Government, and Cooperative users to save and quickly access their favorite dashboard configurations
 * Jobs-to-be-Done:
 * - BoG Officials: Save inflation monitoring views for weekly policy meetings
 * - Government Analysts: Bookmark food security regional comparisons for rapid assessment
 * - Cooperative Leaders: Quick access to member price discovery configurations
 */

import { enterpriseAuditLogger } from './auditLogger';

export enum SavedViewType {
  // Dashboard Configurations
  DASHBOARD_CONFIG = 'dashboard_config',
  FILTER_PRESET = 'filter_preset',
  
  // Specific Query Types
  PRICE_MONITORING = 'price_monitoring',
  REGIONAL_COMPARISON = 'regional_comparison',
  INFLATION_TRACKING = 'inflation_tracking',
  FOOD_SECURITY_VIEW = 'food_security_view',
  MARKET_OPPORTUNITY = 'market_opportunity',
  
  // Advanced Analytics Views
  CUSTOM_REPORT_CONFIG = 'custom_report_config',
  ALERT_CONFIGURATION = 'alert_configuration'
}

export interface DashboardFilters {
  regions?: string[];
  products?: string[];
  timeframe?: string;
  priceRange?: {
    min?: number;
    max?: number;
  };
  dataSource?: string[];
  confidentialityLevel?: string;
}

export interface SavedViewConfig {
  id: string;
  userId: string;
  organizationId: string;
  name: string;
  description?: string;
  type: SavedViewType;
  
  // Dashboard Configuration
  filters: DashboardFilters;
  chartConfigurations?: {
    chartType: string;
    metrics: string[];
    visualization: string;
  }[];
  
  // Query Parameters
  queryParameters?: {
    endpoint: string;
    method: string;
    params: Record<string, any>;
    headers?: Record<string, string>;
  };
  
  // Metadata
  isDefault: boolean;
  isShared: boolean;
  sharedWith?: string[]; // User IDs or organization IDs
  tags?: string[];
  
  // Usage tracking
  lastUsed: string;
  usageCount: number;
  
  createdAt: string;
  updatedAt: string;
}

export interface QuickAccessBookmark {
  id: string;
  savedViewId: string;
  userId: string;
  organizationId: string;
  displayName: string;
  iconType: string;
  position: number;
  isActive: boolean;
  createdAt: string;
}

/**
 * Enterprise saved views and bookmarked queries service
 * Focused on enhancing daily workflows for price intelligence users
 */
export class SavedViewsService {
  private static instance: SavedViewsService;
  private savedViews: Map<string, SavedViewConfig> = new Map();
  private bookmarks: Map<string, QuickAccessBookmark> = new Map();
  
  public static getInstance(): SavedViewsService {
    if (!SavedViewsService.instance) {
      SavedViewsService.instance = new SavedViewsService();
      SavedViewsService.instance.initializeDefaultViews();
    }
    return SavedViewsService.instance;
  }

  /**
   * Initialize default views for different user types
   */
  private initializeDefaultViews(): void {
    // BoG Default Views
    this.createDefaultView({
      id: 'bog-inflation-monitor',
      userId: 'system',
      organizationId: 'bog-001',
      name: 'Inflation Monitoring Dashboard',
      description: 'Weekly inflation tracking for monetary policy committee',
      type: SavedViewType.INFLATION_TRACKING,
      filters: {
        regions: ['all'],
        products: ['rice', 'maize', 'cassava', 'tomatoes', 'onions'],
        timeframe: '30d',
        dataSource: ['empawa_intelligence', 'gss_official']
      },
      chartConfigurations: [
        {
          chartType: 'line',
          metrics: ['inflation_rate', 'price_volatility'],
          visualization: 'time_series'
        },
        {
          chartType: 'bar',
          metrics: ['regional_disparity'],
          visualization: 'comparative'
        }
      ],
      isDefault: true,
      isShared: true,
      sharedWith: ['bog-001'],
      tags: ['inflation', 'policy', 'monitoring']
    });

    // Government Food Security View
    this.createDefaultView({
      id: 'gov-food-security',
      userId: 'system',
      organizationId: 'mofa-001',
      name: 'Food Security Assessment',
      description: 'Regional food security status for cabinet briefings',
      type: SavedViewType.FOOD_SECURITY_VIEW,
      filters: {
        regions: ['northern', 'upper-east', 'upper-west'],
        products: ['rice', 'maize', 'millet', 'sorghum'],
        timeframe: '7d',
        dataSource: ['empawa_intelligence', 'wfp_data']
      },
      chartConfigurations: [
        {
          chartType: 'heatmap',
          metrics: ['availability_risk', 'price_accessibility'],
          visualization: 'regional_map'
        }
      ],
      isDefault: true,
      isShared: true,
      sharedWith: ['mofa-001', 'mof-001'],
      tags: ['food_security', 'assessment', 'regional']
    });

    // Agricultural Cooperative Price Discovery
    this.createDefaultView({
      id: 'coop-price-discovery',
      userId: 'system',
      organizationId: 'agric-coop-001',
      name: 'Member Price Discovery',
      description: 'Current market opportunities for cooperative members',
      type: SavedViewType.MARKET_OPPORTUNITY,
      filters: {
        regions: ['greater-accra', 'ashanti', 'central'],
        products: ['maize', 'cassava', 'plantain'],
        timeframe: '1d',
        dataSource: ['empawa_intelligence']
      },
      chartConfigurations: [
        {
          chartType: 'table',
          metrics: ['current_price', 'price_change', 'arbitrage_opportunity'],
          visualization: 'opportunity_matrix'
        }
      ],
      isDefault: true,
      isShared: true,
      sharedWith: ['agric-coop-001'],
      tags: ['price_discovery', 'opportunities', 'members']
    });

    console.log('📊 Default enterprise saved views initialized');
  }

  /**
   * Create a new saved view
   */
  async createSavedView(config: Omit<SavedViewConfig, 'id' | 'createdAt' | 'updatedAt' | 'usageCount' | 'lastUsed'>): Promise<SavedViewConfig> {
    const viewId = `view_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const savedView: SavedViewConfig = {
      ...config,
      id: viewId,
      usageCount: 0,
      lastUsed: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.savedViews.set(viewId, savedView);

    // Audit log the view creation
    await enterpriseAuditLogger.logDataAccess({
      organizationId: config.organizationId,
      userId: config.userId,
      dataType: 'saved_view_created',
      query: JSON.stringify({ viewType: config.type, filters: config.filters }),
      resultCount: 1,
      ipAddress: 'server',
      complianceRequired: false,
      details: {
        viewId,
        viewName: config.name,
        viewType: config.type,
        isShared: config.isShared,
        isDefault: config.isDefault
      }
    });

    return savedView;
  }

  /**
   * Get saved views for user/organization
   */
  async getSavedViews(
    userId: string, 
    organizationId: string,
    filters?: {
      type?: SavedViewType;
      tags?: string[];
      includeShared?: boolean;
    }
  ): Promise<SavedViewConfig[]> {
    let views = Array.from(this.savedViews.values());

    // Filter by user ownership or shared access
    views = views.filter(view => {
      const isOwner = view.userId === userId;
      const isOrgShared = view.isShared && view.sharedWith?.includes(organizationId);
      const isUserShared = view.isShared && view.sharedWith?.includes(userId);
      
      return isOwner || isOrgShared || isUserShared;
    });

    // Apply additional filters
    if (filters) {
      if (filters.type) {
        views = views.filter(view => view.type === filters.type);
      }
      if (filters.tags && filters.tags.length > 0) {
        views = views.filter(view => 
          view.tags?.some(tag => filters.tags?.includes(tag))
        );
      }
    }

    // Sort by usage frequency and recency
    views.sort((a, b) => {
      if (a.isDefault !== b.isDefault) {
        return a.isDefault ? -1 : 1; // Default views first
      }
      
      const aScore = a.usageCount * 0.7 + (Date.now() - new Date(a.lastUsed).getTime()) * -0.3;
      const bScore = b.usageCount * 0.7 + (Date.now() - new Date(b.lastUsed).getTime()) * -0.3;
      
      return bScore - aScore; // Higher score first
    });

    return views;
  }

  /**
   * Get specific saved view by ID
   */
  async getSavedView(viewId: string, userId: string, organizationId: string): Promise<SavedViewConfig | null> {
    const view = this.savedViews.get(viewId);
    
    if (!view) {
      return null;
    }

    // Check access permissions
    const hasAccess = view.userId === userId || 
                     (view.isShared && view.sharedWith?.includes(organizationId)) ||
                     (view.isShared && view.sharedWith?.includes(userId));
    
    if (!hasAccess) {
      throw new Error('Access denied: Insufficient permissions to view this saved configuration');
    }

    // Update usage tracking
    view.usageCount += 1;
    view.lastUsed = new Date().toISOString();
    this.savedViews.set(viewId, view);

    return view;
  }

  /**
   * Update saved view
   */
  async updateSavedView(
    viewId: string, 
    userId: string, 
    organizationId: string,
    updates: Partial<SavedViewConfig>
  ): Promise<SavedViewConfig> {
    const existingView = await this.getSavedView(viewId, userId, organizationId);
    
    if (!existingView) {
      throw new Error('Saved view not found or access denied');
    }

    // Only owner can modify (except usage tracking)
    if (existingView.userId !== userId) {
      throw new Error('Only the view owner can modify this configuration');
    }

    const updatedView: SavedViewConfig = {
      ...existingView,
      ...updates,
      id: viewId, // Preserve ID
      userId: existingView.userId, // Preserve ownership
      updatedAt: new Date().toISOString()
    };

    this.savedViews.set(viewId, updatedView);

    // Audit log the update
    await enterpriseAuditLogger.logDataAccess({
      organizationId,
      userId,
      dataType: 'saved_view_updated',
      query: JSON.stringify(updates),
      resultCount: 1,
      ipAddress: 'server',
      complianceRequired: false,
      details: {
        viewId,
        viewName: updatedView.name,
        updatedFields: Object.keys(updates)
      }
    });

    return updatedView;
  }

  /**
   * Delete saved view
   */
  async deleteSavedView(viewId: string, userId: string, organizationId: string): Promise<boolean> {
    const view = await this.getSavedView(viewId, userId, organizationId);
    
    if (!view) {
      return false;
    }

    // Only owner can delete
    if (view.userId !== userId) {
      throw new Error('Only the view owner can delete this configuration');
    }

    // Cannot delete default views
    if (view.isDefault) {
      throw new Error('Default views cannot be deleted');
    }

    this.savedViews.delete(viewId);

    // Also remove associated bookmarks
    const bookmarksToDelete = Array.from(this.bookmarks.values())
      .filter(bookmark => bookmark.savedViewId === viewId);
    
    bookmarksToDelete.forEach(bookmark => {
      this.bookmarks.delete(bookmark.id);
    });

    // Audit log the deletion
    await enterpriseAuditLogger.logDataAccess({
      organizationId,
      userId,
      dataType: 'saved_view_deleted',
      query: JSON.stringify({ viewId, viewName: view.name }),
      resultCount: 1,
      ipAddress: 'server',
      complianceRequired: false,
      details: {
        viewId,
        viewName: view.name,
        viewType: view.type
      }
    });

    return true;
  }

  /**
   * Create quick access bookmark
   */
  async createBookmark(
    savedViewId: string,
    userId: string,
    organizationId: string,
    displayName: string,
    iconType: string = 'bookmark'
  ): Promise<QuickAccessBookmark> {
    // Verify the saved view exists and user has access
    const savedView = await this.getSavedView(savedViewId, userId, organizationId);
    if (!savedView) {
      throw new Error('Cannot bookmark: Saved view not found or access denied');
    }

    const bookmarkId = `bookmark_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    
    // Get next position
    const userBookmarks = Array.from(this.bookmarks.values())
      .filter(b => b.userId === userId && b.organizationId === organizationId);
    const nextPosition = Math.max(...userBookmarks.map(b => b.position), 0) + 1;

    const bookmark: QuickAccessBookmark = {
      id: bookmarkId,
      savedViewId,
      userId,
      organizationId,
      displayName,
      iconType,
      position: nextPosition,
      isActive: true,
      createdAt: new Date().toISOString()
    };

    this.bookmarks.set(bookmarkId, bookmark);
    return bookmark;
  }

  /**
   * Get user's bookmarks
   */
  async getBookmarks(userId: string, organizationId: string): Promise<QuickAccessBookmark[]> {
    const userBookmarks = Array.from(this.bookmarks.values())
      .filter(bookmark => 
        bookmark.userId === userId && 
        bookmark.organizationId === organizationId &&
        bookmark.isActive
      );

    // Sort by position
    userBookmarks.sort((a, b) => a.position - b.position);

    return userBookmarks;
  }

  /**
   * Helper method for default view creation
   */
  private createDefaultView(config: Omit<SavedViewConfig, 'usageCount' | 'lastUsed' | 'createdAt' | 'updatedAt'>): void {
    const defaultView: SavedViewConfig = {
      ...config,
      usageCount: 0,
      lastUsed: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.savedViews.set(config.id, defaultView);
  }

  /**
   * Get usage analytics for saved views (for organization admins)
   */
  async getViewAnalytics(organizationId: string): Promise<{
    totalViews: number;
    mostUsedViews: Array<{name: string; usageCount: number; type: SavedViewType}>;
    viewTypeDistribution: Record<SavedViewType, number>;
    averageViewsPerUser: number;
  }> {
    const orgViews = Array.from(this.savedViews.values())
      .filter(view => 
        view.organizationId === organizationId || 
        (view.isShared && view.sharedWith?.includes(organizationId))
      );

    const mostUsedViews = orgViews
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, 5)
      .map(view => ({
        name: view.name,
        usageCount: view.usageCount,
        type: view.type
      }));

    const viewTypeDistribution = orgViews.reduce((acc, view) => {
      acc[view.type] = (acc[view.type] || 0) + 1;
      return acc;
    }, {} as Record<SavedViewType, number>);

    const uniqueUsers = new Set(orgViews.map(view => view.userId)).size;

    return {
      totalViews: orgViews.length,
      mostUsedViews,
      viewTypeDistribution,
      averageViewsPerUser: uniqueUsers > 0 ? orgViews.length / uniqueUsers : 0
    };
  }
}

// Export singleton instance
export const savedViewsService = SavedViewsService.getInstance();