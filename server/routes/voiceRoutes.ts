import { Router } from 'express';
import { voiceCollectionService } from '../voice/voiceCollectionService';

const router = Router();

// Twilio voice webhook for incoming calls
router.post('/incoming', async (req, res) => {
  try {
    console.log('📞 Incoming voice call:', req.body);
    
    // Get caller's preferred language (could be from collector profile)
    const language = 'english'; // Default, should lookup from database
    
    const twiml = voiceCollectionService.generateTwiMLResponse(language);
    
    res.set('Content-Type', 'text/xml');
    res.send(twiml);
  } catch (error) {
    console.error('❌ Voice incoming call error:', error);
    res.status(500).send('<?xml version="1.0" encoding="UTF-8"?><Response><Say>Service temporarily unavailable.</Say><Hangup/></Response>');
  }
});

// Twilio voice webhook for processing speech
router.post('/process', async (req, res) => {
  try {
    console.log('📞 Processing speech:', req.body);
    
    const twiml = await voiceCollectionService.processIncomingCall(req.body);
    
    res.set('Content-Type', 'text/xml');
    res.send(twiml);
  } catch (error) {
    console.error('❌ Voice processing error:', error);
    res.status(500).send('<?xml version="1.0" encoding="UTF-8"?><Response><Say>Processing error.</Say><Hangup/></Response>');
  }
});

// Get voice collection stats
router.get('/stats', (req, res) => {
  try {
    const stats = voiceCollectionService.getStats();
    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('❌ Error getting voice stats:', error);
    res.status(500).json({ success: false, error: 'Failed to get stats' });
  }
});

// Get recent voice calls
router.get('/calls', (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const calls = voiceCollectionService.getRecentCalls(limit);
    res.json({
      success: true,
      calls
    });
  } catch (error) {
    console.error('❌ Error getting voice calls:', error);
    res.status(500).json({ success: false, error: 'Failed to get calls' });
  }
});

// Get voice collectors
router.get('/collectors', (req, res) => {
  try {
    const collectors = voiceCollectionService.getCollectors();
    res.json({
      success: true,
      collectors
    });
  } catch (error) {
    console.error('❌ Error getting voice collectors:', error);
    res.status(500).json({ success: false, error: 'Failed to get collectors' });
  }
});

// Test endpoint to simulate a voice call
router.post('/simulate', async (req, res) => {
  try {
    const { from, speechResult } = req.body;
    
    const callData = {
      CallSid: `SIM_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      From: from || '+233501234567',
      SpeechResult: speechResult || 'tomato four cedis fifty at makola market',
      Confidence: '0.85'
    };

    const twiml = await voiceCollectionService.processIncomingCall(callData);
    
    res.json({ 
      success: true, 
      message: 'Voice call simulated successfully',
      twiml: twiml
    });
  } catch (error) {
    console.error('❌ Error simulating voice call:', error);
    res.status(500).json({ success: false, error: 'Failed to simulate call' });
  }
});

export { router as voiceRoutes };