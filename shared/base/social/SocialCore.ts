// Social Core - Social commerce engine for Empawa
export interface SocialConfig {
  // Social Commerce Features
  enableSocialFeeds: boolean;
  enableStoriesAndChannels: boolean;
  enableLiveAuctions: boolean;
  enableGroupBuying: boolean;
  
  // Engagement Features
  enableLikesAndShares: boolean;
  enableComments: boolean;
  enableFollowSystem: boolean;
  enableReviews: boolean;
  
  // Trust & Safety
  enableContentModeration: boolean;
  enableReportingSystem: boolean;
  enableUserVerification: boolean;
  enableTrustBadges: boolean;
  
  // Gamification
  enableSocialRewards: boolean;
  enableInfluencerProgram: boolean;
  enableCommunityMilestones: boolean;
  enableSocialChallenges: boolean;
  
  // Ghana-specific Features
  enableAmbassadorNetwork: boolean;
  enableCommunityGroups: boolean;
  enableMarketCoordination: boolean;
  enableCulturalEvents: boolean;
  
  // Privacy & Control
  enablePrivacySettings: boolean;
  enableBlockingSystem: boolean;
  enableContentFiltering: boolean;
  enableAgeGating: boolean;
  
  // Business Features
  enableSellerPromotions: boolean;
  enableBrandPartnerships: boolean;
  enableSponsoredContent: boolean;
  enableAnalytics: boolean;
}

export interface SocialPost {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  userBadges: string[];
  
  // Content
  content: {
    text?: string;
    media: {
      type: 'image' | 'video' | 'carousel';
      url: string;
      thumbnail?: string;
      caption?: string;
    }[];
    products?: {
      id: string;
      name: string;
      price: number;
      currency: string;
      image?: string;
    }[];
    location?: {
      name: string;
      coordinates?: [number, number];
    };
    tags?: string[];
    mentions?: string[]; // User IDs mentioned
  };
  
  // Post Type
  type: 'regular' | 'story' | 'channel' | 'auction' | 'promotion' | 'event';
  category: 'product' | 'market_update' | 'social' | 'educational' | 'promotional';
  
  // Engagement
  engagement: {
    likes: number;
    shares: number;
    comments: number;
    saves: number;
    views: number;
    clicks: number; // Product clicks
  };
  
  // Visibility & Distribution
  visibility: 'public' | 'followers' | 'friends' | 'private';
  targetAudience?: {
    location?: string[];
    ageRange?: [number, number];
    interests?: string[];
  };
  
  // Business Features
  isSponsored: boolean;
  sponsorInfo?: {
    brandId: string;
    brandName: string;
    campaignId: string;
  };
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  expiresAt?: Date; // For stories and time-limited content
  isActive: boolean;
  moderationStatus: 'pending' | 'approved' | 'rejected' | 'flagged';
}

export interface SocialUser {
  id: string;
  username: string;
  displayName: string;
  avatar?: string;
  bio?: string;
  location?: string;
  
  // Social Stats
  stats: {
    followers: number;
    following: number;
    posts: number;
    likes: number;
    shares: number;
  };
  
  // Trust & Verification
  isVerified: boolean;
  trustScore: number;
  badges: string[];
  verificationLevel: 'none' | 'phone' | 'ghana_card' | 'business' | 'ambassador';
  
  // Seller Features (if applicable)
  sellerInfo?: {
    shopName: string;
    categories: string[];
    rating: number;
    totalSales: number;
    responseTime: number; // minutes
    isActive: boolean;
  };
  
  // Preferences
  preferences: {
    language: string;
    contentFilter: 'none' | 'mild' | 'strict';
    notifications: Record<string, boolean>;
    privacy: {
      showPhoneNumber: boolean;
      showLocation: boolean;
      allowMessages: 'everyone' | 'followers' | 'none';
    };
  };
  
  joinedAt: Date;
  lastActiveAt: Date;
}

export interface SocialInteraction {
  id: string;
  userId: string;
  targetType: 'post' | 'user' | 'product' | 'comment';
  targetId: string;
  interactionType: 'like' | 'share' | 'comment' | 'follow' | 'save' | 'view' | 'report';
  
