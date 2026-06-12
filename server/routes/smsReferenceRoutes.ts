import { Router } from 'express';
import { SmsReferenceCodeService } from '../services/smsReferenceCodeService';
import { ReferenceCodeEngine } from '../services/referenceCodeEngine';
import type { IStorage } from '../storage';

const router = Router();

// Send reference code via SMS
router.post('/send', async (req, res) => {
  try {
    const { phone, referenceCode, productName, estimatedPrice, context } = req.body;
    
    if (!phone || !referenceCode || !productName) {
      return res.status(400).json({ error: 'Missing required fields: phone, referenceCode, productName' });
    }
    
    await SmsReferenceCodeService.sendReferenceCodeToBuyer({
      buyerPhone: phone,
      referenceCode,
      productName,
      estimatedPrice,
      context: context || 'manual_send'
    });
    
    res.json({ success: true, message: 'Reference code SMS sent successfully' });
    
  } catch (error) {
    console.error('Error sending reference code SMS:', error);
    res.status(500).json({ error: 'Failed to send reference code SMS' });
  }
});

// Send status update via SMS
router.post('/status', async (req, res) => {
  try {
    const { phone, referenceCode, productName, status, sellerName, finalPrice } = req.body;
    
    if (!phone || !referenceCode || !productName || !status) {
      return res.status(400).json({ error: 'Missing required fields: phone, referenceCode, productName, status' });
    }
    
    await SmsReferenceCodeService.sendStatusUpdate({
      recipientPhone: phone,
      referenceCode,
      productName,
      status,
      sellerName,
      finalPrice
    });
    
    res.json({ success: true, message: 'Status update SMS sent successfully' });
    
  } catch (error) {
    console.error('Error sending status update SMS:', error);
    res.status(500).json({ error: 'Failed to send status update SMS' });
  }
});

// Test reference code SMS parsing
router.post('/test-parse', (req, res) => {
  try {
    const { smsText, fromPhone } = req.body;
    
    if (!smsText || !fromPhone) {
      return res.status(400).json({ error: 'Missing required fields: smsText, fromPhone' });
    }
    
    const parsed = SmsReferenceCodeService.parseReferenceCodeSms(smsText, fromPhone);
    res.json({ success: true, parsed });
    
  } catch (error) {
    console.error('Error parsing reference code SMS:', error);
    res.status(500).json({ error: 'Failed to parse SMS' });
  }
});

// Test full SMS reference code workflow
router.post('/test-workflow', async (req, res) => {
  try {
    const { fromPhone, smsText } = req.body;
    
    if (!fromPhone || !smsText) {
      return res.status(400).json({ error: 'Missing required fields: fromPhone, smsText' });
    }
    
    const result = await SmsReferenceCodeService.processIncomingSms({
      fromPhone,
      smsText,
      receivedAt: new Date()
    });
    
    res.json({ success: true, result });
    
  } catch (error) {
    console.error('Error testing SMS workflow:', error);
    res.status(500).json({ error: 'Failed to test SMS workflow' });
  }
});

// Create reference code via SMS (programmatic)
router.post('/create', async (req, res) => {
  try {
    const { buyerPhone, productName, estimatedPrice, quantity, context } = req.body;
    
    if (!buyerPhone || !productName) {
      return res.status(400).json({ error: 'Missing required fields: buyerPhone, productName' });
    }
    
    // This would need to find the buyer by phone first
    // For now, we'll return a placeholder response
    res.json({ 
      success: true, 
      message: 'SMS reference code creation not fully implemented. Use the web interface or send "REF [product]" via SMS.',
      instructions: `Send SMS: "REF ${productName.toUpperCase()}${estimatedPrice ? ' ' + estimatedPrice : ''}" to create reference code`
    });
    
  } catch (error) {
    console.error('Error creating SMS reference:', error);
    res.status(500).json({ error: 'Failed to create SMS reference' });
  }
});

export { router as smsReferenceRoutes };