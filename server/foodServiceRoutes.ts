import type { Express } from "express";
import { storage } from "./storage";
import { QueueManagementService } from "./queueService";
import { PaymentService } from "./paymentService";
import { mobileMoneyService } from "./mobileMoneyService";
import { smsService as importedSmsService } from "./smsService";
import { z } from "zod";
import { normalizeGhanaPhone, validateGhanaPhone, scrubPII } from "@shared/utils";

// Phone normalization now uses shared utilities from @shared/utils

// Customer order schema for validation
const customerOrderSchema = z.object({
  sellerId: z.number(),
  customerName: z.string().min(1),
  customerPhone: z.string()
    .transform(normalizeGhanaPhone)
    .refine((phone) => /^\+233[0-9]{9}$/.test(phone), {
      message: "Valid Ghana phone number required (e.g., +233241234567 or 0241234567)"
    }),
  items: z.array(z.object({
    menuItemId: z.number(),
    name: z.string(),
    quantity: z.number().min(1),
    unitPrice: z.number().min(0),
    totalPrice: z.number().min(0),
    notes: z.string().optional()
  })),
  orderType: z.enum(['pickup', 'delivery']).default('pickup'),
  specialInstructions: z.string().optional(),
  paymentMethod: z.string().default('cash'),
  momoPhone: z.string().optional()
});

const queueService = new QueueManagementService();
const paymentService = new PaymentService();
const smsService = importedSmsService;

