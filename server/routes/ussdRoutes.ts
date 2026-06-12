import { Router } from 'express';
import { ussdCollectionService } from '../ussd/ussdCollectionService';
import { UssdReferenceCodeService } from '../services/ussdReferenceCodeService';

const router = Router();

// Main USSD endpoint - handles all USSD requests
router.post('/callback', async (req, res) => {
  try {
    console.log('📞 USSD request:', req.body);
    
    const { sessionId, phoneNumber, text } = req.body;
    
    if (!sessionId || !phoneNumber) {
      return res.status(400).send('END Invalid request parameters');
    }

    // Check if this is a reference code request (starting with *REF)
    if (text && text.startsWith('REF')) {
      const referenceResponse = await UssdReferenceCodeService.processUSSDRequest({
        sessionId,
        phoneNumber,
        text: text.replace('REF', '').trim()
      });
      
      res.set('Content-Type', 'text/plain');
      res.send(referenceResponse);
      return;
    }
    
    const response = ussdCollectionService.processUSSDRequest(sessionId, phoneNumber, text || '');
    
    res.set('Content-Type', 'text/plain');
    res.send(response);
  } catch (error) {
    console.error('❌ USSD callback error:', error);
    res.set('Content-Type', 'text/plain');
    res.send('END Service temporarily unavailable');
  }
});

// Get USSD collection stats
router.get('/stats', (req, res) => {
  try {
    const stats = ussdCollectionService.getStats();
    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('❌ Error getting USSD stats:', error);
    res.status(500).json({ success: false, error: 'Failed to get stats' });
  }
});

// Get recent USSD sessions
router.get('/sessions', (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const sessions = ussdCollectionService.getRecentSessions(limit);
    res.json({
      success: true,
      sessions
    });
  } catch (error) {
    console.error('❌ Error getting USSD sessions:', error);
    res.status(500).json({ success: false, error: 'Failed to get sessions' });
  }
});

// Get USSD collectors
router.get('/collectors', (req, res) => {
  try {
    const collectors = ussdCollectionService.getCollectors();
    res.json({
      success: true,
      collectors
    });
  } catch (error) {
    console.error('❌ Error getting USSD collectors:', error);
    res.status(500).json({ success: false, error: 'Failed to get collectors' });
  }
});

// Test endpoint to simulate USSD session
router.post('/simulate', async (req, res) => {
  try {
    const { phoneNumber, steps } = req.body;
    
    const sessionId = `SIM_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    let response = '';
    
    // Simulate a complete session
    const testSteps = steps || ['', '1', '4.50', '1', '1']; // Start, tomato, price, makola, confirm
    
    for (const step of testSteps) {
      response = ussdCollectionService.processUSSDRequest(sessionId, phoneNumber || '+233501234567', step);
    }
    
    res.json({ 
      success: true, 
      message: 'USSD session simulated successfully',
      finalResponse: response,
      sessionId: sessionId
    });
  } catch (error) {
    console.error('❌ Error simulating USSD session:', error);
    res.status(500).json({ success: false, error: 'Failed to simulate session' });
  }
});

export { router as ussdRoutes };