  // Additional data for specific interactions
  data?: {
    commentText?: string;
    shareMessage?: string;
    reportReason?: string;
  };
  
  timestamp: Date;
  isActive: boolean;
}

export interface SocialFeed {
  id: string;
  userId: string; // Feed owner
  type: 'home' | 'discovery' | 'following' | 'local' | 'trending';
  
  posts: {
    postId: string;
    score: number; // Relevance/ranking score
    reason: string; // Why this post is in the feed
  }[];
  
  lastUpdated: Date;
  settings: {
    includeFollowing: boolean;
    includeLocal: boolean;
    includePromoted: boolean;
    categories: string[];
  };
}

export interface Community {
  id: string;
  name: string;
  description: string;
  type: 'market' | 'location' | 'interest' | 'seller_group';
  
  // Membership
  memberCount: number;
  privacy: 'public' | 'private' | 'invite_only';
  
  // Management
  admins: string[];
  moderators: string[];
  rules: string[];
  
  // Content
  allowedContentTypes: ('text' | 'image' | 'video' | 'product' | 'event')[];
  enableDiscussions: boolean;
  enableMarketplace: boolean;
  
  // Location-based (Ghana communities)
  location?: {
    region: string;
    city: string;
    market?: string;
    coordinates?: [number, number];
  };
  
  createdAt: Date;
  isActive: boolean;
}

export interface SocialState {
  currentUser: SocialUser | null;
  posts: Map<string, SocialPost>;
  users: Map<string, SocialUser>;
  interactions: Map<string, SocialInteraction[]>; // targetId -> interactions
  feeds: Map<string, SocialFeed>;
  communities: Community[];
  
  // User's personal data
  following: Set<string>;
  followers: Set<string>;
  blockedUsers: Set<string>;
  savedPosts: Set<string>;
  
  // Feed cache
  homeFeed: string[]; // Post IDs
  discoveryFeed: string[];
  
  // Notification state
  unreadNotifications: number;
}

export class SocialCore {
  private config: SocialConfig;
  private state: SocialState = {
    currentUser: null,
    posts: new Map(),
    users: new Map(),
    interactions: new Map(),
    feeds: new Map(),
    communities: [],
    following: new Set(),
    followers: new Set(),
    blockedUsers: new Set(),
    savedPosts: new Set(),
    homeFeed: [],
    discoveryFeed: [],
    unreadNotifications: 0
  };

  constructor(config: SocialConfig) {
    this.config = config;
  }

  // User Management
  setCurrentUser(user: SocialUser): void {
    this.state.currentUser = user;
    this.state.users.set(user.id, user);
    this.loadUserSocialData(user.id);
  }

  async followUser(userId: string): Promise<{ success: boolean; errors: string[] }> {
    const errors: string[] = [];
    
    if (!this.config.enableFollowSystem) {
      errors.push('Follow system not enabled');
      return { success: false, errors };
    }

    if (!this.state.currentUser) {
      errors.push('User not authenticated');
      return { success: false, errors };
    }

    if (userId === this.state.currentUser.id) {
      errors.push('Cannot follow yourself');
      return { success: false, errors };
    }

    if (this.state.blockedUsers.has(userId)) {
      errors.push('User is blocked');
      return { success: false, errors };
    }

    if (this.state.following.has(userId)) {
      errors.push('Already following this user');
      return { success: false, errors };
    }

    // Add follow relationship
    this.state.following.add(userId);
    
    // Create interaction record
    await this.recordInteraction({
      userId: this.state.currentUser.id,
      targetType: 'user',
      targetId: userId,
      interactionType: 'follow'
    });

    // Update user stats
    if (this.state.currentUser) {
      this.state.currentUser.stats.following++;
    }

    const targetUser = this.state.users.get(userId);
    if (targetUser) {
      targetUser.stats.followers++;
    }

    return { success: true, errors: [] };
  }

