import { Router } from 'express';
import { WhatsAppReferenceCodeService } from '../services/whatsappReferenceCodeService';

const router = Router();

// Send reference code via WhatsApp
router.post('/send', async (req, res) => {
  try {
    const { phone, referenceCode, productName, estimatedPrice, context } = req.body;
    
    if (!phone || !referenceCode || !productName) {
      return res.status(400).json({ error: 'Missing required fields: phone, referenceCode, productName' });
    }
    
    await WhatsAppReferenceCodeService.sendReferenceCodeToBuyer({
      buyerPhone: phone,
      referenceCode,
      productName,
      estimatedPrice,
      context: context || 'manual_send'
    });
    
    res.json({ success: true, message: 'Reference code WhatsApp sent successfully' });
    
  } catch (error) {
    console.error('Error sending reference code WhatsApp:', error);
    res.status(500).json({ error: 'Failed to send reference code WhatsApp' });
  }
});

// Send status update via WhatsApp
router.post('/status', async (req, res) => {
  try {
    const { phone, referenceCode, productName, status, sellerName, finalPrice } = req.body;
    
    if (!phone || !referenceCode || !productName || !status) {
      return res.status(400).json({ error: 'Missing required fields: phone, referenceCode, productName, status' });
    }
    
    await WhatsAppReferenceCodeService.sendStatusUpdate({
      recipientPhone: phone,
      referenceCode,
      productName,
      status,
      sellerName,
      finalPrice
    });
    
    res.json({ success: true, message: 'Status update WhatsApp sent successfully' });
    
  } catch (error) {
    console.error('Error sending status update WhatsApp:', error);
    res.status(500).json({ error: 'Failed to send status update WhatsApp' });
  }
});

// Test WhatsApp reference code parsing
router.post('/test-parse', (req, res) => {
  try {
    const { messageText, fromPhone } = req.body;
    
    if (!messageText || !fromPhone) {
      return res.status(400).json({ error: 'Missing required fields: messageText, fromPhone' });
    }
    
    const parsed = WhatsAppReferenceCodeService.parseReferenceCodeMessage(messageText, fromPhone);
    res.json({ success: true, parsed });
    
  } catch (error) {
    console.error('Error parsing reference code message:', error);
    res.status(500).json({ error: 'Failed to parse message' });
  }
});

// Test full WhatsApp reference code workflow
router.post('/test-workflow', async (req, res) => {
  try {
    const { fromPhone, messageText, messageId } = req.body;
    
    if (!fromPhone || !messageText) {
      return res.status(400).json({ error: 'Missing required fields: fromPhone, messageText' });
    }
    
    const result = await WhatsAppReferenceCodeService.processIncomingMessage({
      fromPhone,
      messageText,
      messageId: messageId || `test_${Date.now()}`,
      receivedAt: new Date()
    });
    
    res.json({ success: true, result });
    
  } catch (error) {
    console.error('Error testing WhatsApp workflow:', error);
    res.status(500).json({ error: 'Failed to test WhatsApp workflow' });
  }
});

// Create reference code via WhatsApp (programmatic)
router.post('/create', async (req, res) => {
  try {
    const { buyerPhone, productName, estimatedPrice, quantity, context } = req.body;
    
    if (!buyerPhone || !productName) {
      return res.status(400).json({ error: 'Missing required fields: buyerPhone, productName' });
    }
    
    res.json({ 
      success: true, 
      message: 'WhatsApp reference code creation available via messaging. Send "REF [product]" to WhatsApp.',
      instructions: `Send WhatsApp message: "REF ${productName.toUpperCase()}${estimatedPrice ? ' ' + estimatedPrice : ''}" to create reference code`
    });
    
  } catch (error) {
    console.error('Error creating WhatsApp reference:', error);
    res.status(500).json({ error: 'Failed to create WhatsApp reference' });
  }
});

export { router as whatsappReferenceRoutes };