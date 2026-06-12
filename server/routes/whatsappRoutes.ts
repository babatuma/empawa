import { Router } from 'express';
import { whatsappCollectionService, type WhatsAppMessage } from '../whatsapp/whatsappService';

const router = Router();

// WhatsApp webhook for receiving messages
router.post('/webhook', async (req, res) => {
  try {
    console.log('📱 WhatsApp webhook received:', JSON.stringify(req.body, null, 2));

    // WhatsApp Business API webhook format
    const { entry } = req.body;
    
    if (entry && entry[0]?.changes) {
      for (const change of entry[0].changes) {
        if (change.value?.messages) {
          for (const message of change.value.messages) {
            const whatsappMessage: WhatsAppMessage = {
              from: message.from,
              body: message.text?.body || '',
              timestamp: new Date(parseInt(message.timestamp) * 1000).toISOString(),
              messageId: message.id,
              profileName: change.value.contacts?.[0]?.profile?.name
            };

            await whatsappCollectionService.processIncomingMessage(whatsappMessage);
          }
        }
      }
    }

    // WhatsApp expects a 200 response
    res.status(200).json({ status: 'success' });
  } catch (error) {
    console.error('❌ WhatsApp webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

// WhatsApp webhook verification (required by Meta)
router.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  // Verify the webhook (in production, check against your verify token)
  if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    console.log('✅ WhatsApp webhook verified');
    res.status(200).send(challenge);
  } else {
    console.log('❌ WhatsApp webhook verification failed');
    res.status(403).send('Forbidden');
  }
});

// Get WhatsApp collection stats
router.get('/stats', (req, res) => {
  try {
    const stats = whatsappCollectionService.getStats();
    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('❌ Error getting WhatsApp stats:', error);
    res.status(500).json({ success: false, error: 'Failed to get stats' });
  }
});

// Get recent WhatsApp messages
router.get('/messages', (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const messages = whatsappCollectionService.getRecentMessages(limit);
    res.json({
      success: true,
      messages
    });
  } catch (error) {
    console.error('❌ Error getting WhatsApp messages:', error);
    res.status(500).json({ success: false, error: 'Failed to get messages' });
  }
});

// Get WhatsApp collectors
router.get('/collectors', (req, res) => {
  try {
    const collectors = whatsappCollectionService.getCollectors();
    res.json({
      success: true,
      collectors
    });
  } catch (error) {
    console.error('❌ Error getting WhatsApp collectors:', error);
    res.status(500).json({ success: false, error: 'Failed to get collectors' });
  }
});

// Test endpoint to simulate receiving a WhatsApp message
router.post('/simulate', async (req, res) => {
  try {
    const { from, body, profileName } = req.body;
    
    const message: WhatsAppMessage = {
      from: from || '+233501234567',
      body: body || 'PRICE TOMATO 4.50 MAKOLA MARKET',
      timestamp: new Date().toISOString(),
      messageId: `sim_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      profileName: profileName || 'Test Collector'
    };

    await whatsappCollectionService.processIncomingMessage(message);
    
    res.json({ 
      success: true, 
      message: 'WhatsApp message simulated successfully',
      processedMessage: message
    });
  } catch (error) {
    console.error('❌ Error simulating WhatsApp message:', error);
    res.status(500).json({ success: false, error: 'Failed to simulate message' });
  }
});

export { router as whatsappRoutes };