  async unfollowUser(userId: string): Promise<boolean> {
    if (this.state.following.has(userId)) {
      this.state.following.delete(userId);
      
      // Update stats
      if (this.state.currentUser) {
        this.state.currentUser.stats.following--;
      }
      
      const targetUser = this.state.users.get(userId);
      if (targetUser) {
        targetUser.stats.followers--;
      }
      
      return true;
    }
    return false;
  }

  // Content Creation
  async createPost(postData: {
    content: SocialPost['content'];
    type?: SocialPost['type'];
    category?: SocialPost['category'];
    visibility?: SocialPost['visibility'];
    targetAudience?: SocialPost['targetAudience'];
    expiresAt?: Date;
  }): Promise<{ success: boolean; postId?: string; errors: string[] }> {
    const errors: string[] = [];
    
    if (!this.state.currentUser) {
      errors.push('User not authenticated');
      return { success: false, errors };
    }

    // Content validation
    if (!postData.content.text && (!postData.content.media || postData.content.media.length === 0)) {
      errors.push('Post must have text or media content');
    }

    if (postData.content.text && postData.content.text.length > 2000) {
      errors.push('Post text too long (max 2000 characters)');
    }

    if (errors.length > 0) {
      return { success: false, errors };
    }

    const post: SocialPost = {
      id: this.generatePostId(),
      userId: this.state.currentUser.id,
      userName: this.state.currentUser.displayName,
      userAvatar: this.state.currentUser.avatar,
      userBadges: this.state.currentUser.badges,
      content: postData.content,
      type: postData.type || 'regular',
      category: postData.category || 'social',
      engagement: {
        likes: 0,
        shares: 0,
        comments: 0,
        saves: 0,
        views: 0,
        clicks: 0
      },
      visibility: postData.visibility || 'public',
      targetAudience: postData.targetAudience,
      isSponsored: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      expiresAt: postData.expiresAt,
      isActive: true,
      moderationStatus: this.config.enableContentModeration ? 'pending' : 'approved'
    };

    this.state.posts.set(post.id, post);
    
    // Update user stats
    this.state.currentUser.stats.posts++;
    
    // Add to feeds if approved
    if (post.moderationStatus === 'approved') {
      await this.distributePotToFeeds(post);
    }

    return { success: true, postId: post.id, errors: [] };
  }

  // Content Interaction
  async likePost(postId: string): Promise<{ success: boolean; errors: string[] }> {
    const errors: string[] = [];
    
    if (!this.config.enableLikesAndShares) {
      errors.push('Likes not enabled');
      return { success: false, errors };
    }

    if (!this.state.currentUser) {
      errors.push('User not authenticated');
      return { success: false, errors };
    }

    const post = this.state.posts.get(postId);
    if (!post) {
      errors.push('Post not found');
      return { success: false, errors };
    }

    // Check if already liked
    const existingInteraction = await this.getUserInteraction(postId, 'like');
    if (existingInteraction) {
      errors.push('Post already liked');
      return { success: false, errors };
    }

    // Record like
    await this.recordInteraction({
      userId: this.state.currentUser.id,
      targetType: 'post',
      targetId: postId,
      interactionType: 'like'
    });

    // Update post engagement
    post.engagement.likes++;

    return { success: true, errors: [] };
  }