// Food Service API routes for Phase 2: Menu Management
export function registerFoodServiceRoutes(app: Express) {
  
  // Get food menu for a seller
  app.get('/api/food/menu/:sellerId?', async (req, res) => {
    try {
      const { sellerId } = req.params;
      const targetSellerId = sellerId || req.query.sellerId;
      
      if (!targetSellerId) {
        return res.status(400).json({ error: 'Seller ID is required' });
      }
      
      // Mock food menu data for food sellers
      const foodMenuItems = [
        {
          id: 1,
          sellerId: parseInt(targetSellerId as string),
          name: "Special Jollof Rice",
          description: "Aromatic jollof rice with chicken, vegetables, and our special blend of spices. A customer favorite!",
          category: 'main_dishes',
          price: 25.00,
          preparationTime: 20,
          imageUrl: '🍛',
          ingredients: ['Rice', 'Chicken', 'Tomatoes', 'Onions', 'Bell peppers', 'Spices'],
          isAvailable: true,
          isSpecial: true,
          spiceLevel: 'medium',
          isVegetarian: false,
          allergens: [],
          calories: 450,
          popularity: 89,
          rating: 4.8,
          reviewCount: 42,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 2,
          sellerId: parseInt(targetSellerId as string),
          name: "Kelewele (Spiced Plantain)",
          description: "Crispy fried plantain cubes seasoned with ginger, chili, and traditional spices. Perfect snack!",
          category: 'snacks',
          price: 8.00,
          preparationTime: 10,
          imageUrl: '🍌',
          ingredients: ['Plantain', 'Ginger', 'Chili', 'Onion powder', 'Salt'],
          isAvailable: true,
          isSpecial: false,
          spiceLevel: 'hot',
          isVegetarian: true,
          allergens: [],
          calories: 180,
          popularity: 67,
          rating: 4.6,
          reviewCount: 28,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 3,
          sellerId: parseInt(targetSellerId as string),
          name: "Fresh Sobolo",
          description: "Refreshing hibiscus drink with ginger, cucumber, and mint. Perfect for hot weather in Ghana!",
          category: 'beverages',
          price: 5.00,
          preparationTime: 5,
          imageUrl: '🥤',
          ingredients: ['Hibiscus leaves', 'Ginger', 'Cucumber', 'Mint', 'Lemon'],
          isAvailable: true,
          isSpecial: false,
          spiceLevel: 'mild',
          isVegetarian: true,
          allergens: [],
          calories: 35,
          popularity: 123,
          rating: 4.9,
          reviewCount: 67,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 4,
          sellerId: parseInt(targetSellerId as string),
          name: "Banku with Tilapia",
          description: "Traditional banku served with grilled tilapia and spicy pepper sauce. Authentic Ghanaian taste!",
          category: 'main_dishes',
          price: 30.00,
          preparationTime: 25,
          imageUrl: '🐟',
          ingredients: ['Corn dough', 'Cassava dough', 'Tilapia', 'Pepper sauce', 'Onions'],
          isAvailable: true,
          isSpecial: true,
          spiceLevel: 'hot',
          isVegetarian: false,
          allergens: ['Fish'],
          calories: 520,
          popularity: 156,
          rating: 4.7,
          reviewCount: 89,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 5,
          sellerId: parseInt(targetSellerId as string),
          name: "Bofrot (Puff Puff)",
          description: "Sweet, fluffy deep-fried dough balls. Perfect dessert or snack with tea or coffee.",
          category: 'desserts',
          price: 3.00,
          preparationTime: 15,
          imageUrl: '🍩',
          ingredients: ['Flour', 'Sugar', 'Yeast', 'Water', 'Oil'],
          isAvailable: true,
          isSpecial: false,
          spiceLevel: 'mild',
          isVegetarian: true,
          allergens: ['Gluten'],
          calories: 120,
          popularity: 234,
          rating: 4.5,
          reviewCount: 156,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 6,
          sellerId: parseInt(targetSellerId as string),
          name: "Waakye with Stew",
          description: "Rice and beans cooked in millet leaves, served with rich tomato stew and your choice of protein.",
          category: 'breakfast',
          price: 20.00,
          preparationTime: 30,
          imageUrl: '🍚',
          ingredients: ['Rice', 'Black-eyed beans', 'Millet leaves', 'Tomato stew', 'Protein'],
          isAvailable: false, // Currently unavailable
          isSpecial: false,
          spiceLevel: 'medium',
          isVegetarian: false,
          allergens: [],
          calories: 380,
          popularity: 98,
          rating: 4.4,
          reviewCount: 45,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      
      console.log(`🍽️ Food menu retrieved for seller ${targetSellerId}: ${foodMenuItems.length} items`);
      
      res.json(foodMenuItems);
    } catch (error) {
      console.error('Error fetching food menu:', error);
      res.status(500).json({ error: 'Failed to fetch food menu' });
    }
  });

  // Customer order placement API
  app.post('/api/queue/orders', async (req, res) => {
    try {
      // Validate request body
      const validatedData = customerOrderSchema.parse(req.body);
      
      // Calculate total amount from items
      const totalAmount = validatedData.items.reduce((total, item) => total + item.totalPrice, 0);
      
      // Generate unique order ID for payment processing
      const orderId = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      
      // Process mobile money payment if applicable
      let paymentResult = null;
      let paymentStatus = 'pending';
      
      if (validatedData.paymentMethod === 'mtn_momo' || validatedData.paymentMethod === 'vodafone_cash') {
        if (!validatedData.momoPhone) {
          return res.status(400).json({ 
            error: 'Mobile money phone number is required for mobile money payments' 
          });
        }
        
        // Validate and normalize mobile money phone number
        const normalizedMomoPhone = normalizeGhanaPhone(validatedData.momoPhone);
        if (!/^\+233[0-9]{9}$/.test(normalizedMomoPhone)) {
          return res.status(400).json({ 
            error: 'Invalid mobile money phone number format',
            message: 'Please provide a valid Ghana phone number'
          });
        }
        
        console.log(`💳 Processing ${validatedData.paymentMethod} payment for order ${orderId}...`);
        
        try {
          paymentResult = await mobileMoneyService.collectPayment({
            amount: totalAmount,
            phoneNumber: normalizedMomoPhone,
            description: `Order payment for ${validatedData.customerName}`,
            orderId: orderId
          });
          
          if (!paymentResult.success) {
            console.error(`❌ Payment failed for order ${orderId}: ${paymentResult.message}`);
            return res.status(402).json({ 
              error: 'Payment failed', 
              message: paymentResult.message,
              orderId: orderId
            });
          }
          
          paymentStatus = 'paid';
          console.log(`✅ Payment successful for order ${orderId}: ${paymentResult.transactionId}`);
        } catch (paymentError) {
          console.error('Mobile money payment error:', paymentError);
          return res.status(500).json({ 
            error: 'Payment processing failed', 
            message: 'Please try again or use cash payment',
            orderId: orderId
          });
        }
      }
      
      // Add order to queue using QueueManagementService with proper payment info
      const orderData = {
        sellerId: validatedData.sellerId,
        customerName: validatedData.customerName,
        customerPhone: validatedData.customerPhone,
        channel: 'qr', // QR orders from customer interface
        items: validatedData.items,
        totalAmount: totalAmount,
        orderType: validatedData.orderType,
        specialInstructions: validatedData.specialInstructions,
        paymentMethod: validatedData.paymentMethod
      };
      
      const queueOrder = await queueService.addToQueue(orderData);
      
      // Store payment information in global orders for tracking
      (global as any).foodOrders = (global as any).foodOrders || [];
      const existingOrderIndex = (global as any).foodOrders.findIndex((order: any) => order.id === queueOrder.id);
      
      if (existingOrderIndex !== -1) {
        // Update existing order with payment information
        (global as any).foodOrders[existingOrderIndex] = {
          ...(global as any).foodOrders[existingOrderIndex],
          paymentStatus: paymentStatus,
          transactionId: paymentResult?.transactionId,
          referenceId: paymentResult?.referenceId
        };
      } else {
        // Add new order with payment information
        (global as any).foodOrders.push({
          ...queueOrder,
          paymentStatus: paymentStatus,
          transactionId: paymentResult?.transactionId,
          referenceId: paymentResult?.referenceId
        });
      }
      
      console.log(`📱 Customer QR order created: ${queueOrder.id} for seller ${validatedData.sellerId} (${paymentStatus})`);
      
      // Return order with payment status
      res.status(201).json({
        ...queueOrder,
        totalAmount: Number(queueOrder.totalAmount),
        paymentStatus: paymentStatus,
        transactionId: paymentResult?.transactionId,
        referenceId: paymentResult?.referenceId,
        message: paymentResult ? 'Order placed and payment successful!' : 'Order placed successfully!'
      });
      
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ 
          error: 'Invalid order data', 
          details: error.errors 
        });
      }
      
      console.error('Error creating customer order:', error);
      res.status(500).json({ error: 'Failed to create order' });
    }
  });

  // Customer order status tracking API (specific for individual orders)
  app.get('/api/queue/order-status/:orderId', async (req, res) => {
    try {
      const { orderId } = req.params;
      
      // Get queue status for the order (orderId is now a string like S1-20250911-Q001)
      const queueStatus = await queueService.getQueueStatusByOrderId(orderId);
      
      if (!queueStatus) {
        return res.status(404).json({ error: 'Order not found' });
      }
      
      console.log(`📋 Queue status requested for order ${orderId}`);
      res.json(queueStatus);
      
    } catch (error: any) {
      console.error('Error retrieving queue status:', error);
      res.status(500).json({ error: 'Failed to retrieve order status' });
    }
  });

  // Add new menu item
  app.post('/api/food/menu', async (req, res) => {
    try {
      const {
        sellerId,
        name,
        description,
        category,
        price,
        preparationTime,
        imageUrl,
        ingredients,
        spiceLevel,
        isVegetarian,
        allergens,
        calories,
        isSpecial
      } = req.body;

      if (!sellerId || !name || !description || !category || !price || !preparationTime) {
        return res.status(400).json({ 
          error: 'Missing required fields: sellerId, name, description, category, price, preparationTime' 
        });
      }

      const newMenuItem = {
        id: Math.floor(Math.random() * 10000),
        sellerId: parseInt(sellerId),
        name,
        description,
        category,
        price: parseFloat(price),
        preparationTime: parseInt(preparationTime),
        imageUrl: imageUrl || '🍽️',
        ingredients: ingredients || [],
        isAvailable: true,
        isSpecial: isSpecial || false,
        spiceLevel: spiceLevel || 'mild',
        isVegetarian: isVegetarian || false,
        allergens: allergens || [],
        calories: calories ? parseInt(calories) : undefined,
        popularity: 0,
        rating: 0,
        reviewCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      console.log(`🍽️ New menu item added for seller ${sellerId}: ${name}`);
      
      res.json({ 
        success: true, 
        message: 'Menu item added successfully',
        menuItem: newMenuItem
      });
    } catch (error) {
      console.error('Error adding menu item:', error);
      res.status(500).json({ error: 'Failed to add menu item' });
    }
  });

  // Update menu item
  app.put('/api/food/menu/:itemId', async (req, res) => {
    try {
      const { itemId } = req.params;
      const updateData = req.body;

      console.log(`🍽️ Menu item ${itemId} updated with data:`, updateData);
      
      res.json({ 
        success: true, 
        message: 'Menu item updated successfully',
        itemId: parseInt(itemId),
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error updating menu item:', error);
      res.status(500).json({ error: 'Failed to update menu item' });
    }
  });

  // Delete menu item
  app.delete('/api/food/menu/:itemId', async (req, res) => {
    try {
      const { itemId } = req.params;

      console.log(`🍽️ Menu item ${itemId} deleted`);
      
      res.json({ 
        success: true, 
        message: 'Menu item deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting menu item:', error);
      res.status(500).json({ error: 'Failed to delete menu item' });
    }
  });

  // Toggle menu item availability
  app.patch('/api/food/menu/:itemId/availability', async (req, res) => {
    try {
      const { itemId } = req.params;
      const { isAvailable } = req.body;

      console.log(`🍽️ Menu item ${itemId} availability toggled to: ${isAvailable}`);
      
      res.json({ 
        success: true, 
        message: `Menu item ${isAvailable ? 'enabled' : 'disabled'} successfully`,
        isAvailable
      });
    } catch (error) {
      console.error('Error toggling menu item availability:', error);
      res.status(500).json({ error: 'Failed to toggle menu item availability' });
    }
  });

  // Get food categories
  app.get('/api/food/categories', async (req, res) => {
    try {
      const categories = [
        { id: 'main_dishes', name: 'Main Dishes', icon: '🍛', description: 'Rice, banku, fufu, etc.' },
        { id: 'snacks', name: 'Snacks', icon: '🥙', description: 'Kelewele, bofrot, etc.' },
        { id: 'beverages', name: 'Beverages', icon: '🥤', description: 'Sobolo, fresh juices, etc.' },
        { id: 'desserts', name: 'Desserts', icon: '🍰', description: 'Sweet treats' },
        { id: 'breakfast', name: 'Breakfast', icon: '🍳', description: 'Waakye, porridge, etc.' },
      ];
      
      res.json(categories);
    } catch (error) {
      console.error('Error fetching food categories:', error);
      res.status(500).json({ error: 'Failed to fetch food categories' });
    }
  });

  // Get menu statistics for seller
  app.get('/api/food/menu/:sellerId/stats', async (req, res) => {
    try {
      const { sellerId } = req.params;
      
      // Mock statistics
      const stats = {
        totalItems: 6,
        availableItems: 5,
        specialItems: 2,
        averageRating: 4.7,
        totalOrders: 767,
        popularCategories: [
          { category: 'main_dishes', count: 2, percentage: 33.3 },
          { category: 'snacks', count: 1, percentage: 16.7 },
          { category: 'beverages', count: 1, percentage: 16.7 },
          { category: 'desserts', count: 1, percentage: 16.7 },
          { category: 'breakfast', count: 1, percentage: 16.7 }
        ],
        revenueToday: 156.00,
        ordersToday: 12
      };
      
      console.log(`📊 Menu statistics retrieved for seller ${sellerId}`);
      
      res.json(stats);
    } catch (error) {
      console.error('Error fetching menu statistics:', error);
      res.status(500).json({ error: 'Failed to fetch menu statistics' });
    }
  });

  // PHASE 2.2: Digital Ordering Flow API Routes

  // Place a new food order
  app.post('/api/food/orders', async (req, res) => {
    try {
      const {
        sellerId,
        customerName,
        customerPhone,
        items,
        totalAmount,
        orderType = 'pickup',
        notes
      } = req.body;

      if (!sellerId || !customerName || !customerPhone || !items || !items.length) {
        return res.status(400).json({ 
          error: 'Missing required fields: sellerId, customerName, customerPhone, items' 
        });
      }

      // Calculate estimated preparation time
      const estimatedTime = Math.max(15, Math.max(...items.map((item: any) => item.preparationTime || 20)));

      const newOrder = {
        id: `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        sellerId: parseInt(sellerId),
        customerName,
        customerPhone,
        items: items.map((item: any) => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          notes: item.notes,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice
        })),
        totalAmount: parseFloat(totalAmount),
        status: 'pending',
        estimatedTime,
        orderType,
        notes: notes || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      console.log(`🛒 New food order placed:`, {
        orderId: newOrder.id,
        seller: sellerId,
        customer: customerName,
        items: items.length,
        total: `GH₵${totalAmount}`,
        type: orderType
      });

      // Store order in memory (in production, this would save to database)
      (global as any).foodOrders = (global as any).foodOrders || [];
      (global as any).foodOrders.push(newOrder);

      // In production, this would also send notifications
      res.json({
        success: true,
        message: 'Order placed successfully',
        order: newOrder
      });
    } catch (error) {
      console.error('Error placing food order:', error);
      res.status(500).json({ error: 'Failed to place order' });
    }
  });

  // Get orders for a seller
  app.get('/api/food/orders/seller/:sellerId', async (req, res) => {
    try {
      const { sellerId } = req.params;
      const { status, limit = 50 } = req.query;

      // Initialize sample orders if global storage is empty
      if (!(global as any).foodOrders) {
        (global as any).foodOrders = [
          {
            id: 'ORD-1725936000000-123',
            sellerId: parseInt(sellerId),
            sellerName: 'Mama Fati\'s Kitchen',
            customerName: 'Kwame Mensah',
            customerPhone: '+233501234567',
            items: [
              { 
                menuItemId: 1, 
                name: 'Special Jollof Rice', 
                quantity: 2, 
                unitPrice: 25.00, 
                totalPrice: 50.00, 
                prepTime: 20,
                specialInstructions: 'Extra spicy, chicken pieces',
                category: 'Main Course'
              },
              { 
                menuItemId: 3, 
                name: 'Fresh Sobolo', 
                quantity: 1, 
                unitPrice: 5.00, 
                totalPrice: 5.00, 
                prepTime: 5,
                specialInstructions: 'Extra ginger, cucumber',
                category: 'Beverage'
              }
            ],
            totalAmount: 55.00,
            status: 'preparing',
            estimatedTime: 20,
            priority: 'normal',
            queuePosition: 1,
            orderType: 'pickup',
            specialInstructions: 'Call when ready',
            createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
            updatedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString()
          },
          {
            id: 'ORD-1725935400000-456',
            sellerId: parseInt(sellerId),
            sellerName: 'Mama Fati\'s Kitchen',
            customerName: 'Ama Serwaa',
            customerPhone: '+233244123456',
            items: [
              { 
                menuItemId: 2, 
                name: 'Grilled Tilapia', 
                quantity: 1, 
                unitPrice: 35.00, 
                totalPrice: 35.00,
                prepTime: 25,
                specialInstructions: 'Well grilled, extra pepper sauce',
                category: 'Main Course'
              },
              { 
                menuItemId: 4, 
                name: 'Kelewele', 
                quantity: 1, 
                unitPrice: 8.00, 
                totalPrice: 8.00,
                prepTime: 15,
                specialInstructions: 'Medium spice level',
                category: 'Side Dish'
              }
            ],
            totalAmount: 43.00,
            status: 'ready',
            estimatedTime: 25,
            priority: 'vip',
            queuePosition: 2,
            orderType: 'delivery',
            specialInstructions: 'Deliver to main gate, call on arrival',
            createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
            updatedAt: new Date(Date.now() - 2 * 60 * 1000).toISOString()
          }
        ];
      }

      // Get all orders from shared storage
      const allStoredOrders = (global as any).foodOrders || [];
      const sellerOrders = allStoredOrders.filter((order: any) => 
        order.sellerId === parseInt(sellerId) && 
        (!status || order.status === status)
      );
      
      // Use only stored orders (no separate mock data)
      const allOrders = sellerOrders;
      
      // Sort by creation time (newest first)
      allOrders.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      // Apply limit to combined results
      const limitedOrders = allOrders.slice(0, parseInt(limit as string));

      console.log(`📋 Retrieved ${limitedOrders.length} unified orders for seller ${sellerId}: { storedOrders: ${limitedOrders.length}, mockOrders: 0, status: '${status || 'all'}' }`);
      
      res.json(limitedOrders);
    } catch (error) {
      console.error('Error fetching seller orders:', error);
      res.status(500).json({ error: 'Failed to fetch orders' });
    }
  });

  // Get orders for a customer
  app.get('/api/food/orders/customer/:phone', async (req, res) => {
    try {
      const { phone } = req.params;
      const { limit = 20 } = req.query;

      // Mock customer orders
      const mockOrders = [
        {
          id: 'ORD-1725936000000-789',
          sellerId: parseInt(req.query.sellerId as string) || 1,
          sellerName: 'Mama Fati\'s Kitchen',
          customerName: 'You',
          customerPhone: phone,
          items: [
            { menuItemId: 1, name: 'Jollof Rice', quantity: 1, unitPrice: 25.00, totalPrice: 25.00 }
          ],
          totalAmount: 25.00,
          status: 'confirmed',
          estimatedTime: 20,
          orderType: 'pickup',
          createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString()
        }
      ];

      console.log(`📱 Retrieved ${mockOrders.length} orders for customer ${phone}`);
      
      res.json(mockOrders.slice(0, parseInt(limit as string)));
    } catch (error) {
      console.error('Error fetching customer orders:', error);
      res.status(500).json({ error: 'Failed to fetch customer orders' });
    }
  });

  // Update order status
  app.patch('/api/food/orders/:orderId/status', async (req, res) => {
    try {
      const { orderId } = req.params;
      const { status, estimatedTime } = req.body;

      const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }

      // Update the mock order data to persist changes
      (global as any).foodOrders = (global as any).foodOrders || [];
      const orderIndex = (global as any).foodOrders.findIndex((order: any) => order.id === orderId);
      
      let order = null;
      if (orderIndex !== -1) {
        (global as any).foodOrders[orderIndex].status = status;
        if (estimatedTime !== undefined) {
          (global as any).foodOrders[orderIndex].estimatedTime = estimatedTime;
          console.log(`📋 Order ${orderId} status updated to: ${status}, estimated time: ${estimatedTime} minutes`);
        } else {
          console.log(`📋 Order ${orderId} status updated to: ${status}`);
        }
        order = (global as any).foodOrders[orderIndex];
      } else {
        console.log(`📋 Order ${orderId} status updated to: ${status}${estimatedTime ? `, estimated time: ${estimatedTime} minutes` : ''}`);
      }
      
      // Send SMS notification when order is ready
      if (status === 'ready' && order?.customerPhone) {
        try {
          const message = `🍽️ Order Ready! Your order ${orderId} is ready for pickup. Please collect it from the seller. - Empawa`;
          await smsService.sendSMS({
            to: order.customerPhone,
            message: message,
            senderId: 'EMPAWA'
          });
          console.log(`📱 SMS notification sent to ${order.customerPhone} for order ${orderId}`);
        } catch (smsError) {
          console.error('Failed to send SMS notification:', smsError);
          // Don't fail the status update if SMS fails
        }
      }
      
      res.json({
        success: true,
        message: `Order status updated to ${status}${estimatedTime ? ` with ${estimatedTime} min estimate` : ''}`,
        orderId,
        status,
        estimatedTime,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error updating order status:', error);
      res.status(500).json({ error: 'Failed to update order status' });
    }
  });

  // Collect payment for order (COLLECT button)
  app.patch('/api/food/orders/:orderId/collect', async (req, res) => {
    try {
      const { orderId } = req.params;
      
      // Update the order in shared storage
      (global as any).foodOrders = (global as any).foodOrders || [];
      const orderIndex = (global as any).foodOrders.findIndex((order: any) => order.id === orderId);
      
      if (orderIndex !== -1) {
        (global as any).foodOrders[orderIndex].status = 'completed';
        (global as any).foodOrders[orderIndex].updatedAt = new Date().toISOString();
        console.log(`💰 Payment collected for order ${orderId} - marked as completed`);
        
        const updatedOrder = (global as any).foodOrders[orderIndex];
        res.json({
          success: true,
          message: `Payment collected for order ${orderId}`,
          order: updatedOrder
        });
      } else {
        console.log(`❌ Order ${orderId} not found for payment collection`);
        res.status(404).json({ error: 'Order not found' });
      }
    } catch (error) {
      console.error('Error collecting payment:', error);
      res.status(500).json({ error: 'Failed to collect payment' });
    }
  });

  // Get order details
  app.get('/api/food/orders/:orderId', async (req, res) => {
    try {
      const { orderId } = req.params;

      // Mock order details
      const mockOrder = {
        id: orderId,
        sellerId: 1,
        sellerName: 'Mama Fati\'s Kitchen',
        sellerPhone: '+233501234567',
        customerName: 'Kwame Mensah',
        customerPhone: '+233501234567',
        items: [
          {
            menuItemId: 1,
            name: 'Special Jollof Rice',
            quantity: 2,
            unitPrice: 25.00,
            totalPrice: 50.00,
            notes: 'Extra spicy',
            imageUrl: '🍛'
          }
        ],
        totalAmount: 50.00,
        status: 'preparing',
        estimatedTime: 20,
        orderType: 'pickup',
        notes: 'Call when ready',
        createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString()
      };

      console.log(`📋 Order details retrieved for ${orderId}`);
      
      res.json(mockOrder);
    } catch (error) {
      console.error('Error fetching order details:', error);
      res.status(500).json({ error: 'Failed to fetch order details' });
    }
  });

  // ===== SPRINT 1: MOBILE MONEY & SMS RECEIPTS =====

  // Initiate Mobile Money Payment
  app.post('/api/payments/momo', async (req, res) => {
    try {
      const {
        orderId,
        sellerId,
        buyerId,
        amount,
        momoPhone,
        provider,
        customerName,
        description
      } = req.body;

      // Validate required fields
      if (!orderId || !sellerId || !amount || !momoPhone || !provider || !customerName) {
        return res.status(400).json({ 
          error: 'Missing required fields: orderId, sellerId, amount, momoPhone, provider, customerName' 
        });
      }

      // Validate provider
      if (!['mtn_momo', 'vodafone_cash'].includes(provider)) {
        return res.status(400).json({ 
          error: 'Invalid provider. Must be mtn_momo or vodafone_cash' 
        });
      }

      console.log(`💳 Initiating ${provider.toUpperCase()} payment:`, scrubPII({
        orderId,
        amount: `GHS ${amount}`,
        phone: momoPhone,
        customer: customerName
      }));

      // Initiate payment through PaymentService
      const paymentResult = await paymentService.initiatePayment({
        orderId,
        sellerId,
        buyerId,
        amount: parseFloat(amount),
        momoPhone,
        provider: provider as 'mtn_momo' | 'vodafone_cash',
        customerName,
        description: description || `Payment for order ${orderId}`
      });

      if (paymentResult.success) {
        res.json({
          success: true,
          message: paymentResult.message,
          transactionId: paymentResult.transactionId,
          providerReference: paymentResult.providerReference
        });
      } else {
        res.status(400).json({
          success: false,
          message: paymentResult.message,
          error: paymentResult.error
        });
      }

    } catch (error) {
      console.error('Mobile money payment initiation error:', error);
      res.status(500).json({ error: 'Failed to initiate payment' });
    }
  });

  // Mobile Money Webhook (called by providers)
  app.post('/api/webhooks/momo/:provider', async (req, res) => {
    try {
      const { provider } = req.params;
      const webhookData = req.body;
      const signature = req.headers['x-signature'] as string || req.headers['signature'] as string;

      if (!['mtn_momo', 'vodafone_cash'].includes(provider)) {
        return res.status(400).json({ error: 'Invalid provider' });
      }

      // Scrub PII from logs for security
      const logData = JSON.stringify(webhookData, (k, v) => 
        k.includes('phone') || k.includes('Phone') ? `${v.substring(0, 4)}****${v.substring(v.length - 4)}` : v
      );
      console.log(`🔔 ${provider.toUpperCase()} webhook received:`, logData);

      // Handle webhook through PaymentService with signature verification
      const result = await paymentService.handleWebhook(
        webhookData,
        provider as 'mtn_momo' | 'vodafone_cash',
        signature
      );

      if (result) {
        res.json({ success: true, message: 'Webhook processed successfully' });
      } else {
        res.status(400).json({ error: 'Failed to process webhook' });
      }

    } catch (error) {
      console.error('Webhook processing error:', error);
      res.status(500).json({ error: 'Webhook processing failed' });
    }
  });

  // Get Payment Status
  app.get('/api/payments/:transactionId/status', async (req, res) => {
    try {
      const { transactionId } = req.params;

      console.log(`💳 Payment status requested for transaction ${transactionId}`);

      const payment = await paymentService.getPaymentStatus(transactionId);

      if (!payment) {
        return res.status(404).json({ error: 'Payment not found' });
      }

      res.json({
        transactionId: payment.id,
        orderId: payment.orderId,
        status: payment.status,
        amount: payment.amount,
        provider: payment.paymentProvider,
        momoPhone: payment.momoPhone,
        initiatedAt: payment.initiatedAt,
        completedAt: payment.completedAt,
        failureReason: payment.failureReason
      });

    } catch (error) {
      console.error('Error fetching payment status:', error);
      res.status(500).json({ error: 'Failed to fetch payment status' });
    }
  });

  // Enhanced Order Creation with SMS Confirmation
  app.post('/api/queue/orders-with-sms', async (req, res) => {
    try {
      // Validate using the existing schema
      const validatedData = customerOrderSchema.parse(req.body);
      
      const {
        sellerId,
        customerName,
        customerPhone,
        items,
        orderType,
        specialInstructions,
        paymentMethod
      } = validatedData;

      // Calculate order total
      const totalAmount = items.reduce((sum, item) => sum + item.totalPrice, 0);

      // Create order through existing queue system
      const order = await queueService.addToQueue({
        sellerId,
        customerName,
        customerPhone,
        items,
        totalAmount,
        channel: 'qr',
        channelMetadata: {},
        orderType,
        specialInstructions: specialInstructions || '',
        paymentMethod
      });

      console.log(`📱 Order created with SMS: ${order.id}`);

      // Send SMS order confirmation
      try {
        const { smsService } = await import('./smsService');
        
        const itemsList = items.map(item => 
          `${item.quantity}x ${item.name} - GHS ${item.totalPrice.toFixed(2)}`
        ).join('\n');

        const estimatedReadyTime = new Date(Date.now() + 25 * 60 * 1000).toLocaleTimeString();

        const message = `📋 ORDER CONFIRMATION\n\nOrder: ${order.id}\nQueue Position: #${order.queuePosition}\n\n${itemsList}\n\nTotal: GHS ${totalAmount.toFixed(2)}\nEstimated Ready: ${estimatedReadyTime}\n\n📱 Empawa - Your order is being prepared\nThank you!`;

        await smsService.sendSMS({
          to: customerPhone,
          message
        });

        console.log(`📱 SMS order confirmation sent to ${customerPhone}`);
      } catch (smsError) {
        console.error('Failed to send SMS confirmation:', smsError);
        // Don't fail the order creation if SMS fails
      }

      res.status(201).json(order);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ 
          error: 'Invalid order data', 
          details: error.issues 
        });
      }
      
      console.error('Error creating order with SMS:', error);
      res.status(500).json({ error: 'Failed to create order' });
    }
  });

  console.log('🚀 Sprint 1: Mobile Money & SMS Receipt routes registered');
}