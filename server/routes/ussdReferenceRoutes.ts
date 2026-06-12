import { Router } from 'express';
import { UssdReferenceCodeService } from '../services/ussdReferenceCodeService';

const router = Router();

// USSD Reference Code endpoint - dedicated reference code USSD flow
router.post('/callback', async (req, res) => {
  try {
    console.log('📞 USSD Reference request:', req.body);
    
    const { sessionId, phoneNumber, text } = req.body;
    
    if (!sessionId || !phoneNumber) {
      return res.status(400).send('END Invalid request parameters');
    }

    const response = await UssdReferenceCodeService.processUSSDRequest({
      sessionId,
      phoneNumber,
      text: text || ''
    });
    
    res.set('Content-Type', 'text/plain');
    res.send(response);
  } catch (error) {
    console.error('❌ USSD reference callback error:', error);
    res.set('Content-Type', 'text/plain');
    res.send('END Service temporarily unavailable');
  }
});

// Test USSD reference code flow
router.post('/test', async (req, res) => {
  try {
    const { phoneNumber, steps } = req.body;
    
    if (!phoneNumber || !Array.isArray(steps)) {
      return res.status(400).json({ 
        error: 'Missing required fields: phoneNumber (string) and steps (array)' 
      });
    }
    
    const results = [];
    
    for (let i = 0; i < steps.length; i++) {
      const text = steps.slice(0, i + 1).join('*');
      const sessionId = `test_session_${Date.now()}`;
      
      const response = await UssdReferenceCodeService.processUSSDRequest({
        sessionId,
        phoneNumber,
        text
      });
      
      results.push({
        step: i + 1,
        input: text,
        response: response.replace('CON ', '').replace('END ', ''),
        type: response.startsWith('CON') ? 'continue' : 'end'
      });
      
      // Stop if we reach an END response
      if (response.startsWith('END')) break;
    }
    
    res.json({ 
      success: true, 
      phoneNumber,
      totalSteps: results.length,
      results 
    });
    
  } catch (error) {
    console.error('Error testing USSD reference flow:', error);
    res.status(500).json({ error: 'Failed to test USSD reference flow' });
  }
});

// Test seller confirmation flow via USSD
router.post('/test-seller-confirm', async (req, res) => {
  try {
    const { phoneNumber, referenceCode, price } = req.body;
    
    if (!phoneNumber || !referenceCode) {
      return res.status(400).json({ 
        error: 'Missing required fields: phoneNumber, referenceCode' 
      });
    }
    
    const response = await UssdReferenceCodeService.handleSellerConfirmation({
      phoneNumber,
      referenceCode: referenceCode.toUpperCase(),
      price
    });
    
    res.json({ 
      success: true, 
      response: response.replace('END ', ''),
      phoneNumber,
      referenceCode,
      price 
    });
    
  } catch (error) {
    console.error('Error testing seller confirmation:', error);
    res.status(500).json({ error: 'Failed to test seller confirmation' });
  }
});

// Get USSD reference code help
router.get('/help', (req, res) => {
  try {
    const help = UssdReferenceCodeService.createHelpScreen();
    res.json({ 
      success: true, 
      help: help.replace('END ', ''),
      ussdCode: '*123*REF#',
      instructions: [
        'Dial *123*REF# to access reference codes',
        'Follow the menu to create or check references',
        'Share 6-digit codes with sellers',
        'Get quotes and complete deals'
      ]
    });
  } catch (error) {
    console.error('Error getting USSD help:', error);
    res.status(500).json({ error: 'Failed to get help information' });
  }
});

// Simulate complete USSD reference creation flow
router.post('/simulate-create', async (req, res) => {
  try {
    const { phoneNumber, productCategory, productType, price } = req.body;
    
    if (!phoneNumber || !productCategory || !productType) {
      return res.status(400).json({ 
        error: 'Missing required fields: phoneNumber, productCategory, productType' 
      });
    }
    
    // Simulate the full flow
    const steps = [
      '1', // Create New Reference
      productCategory, // Product category
      productType, // Product type
      price || '0', // Price (or skip)
      '1' // Confirm creation
    ];
    
    const sessionId = `sim_${Date.now()}`;
    let response = '';
    
    for (let i = 0; i < steps.length; i++) {
      const text = steps.slice(0, i + 1).join('*');
      
      response = await UssdReferenceCodeService.processUSSDRequest({
        sessionId,
        phoneNumber,
        text
      });
      
      // Stop if we get an END response (creation complete)
      if (response.startsWith('END')) break;
    }
    
    // Extract reference code from response if created
    const codeMatch = response.match(/Code: ([A-Z0-9]{6})/);
    const referenceCode = codeMatch ? codeMatch[1] : null;
    
    res.json({ 
      success: true, 
      response: response.replace('END ', ''),
      referenceCode,
      phoneNumber,
      simulatedSteps: steps.join(' -> ')
    });
    
  } catch (error) {
    console.error('Error simulating USSD creation:', error);
    res.status(500).json({ error: 'Failed to simulate reference creation' });
  }
});

export { router as ussdReferenceRoutes };