  async sharePost(postId: string, shareMessage?: string): Promise<{ success: boolean; sharePostId?: string; errors: string[] }> {
    const errors: string[] = [];
    
    if (!this.config.enableLikesAndShares) {
      errors.push('Shares not enabled');
      return { success: false, errors };
    }

    if (!this.state.currentUser) {
      errors.push('User not authenticated');
      return { success: false, errors };
    }

    const originalPost = this.state.posts.get(postId);
    if (!originalPost) {
      errors.push('Post not found');
      return { success: false, errors };
    }

    // Create share post
    const sharePost: SocialPost = {
      ...originalPost,
      id: this.generatePostId(),
      userId: this.state.currentUser.id,
      userName: this.state.currentUser.displayName,
      userAvatar: this.state.currentUser.avatar,
      userBadges: this.state.currentUser.badges,
      content: {
        ...originalPost.content,
        text: shareMessage || `Shared from @${originalPost.userName}`
      },
      engagement: {
        likes: 0,
        shares: 0,
        comments: 0,
        saves: 0,
        views: 0,
        clicks: 0
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.state.posts.set(sharePost.id, sharePost);

    // Record share interaction
    await this.recordInteraction({
      userId: this.state.currentUser.id,
      targetType: 'post',
      targetId: postId,
      interactionType: 'share',
      data: { shareMessage }
    });

    // Update original post engagement
    originalPost.engagement.shares++;

    return { success: true, sharePostId: sharePost.id, errors: [] };
  }

  // Feed Management
  async generateHomeFeed(userId: string, limit: number = 20): Promise<SocialPost[]> {
    const user = this.state.users.get(userId);
    if (!user) return [];

    const feedPosts: { post: SocialPost; score: number }[] = [];

    // Get posts from followed users
    for (const followedUserId of Array.from(this.state.following)) {
      const userPosts = this.getPostsByUser(followedUserId);
      for (const post of userPosts) {
        if (this.isPostRelevant(post, user)) {
          feedPosts.push({
            post,
            score: this.calculatePostScore(post, user, 'following')
          });
        }
      }
    }

    // Add trending posts
    const trendingPosts = this.getTrendingPosts();
    for (const post of trendingPosts) {
      if (this.isPostRelevant(post, user) && !feedPosts.find(fp => fp.post.id === post.id)) {
        feedPosts.push({
          post,
          score: this.calculatePostScore(post, user, 'trending')
        });
      }
    }

    // Add local posts (Ghana-specific)
    if (user.location && this.config.enableMarketCoordination) {
      const localPosts = this.getLocalPosts(user.location);
      for (const post of localPosts) {
        if (this.isPostRelevant(post, user) && !feedPosts.find(fp => fp.post.id === post.id)) {
          feedPosts.push({
            post,
            score: this.calculatePostScore(post, user, 'local')
          });
        }
      }
    }

    // Sort by score and return top posts
    const sortedPosts = feedPosts
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(fp => fp.post);

    this.state.homeFeed = sortedPosts.map(p => p.id);
    return sortedPosts;
  }

  // Community Management
  async createCommunity(communityData: {
    name: string;
    description: string;
    type: Community['type'];
    privacy: Community['privacy'];
    location?: Community['location'];
  }): Promise<{ success: boolean; communityId?: string; errors: string[] }> {
    const errors: string[] = [];
    
    if (!this.state.currentUser) {
      errors.push('User not authenticated');
      return { success: false, errors };
    }

    if (!this.config.enableCommunityGroups) {
      errors.push('Community groups not enabled');
      return { success: false, errors };
    }

    const community: Community = {
      id: this.generateCommunityId(),
      name: communityData.name,
      description: communityData.description,
      type: communityData.type,
      memberCount: 1,
      privacy: communityData.privacy,
      admins: [this.state.currentUser.id],
      moderators: [],
      rules: [],
      allowedContentTypes: ['text', 'image', 'product'],
      enableDiscussions: true,
      enableMarketplace: communityData.type === 'market',
      location: communityData.location,
      createdAt: new Date(),
      isActive: true
    };

    this.state.communities.push(community);
    
    return { success: true, communityId: community.id, errors: [] };
  }

  // Analytics & Insights
  getUserEngagementStats(userId: string, period: { start: Date; end: Date }): {
    posts: number;
    likes: number;
    shares: number;
    comments: number;
    followers: number;
    engagement_rate: number;
  } {
    const user = this.state.users.get(userId);
    if (!user) {
      return {
        posts: 0,
        likes: 0,
        shares: 0,
        comments: 0,
        followers: 0,
        engagement_rate: 0
      };
    }

    // In real implementation, filter by period
    return {
      posts: user.stats.posts,
      likes: user.stats.likes,
      shares: user.stats.shares,
      comments: 0, // Would calculate from interactions
      followers: user.stats.followers,
      engagement_rate: user.stats.posts > 0 ? 
        (user.stats.likes + user.stats.shares) / user.stats.posts : 0
    };
  }

  getPostAnalytics(postId: string): {
    views: number;
    likes: number;
    shares: number;
    comments: number;
    clicks: number;
    reach: number;
    engagement_rate: number;
  } | null {
    const post = this.state.posts.get(postId);
    if (!post) return null;

    const totalEngagement = post.engagement.likes + post.engagement.shares + post.engagement.comments;
    const engagementRate = post.engagement.views > 0 ? totalEngagement / post.engagement.views : 0;

    return {
      views: post.engagement.views,
      likes: post.engagement.likes,
      shares: post.engagement.shares,
      comments: post.engagement.comments,
      clicks: post.engagement.clicks,
      reach: post.engagement.views, // Simplified
      engagement_rate: engagementRate
    };
  }

  // Private helper methods
  private async loadUserSocialData(userId: string): Promise<void> {
    // In real implementation, load following, followers, etc. from database
  }

  private async recordInteraction(interaction: Omit<SocialInteraction, 'id' | 'timestamp' | 'isActive'>): Promise<void> {
    const newInteraction: SocialInteraction = {
      ...interaction,
      id: this.generateInteractionId(),
      timestamp: new Date(),
      isActive: true
    };

    const targetInteractions = this.state.interactions.get(interaction.targetId) || [];
    targetInteractions.push(newInteraction);
    this.state.interactions.set(interaction.targetId, targetInteractions);
  }

  private async getUserInteraction(targetId: string, interactionType: SocialInteraction['interactionType']): Promise<SocialInteraction | null> {
    if (!this.state.currentUser) return null;
    
    const targetInteractions = this.state.interactions.get(targetId) || [];
    return targetInteractions.find(i => 
      i.userId === this.state.currentUser!.id && 
      i.interactionType === interactionType &&
      i.isActive
    ) || null;
  }

  private async distributePotToFeeds(post: SocialPost): Promise<void> {
    // Distribute post to relevant feeds based on followers, location, etc.
    // In real implementation, this would update feed tables/caches
  }

  private getPostsByUser(userId: string): SocialPost[] {
    const userPosts: SocialPost[] = [];
    for (const [postId, post] of Array.from(this.state.posts.entries())) {
      if (post.userId === userId && post.isActive) {
        userPosts.push(post);
      }
    }
    return userPosts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  private getTrendingPosts(): SocialPost[] {
    const allPosts = Array.from(this.state.posts.values());
    return allPosts
      .filter(post => post.isActive && post.moderationStatus === 'approved')
      .sort((a, b) => {
        const aScore = a.engagement.likes + a.engagement.shares + a.engagement.comments;
        const bScore = b.engagement.likes + b.engagement.shares + b.engagement.comments;
        return bScore - aScore;
      })
      .slice(0, 10);
  }

  private getLocalPosts(location: string): SocialPost[] {
    const localPosts: SocialPost[] = [];
    for (const [postId, post] of Array.from(this.state.posts.entries())) {
      if (post.content.location?.name.toLowerCase().includes(location.toLowerCase()) && post.isActive) {
        localPosts.push(post);
      }
    }
    return localPosts;
  }

  private isPostRelevant(post: SocialPost, user: SocialUser): boolean {
    // Check if post is relevant to user based on interests, location, etc.
    if (post.visibility === 'private') return false;
    if (this.state.blockedUsers.has(post.userId)) return false;
    
    return true;
  }

  private calculatePostScore(post: SocialPost, user: SocialUser, source: 'following' | 'trending' | 'local'): number {
    let score = 0;
    
    // Base scores by source
    switch (source) {
      case 'following':
        score += 100;
        break;
      case 'trending':
        score += 50;
        break;
      case 'local':
        score += 75;
        break;
    }
    
    // Engagement boost
    const totalEngagement = post.engagement.likes + post.engagement.shares + post.engagement.comments;
    score += totalEngagement * 0.1;
    
    // Recency boost
    const hoursSincePosted = (Date.now() - post.createdAt.getTime()) / (1000 * 60 * 60);
    score += Math.max(0, 24 - hoursSincePosted) * 2;
    
    return score;
  }

  // ID generators
  private generatePostId(): string {
    return 'post_' + Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  private generateInteractionId(): string {
    return 'int_' + Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  private generateCommunityId(): string {
    return 'comm_' + Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  // Getters
  getCurrentUser(): SocialUser | null {
    return this.state.currentUser;
  }

  getPost(postId: string): SocialPost | undefined {
    return this.state.posts.get(postId);
  }

  getUser(userId: string): SocialUser | undefined {
    return this.state.users.get(userId);
  }

  getHomeFeed(): string[] {
    return [...this.state.homeFeed];
  }

  getCommunities(): Community[] {
    return [...this.state.communities];
  }

  getState(): SocialState {
    return {
      ...this.state,
      posts: new Map(this.state.posts),
      users: new Map(this.state.users),
      interactions: new Map(this.state.interactions),
      feeds: new Map(this.state.feeds),
      following: new Set(this.state.following),
      followers: new Set(this.state.followers),
      blockedUsers: new Set(this.state.blockedUsers),
      savedPosts: new Set(this.state.savedPosts)
    };
  }
}

// Preset configurations for different Empawa social needs
export const SocialConfigs = {
  buyer: {
    enableSocialFeeds: true,
    enableStoriesAndChannels: true,
    enableLiveAuctions: true,
    enableGroupBuying: true,
    enableLikesAndShares: true,
    enableComments: true,
    enableFollowSystem: true,
    enableReviews: true,
    enableContentModeration: true,
    enableReportingSystem: true,
    enableUserVerification: false,
    enableTrustBadges: true,
    enableSocialRewards: true,
    enableInfluencerProgram: false,
    enableCommunityMilestones: true,
    enableSocialChallenges: true,
    enableAmbassadorNetwork: true,
    enableCommunityGroups: true,
    enableMarketCoordination: true,
    enableCulturalEvents: true,
    enablePrivacySettings: true,
    enableBlockingSystem: true,
    enableContentFiltering: true,
    enableAgeGating: true,
    enableSellerPromotions: false,
    enableBrandPartnerships: false,
    enableSponsoredContent: true,
    enableAnalytics: false
  },

  seller: {
    enableSocialFeeds: true,
    enableStoriesAndChannels: true,
    enableLiveAuctions: true,
    enableGroupBuying: false,
    enableLikesAndShares: true,
    enableComments: true,
    enableFollowSystem: true,
    enableReviews: true,
    enableContentModeration: true,
    enableReportingSystem: true,
    enableUserVerification: true,
    enableTrustBadges: true,
    enableSocialRewards: false,
    enableInfluencerProgram: true,
    enableCommunityMilestones: false,
    enableSocialChallenges: false,
    enableAmbassadorNetwork: true,
    enableCommunityGroups: true,
    enableMarketCoordination: true,
    enableCulturalEvents: true,
    enablePrivacySettings: true,
    enableBlockingSystem: true,
    enableContentFiltering: false,
    enableAgeGating: false,
    enableSellerPromotions: true,
    enableBrandPartnerships: true,
    enableSponsoredContent: true,
    enableAnalytics: true
  },

  ambassador: {
    enableSocialFeeds: true,
    enableStoriesAndChannels: true,
    enableLiveAuctions: false,
    enableGroupBuying: false,
    enableLikesAndShares: true,
    enableComments: true,
    enableFollowSystem: true,
    enableReviews: false,
    enableContentModeration: true,
    enableReportingSystem: true,
    enableUserVerification: true,
    enableTrustBadges: true,
    enableSocialRewards: false,
    enableInfluencerProgram: false,
    enableCommunityMilestones: true,
    enableSocialChallenges: false,
    enableAmbassadorNetwork: true,
    enableCommunityGroups: true,
    enableMarketCoordination: true,
    enableCulturalEvents: true,
    enablePrivacySettings: true,
    enableBlockingSystem: true,
    enableContentFiltering: true,
    enableAgeGating: false,
    enableSellerPromotions: false,
    enableBrandPartnerships: false,
    enableSponsoredContent: false,
    enableAnalytics: true
  }
} satisfies Record<string, SocialConfig>;