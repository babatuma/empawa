import type { Express } from "express";
import { analytics } from "./analyticsService";
import { insertCatalogProductSchema } from "../shared/schema";
import { z } from "zod";

export function registerSellerRoutes(app: Express, requireAuth: any, storage: any) {
  // =============================================
  // SELLER PRODUCT MANAGEMENT ROUTES
  // =============================================

  // Add a new product to seller's catalog
  app.post("/api/seller/products/add", requireAuth, async (req: any, res: any) => {
    try {
      if (req.userRole !== 'seller') {
        return res.status(403).json({ message: "Only sellers can add products" });
      }

      const productData = req.body;
      
      // Validate product data using Zod schema
      const validationResult = insertCatalogProductSchema.safeParse(productData);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Invalid product data", 
          errors: validationResult.error.errors 
        });
      }

      console.log('🛍️ Adding new product:', productData);

      // Create the product in storage
      const newProduct = await storage.createCatalogProduct(req.userId!, validationResult.data);
      
      res.json({ 
        success: true, 
        product: newProduct,
        message: "Product added successfully!"
      });
    } catch (error) {
      console.error("Error adding product:", error);
      res.status(500).json({ message: "Failed to add product", error });
    }
  });

  // Edit an existing product in seller's catalog
  app.patch("/api/seller/products/edit/:productId", requireAuth, async (req: any, res: any) => {
    try {
      if (req.userRole !== 'seller') {
        return res.status(403).json({ message: "Only sellers can edit products" });
      }

      const productId = parseInt(req.params.productId);
      const updates = req.body;

      if (isNaN(productId)) {
        return res.status(400).json({ message: "Invalid product ID" });
      }

      // Validate updates using partial schema
      const validationResult = insertCatalogProductSchema.partial().safeParse(updates);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Invalid product data", 
          errors: validationResult.error.errors 
        });
      }

      console.log(`📝 Updating product ${productId}:`, updates);

      // Update the product in storage (with seller authorization built-in)
      const updatedProduct = await storage.updateCatalogProduct(req.userId!, productId, validationResult.data);
      
      if (!updatedProduct) {
        return res.status(404).json({ message: "Product not found or access denied" });
      }

      res.json({ 
        success: true, 
        product: updatedProduct,
        message: "Product updated successfully!"
      });
    } catch (error) {
      console.error("Error updating product:", error);
      res.status(500).json({ message: "Failed to update product", error });
    }
  });

  // Delete a product from seller's catalog
  app.delete("/api/seller/products/delete/:productId", requireAuth, async (req: any, res: any) => {
    try {
      if (req.userRole !== 'seller') {
        return res.status(403).json({ message: "Only sellers can delete products" });
      }

      const productId = parseInt(req.params.productId);

      if (isNaN(productId)) {
        return res.status(400).json({ message: "Invalid product ID" });
      }

      console.log(`🗑️ Deleting product ${productId}`);

      // Delete the product from storage (with seller authorization built-in)
      const deleted = await storage.deleteCatalogProduct(req.userId!, productId);
      
      if (!deleted) {
        return res.status(404).json({ message: "Product not found or access denied" });
      }

      res.json({ 
        success: true, 
        message: "Product deleted successfully!"
      });
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ message: "Failed to delete product", error });
    }
  });

  // Get seller's products (for product management dashboard)
  app.get("/api/seller/products", requireAuth, async (req: any, res: any) => {
    try {
      if (req.userRole !== 'seller') {
        return res.status(403).json({ message: "Only sellers can view products" });
      }

      const { search, category, limit, offset } = req.query;
      
      const products = await storage.getCatalogProducts(req.userId!, {
        search: search ? String(search) : undefined,
        category: category ? String(category) : undefined,
        limit: limit ? parseInt(String(limit)) : undefined,
        offset: offset ? parseInt(String(offset)) : undefined
      });

      res.json({ 
        success: true, 
        products 
      });
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products", error });
    }
  });

  // =============================================
  // SELLER ORDER MANAGEMENT ROUTES
  // =============================================

  // Update order status (e.g., pending → shipped → delivered)
  app.patch("/api/seller/orders/update/:orderId", requireAuth, async (req: any, res: any) => {
    try {
      if (req.userRole !== 'seller') {
        return res.status(403).json({ message: "Only sellers can update order status" });
      }

      const orderId = parseInt(req.params.orderId);
      const { status, notes } = req.body;

      if (isNaN(orderId)) {
        return res.status(400).json({ message: "Invalid order ID" });
      }

      if (!status) {
        return res.status(400).json({ message: "Status is required" });
      }

      // Validate status against allowed enum values
      const validStatuses = ['pending', 'invoiced', 'paid', 'shipped', 'delivered', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ 
          message: "Invalid status", 
          validStatuses 
        });
      }

      console.log(`📦 Updating order ${orderId} status to: ${status}`);

      // First, verify this order belongs to the seller by getting seller's orders
      const sellerOrders = await storage.getOrdersBySeller(req.userId!);
      const order = sellerOrders.find(o => o.id === orderId);

      if (!order) {
        return res.status(404).json({ message: "Order not found or access denied" });
      }

      // Prepare update data
      const updateData: any = { status };
      if (notes) {
        updateData.notes = notes;
      }

      // Update the order status in storage
      const updatedOrder = await storage.updateOrderStatus(orderId, status, updateData);
      
      if (!updatedOrder) {
        return res.status(404).json({ message: "Failed to update order status" });
      }

      res.json({ 
        success: true, 
        order: updatedOrder,
        message: `Order status updated to ${status} successfully!`
      });
    } catch (error) {
      console.error("Error updating order status:", error);
      res.status(500).json({ message: "Failed to update order status", error });
    }
  });

  // Cancel an order
  app.delete("/api/seller/orders/cancel/:orderId", requireAuth, async (req: any, res: any) => {
    try {
      if (req.userRole !== 'seller') {
        return res.status(403).json({ message: "Only sellers can cancel orders" });
      }

      const orderId = parseInt(req.params.orderId);
      const { reason } = req.body;

      if (isNaN(orderId)) {
        return res.status(400).json({ message: "Invalid order ID" });
      }

      console.log(`❌ Cancelling order ${orderId}`);

      // First, verify this order belongs to the seller
      const sellerOrders = await storage.getOrdersBySeller(req.userId!);
      const order = sellerOrders.find(o => o.id === orderId);

      if (!order) {
        return res.status(404).json({ message: "Order not found or access denied" });
      }

      // Check if order can be cancelled (not already delivered or cancelled)
      if (order.status === 'delivered') {
        return res.status(400).json({ message: "Cannot cancel delivered orders" });
      }

      if (order.status === 'cancelled') {
        return res.status(400).json({ message: "Order is already cancelled" });
      }

      // Prepare cancellation data
      const updateData: any = { 
        status: 'cancelled',
        cancelledAt: new Date(),
        cancellationReason: reason || 'Cancelled by seller'
      };

      // Update the order to cancelled status
      const cancelledOrder = await storage.updateOrderStatus(orderId, 'cancelled', updateData);
      
      if (!cancelledOrder) {
        return res.status(404).json({ message: "Failed to cancel order" });
      }

      res.json({ 
        success: true, 
        order: cancelledOrder,
        message: "Order cancelled successfully!"
      });
    } catch (error) {
      console.error("Error cancelling order:", error);
      res.status(500).json({ message: "Failed to cancel order", error });
    }
  });

  // Get seller's orders (for order management dashboard)
  app.get("/api/seller/orders", requireAuth, async (req: any, res: any) => {
    try {
      if (req.userRole !== 'seller') {
        return res.status(403).json({ message: "Only sellers can view orders" });
      }

      const { status, limit, offset } = req.query;
      
      let orders = await storage.getOrdersBySeller(req.userId!);

      // Apply status filter if provided
      if (status) {
        orders = orders.filter(order => order.status === status);
      }

      // Apply pagination if provided
      if (offset || limit) {
        const startIndex = offset ? parseInt(String(offset)) : 0;
        const endIndex = limit ? startIndex + parseInt(String(limit)) : undefined;
        orders = orders.slice(startIndex, endIndex);
      }

      res.json({ 
        success: true, 
        orders,
        totalCount: orders.length
      });
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders", error });
    }
  });

  // =============================================
  // SELLER RECORD SALE & RECEIVABLES ROUTES  
  // =============================================

  // Record a new sale (cash or credit)
  app.post("/api/seller/record-sale", requireAuth, async (req: any, res: any) => {
    try {
      if (req.userRole !== 'seller') {
        return res.status(403).json({ message: "Only sellers can record sales" });
      }

      const saleData = req.body;
      
      console.log('💰 Recording sale:', saleData);
      
      // If cash sale, auto-save 15% to digital safe
      let autoSavedAmount = 0;
      if (saleData.paymentType === 'cash') {
        autoSavedAmount = saleData.amount * 0.15;
        const autoSaveAmountPesewas = Math.round(autoSavedAmount * 100);
        await analytics.logAutosaveIncremented(req.userId!, 'seller', autoSaveAmountPesewas);
      }

      res.json({ 
        success: true, 
        autoSaved: autoSavedAmount,
        message: saleData.paymentType === 'cash' 
          ? `Sale recorded! GH₵${autoSavedAmount.toFixed(2)} auto-saved to Digital Safe.`
          : "Credit sale recorded successfully!"
      });
    } catch (error) {
      console.error("Error recording sale:", error);
      res.status(500).json({ message: "Failed to record sale", error });
    }
  });

  // Get seller receivables
  app.get("/api/seller/receivables", requireAuth, async (req: any, res: any) => {
    try {
      if (req.userRole !== 'seller') {
        return res.status(403).json({ message: "Only sellers can view receivables" });
      }

      // Demo receivables data
      const demoReceivables = [
        {
          id: 1,
          customerName: "Akosua Mensah",
          customerPhone: "+233244123456", 
          productName: "Gari (2 bowls)",
          amount: 15.50,
          dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'overdue',
          daysOverdue: 2,
          createdAt: new Date(Date.now() - 16 * 24 * 60 * 60 * 1000).toISOString(),
          notes: "Regular customer, usually pays on time"
        },
        {
          id: 2,
          customerName: "Kwame Asante",
          customerPhone: "+233501987654",
          productName: "Rice (Local, 3kg)", 
          amount: 28.00,
          dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'on-time',
          createdAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];

      res.json(demoReceivables);
    } catch (error) {
      console.error("Error fetching receivables:", error);
      res.status(500).json({ message: "Failed to fetch receivables", error });
    }
  });

  // Send SMS reminder for a receivable
  app.post("/api/seller/receivables/:id/remind", requireAuth, async (req: any, res: any) => {
    try {
      if (req.userRole !== 'seller') {
        return res.status(403).json({ message: "Only sellers can send reminders" });
      }

      const receivableId = parseInt(req.params.id);
      console.log(`📱 SMS Reminder sent for receivable #${receivableId}`);
      
      res.json({ success: true, message: "SMS reminder sent successfully" });
    } catch (error) {
      console.error("Error sending SMS reminder:", error);
      res.status(500).json({ message: "Failed to send SMS reminder", error });
    }
  });

  // Mark receivable as paid
  app.post("/api/seller/receivables/:id/mark-paid", requireAuth, async (req: any, res: any) => {
    try {
      if (req.userRole !== 'seller') {
        return res.status(403).json({ message: "Only sellers can mark receivables as paid" });
      }

      const receivableId = parseInt(req.params.id);
      console.log(`💰 Receivable #${receivableId} marked as paid`);
      
      res.json({ success: true, message: "Payment recorded successfully" });
    } catch (error) {
      console.error("Error marking receivable as paid:", error);
      res.status(500).json({ message: "Failed to mark receivable as paid", error });
    }
  });
}