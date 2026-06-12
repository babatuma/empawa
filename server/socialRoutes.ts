import type { Express } from "express";
import { storage } from "./storage";

// Social Commerce API routes for product discovery
export function registerSocialRoutes(app: Express) {
  
  // Get social products with engagement metrics
  app.get('/api/social/products', async (req, res) => {
    try {
      const { tab = 'discovery', category = 'all', search = '' } = req.query;
      
      // Mock social product data with engagement metrics
      const socialProducts = [
        {
          id: 1,
          sellerId: 1,
          sellerName: "Afia's Fresh Market",
          sellerAvatar: "👩🏾‍🌾",
          sellerVerified: true,
          name: "Premium Rice - Jasmine",
          description: "Freshly imported premium jasmine rice from Thailand. Perfect for jollof!",
          category: "grains",
          cashPrice: 85.00,
          creditPrice: 95.00,
          imageUrl: "🍚",
          likes: 156,
          shares: 23,
          comments: 45,
          views: 1240,
          purchases: 89,
          trending: true,
          isLiked: false,
          isFollowingSeller: true,
          marketPrice: {
            lowest: 75.00,
            average: 82.00,
            highest: 90.00,
            marketTrend: 'up' as const
          },
          location: {
            market: "Makola Market",
            distance: "0.2 km"
          },
          recentBuyers: ["Kwame A.", "Sarah M.", "John D."],
          testimonials: [
            {
              text: "Best rice for jollof! Always fresh and clean.",
              buyerName: "Akosua B."
            }
          ]
        },
        {
          id: 2,
          sellerId: 2,
          sellerName: "Kofi's Spice Corner",
          sellerAvatar: "👨🏾‍🍳",
          sellerVerified: true,
          name: "Authentic Shito Pepper",
          description: "Homemade shito with fresh peppers and spices. Family recipe!",
          category: "spices",
          cashPrice: 15.00,
          creditPrice: 18.00,
          imageUrl: "🌶️",
          likes: 234,
          shares: 67,
          comments: 89,
          views: 2100,
          purchases: 145,
          trending: true,
          isLiked: true,
          isFollowingSeller: false,
          marketPrice: {
            lowest: 12.00,
            average: 15.00,
            highest: 20.00,
            marketTrend: 'stable' as const
          },
          location: {
            market: "Kejetia Market",
            distance: "1.1 km"
          },
          recentBuyers: ["Mary K.", "Peter O.", "Grace A."],
          testimonials: [
            {
              text: "So spicy and delicious! Reminds me of my grandmother's shito.",
              buyerName: "Emmanuel T."
            }
          ]
        },
        {
          id: 3,
          sellerId: 3,
          sellerName: "Mama Yaa's Produce",
          sellerAvatar: "👵🏾",
          sellerVerified: true,
          name: "Fresh Plantain",
          description: "Sweet, ripe plantain perfect for kelewele or simple frying",
          category: "fruits",
          cashPrice: 8.50,
          creditPrice: 10.00,
          imageUrl: "🍌",
          likes: 89,
          shares: 12,
          comments: 23,
          views: 567,
          purchases: 234,
          trending: false,
          isLiked: false,
          isFollowingSeller: true,
          marketPrice: {
            lowest: 7.00,
            average: 8.50,
            highest: 12.00,
            marketTrend: 'down' as const
          },
          location: {
            market: "Tema Community 1 Market",
            distance: "0.8 km"
          },
          recentBuyers: ["Adjoa K.", "Francis A."],
          testimonials: [
            {
              text: "Always the sweetest plantain in the market!",
              buyerName: "Gloria M."
            }
          ]
        }
      ];

      // Filter based on query parameters
      let filteredProducts = socialProducts;

      if (category && category !== 'all') {
        filteredProducts = filteredProducts.filter(p => p.category === category);
      }

      if (search) {
        const searchLower = (search as string).toLowerCase();
        filteredProducts = filteredProducts.filter(p => 
          p.name.toLowerCase().includes(searchLower) ||
          p.description.toLowerCase().includes(searchLower) ||
          p.sellerName.toLowerCase().includes(searchLower)
        );
      }

      // Sort based on tab
      switch (tab) {
        case 'trending':
          filteredProducts = filteredProducts
            .filter(p => p.trending)
            .sort((a, b) => (b.likes + b.shares + b.purchases) - (a.likes + a.shares + a.purchases));
          break;
        case 'following':
          filteredProducts = filteredProducts.filter(p => p.isFollowingSeller);
          break;
        case 'nearby':
          filteredProducts = filteredProducts.sort((a, b) => 
            parseFloat(a.location?.distance || '999') - parseFloat(b.location?.distance || '999')
          );
          break;
        default: // discovery
          // Mix trending and personalized recommendations
          filteredProducts = filteredProducts.sort((a, b) => 
            (b.views + b.purchases * 5 + b.likes * 2) - (a.views + a.purchases * 5 + a.likes * 2)
          );
      }

      console.log(`🔍 Social products query: tab=${tab}, category=${category}, results=${filteredProducts.length}`);
      
      res.json(filteredProducts);
    } catch (error) {
      console.error('Error fetching social products:', error);
      res.status(500).json({ error: 'Failed to fetch social products' });
    }
  });

  // Like/Unlike product
  app.post('/api/social/products/:productId/like', async (req, res) => {
    try {
      const { productId } = req.params;
      
      console.log(`❤️ Product ${productId} liked`);
      
      res.json({ 
        success: true, 
        message: 'Product liked successfully',
        newLikeCount: Math.floor(Math.random() * 200) + 50 // Mock new count
      });
    } catch (error) {
      console.error('Error liking product:', error);
      res.status(500).json({ error: 'Failed to like product' });
    }
  });

  app.post('/api/social/products/:productId/unlike', async (req, res) => {
    try {
      const { productId } = req.params;
      
      console.log(`💔 Product ${productId} unliked`);
      
      res.json({ 
        success: true, 
        message: 'Product unliked successfully',
        newLikeCount: Math.floor(Math.random() * 200) + 50 // Mock new count
      });
    } catch (error) {
      console.error('Error unliking product:', error);
      res.status(500).json({ error: 'Failed to unlike product' });
    }
  });

  // Share product
  app.post('/api/social/products/:productId/share', async (req, res) => {
    try {
      const { productId } = req.params;
      
      console.log(`📤 Product ${productId} shared`);
      
      res.json({ 
        success: true, 
        message: 'Product shared successfully',
        shareUrl: `https://empawa.app/products/${productId}`,
        newShareCount: Math.floor(Math.random() * 50) + 10 // Mock new count
      });
    } catch (error) {
      console.error('Error sharing product:', error);
      res.status(500).json({ error: 'Failed to share product' });
    }
  });

  // Follow/Unfollow seller
  app.post('/api/social/sellers/:sellerId/follow', async (req, res) => {
    try {
      const { sellerId } = req.params;
      
      console.log(`👥 Following seller ${sellerId}`);
      
      res.json({ 
        success: true, 
        message: 'Now following seller',
        followerCount: Math.floor(Math.random() * 1000) + 100 // Mock follower count
      });
    } catch (error) {
      console.error('Error following seller:', error);
      res.status(500).json({ error: 'Failed to follow seller' });
    }
  });

  app.post('/api/social/sellers/:sellerId/unfollow', async (req, res) => {
    try {
      const { sellerId } = req.params;
      
      console.log(`👋 Unfollowed seller ${sellerId}`);
      
      res.json({ 
        success: true, 
        message: 'Unfollowed seller',
        followerCount: Math.floor(Math.random() * 1000) + 100 // Mock follower count
      });
    } catch (error) {
      console.error('Error unfollowing seller:', error);
      res.status(500).json({ error: 'Failed to unfollow seller' });
    }
  });

  // Get product comments
  app.get('/api/social/products/:productId/comments', async (req, res) => {
    try {
      const { productId } = req.params;
      
      // Mock comments data
      const comments = [
        {
          id: 1,
          productId: parseInt(productId as string),
          userId: 1,
          userName: "Akosua B.",
          userAvatar: "👩🏾",
          comment: "This rice is amazing! Perfect for jollof every time.",
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
          likes: 12
        },
        {
          id: 2,
          productId: parseInt(productId as string),
          userId: 2,
          userName: "Kwame A.",
          userAvatar: "👨🏾",
          comment: "Great quality and fast delivery. Highly recommend!",
          timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
          likes: 8
        }
      ];
      
      console.log(`💬 Comments for product ${productId}: ${comments.length} comments`);
      
      res.json(comments);
    } catch (error) {
      console.error('Error fetching comments:', error);
      res.status(500).json({ error: 'Failed to fetch comments' });
    }
  });

  // Add comment to product
  app.post('/api/social/products/:productId/comments', async (req, res) => {
    try {
      const { productId } = req.params;
      const { comment } = req.body;
      
      if (!comment || comment.trim().length === 0) {
        return res.status(400).json({ error: 'Comment cannot be empty' });
      }
      
      console.log(`💬 New comment on product ${productId}: "${comment}"`);
      
      const newComment = {
        id: Math.floor(Math.random() * 10000),
        productId: parseInt(productId as string),
        userId: 1, // Mock current user
        userName: "Current User",
        userAvatar: "👤",
        comment: comment.trim(),
        timestamp: new Date().toISOString(),
        likes: 0
      };
      
      res.json({ 
        success: true, 
        message: 'Comment added successfully',
        comment: newComment
      });
    } catch (error) {
      console.error('Error adding comment:', error);
      res.status(500).json({ error: 'Failed to add comment' });
    }
  });
}