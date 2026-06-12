import { Router } from 'express';
import { smsCollectionService, type SMSPriceReport, type FieldCollector } from '../sms/smsCollectionService';
import { SmsReferenceCodeService } from '../services/smsReferenceCodeService';
import { ghanaSmsService } from '../services/smsService';
import { PriceDataIngestionService } from '../priceIntelligence/dataIngestion';
import type { IStorage } from '../storage';

// We'll inject storage through the routes registration
let ingestionService: PriceDataIngestionService;

const router = Router();

// Webhook endpoint for receiving SMS (Twilio format)
router.post('/webhook', async (req, res) => {
  try {
    const { From, Body, MessageSid } = req.body;
    
    if (!From || !Body) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    console.log(`📱 SMS Webhook received from ${From}: ${Body}`);
    
    // First, check if this is a reference code request
    const referenceResult = await SmsReferenceCodeService.processIncomingSms({
      fromPhone: From,
      smsText: Body,
      receivedAt: new Date()
    });
    
    // If it's a valid reference code request, handle it and return
    if (referenceResult.action !== 'unknown') {
      // Send response SMS
      const responseSms = {
        to: From,
        message: referenceResult.responseMessage,
        type: 'reference_code' as const,
        priority: 'high' as const
      };
      
      try {
        await ghanaSmsService.sendSms(responseSms);
      } catch (error) {
        console.error('❌ Failed to send reference code response SMS:', error);
      }
      
      return res.status(200).send(`
        <?xml version="1.0" encoding="UTF-8"?>
        <Response>
          <Message>${referenceResult.responseMessage}</Message>
        </Response>
      `);
    }
    
    // If not a reference code request, process as price report
    const report = smsCollectionService.processIncomingSMS(From, Body);
    
    // If valid price report, send to data ingestion pipeline
    if (report.parsed?.isValid) {
      const ingestionData = {
        source: 'sms_field_collector',
        sourceId: report.collectorId || report.from,
        product: report.parsed.product,
        price: report.parsed.price,
        market: report.parsed.market,
        location: report.parsed.location || report.parsed.market,
        timestamp: report.timestamp.toISOString(),
        metadata: {
          smsId: report.id,
          collectorPhone: report.from,
          qualityScore: report.qualityScore,
          confidence: report.parsed.confidence,
          rawSMS: report.body
        }
      };

      try {
        await ingestionService.bulkIngestPriceData([ingestionData]);
        console.log(`✅ SMS price data ingested: ${report.parsed.product} - GHS ${report.parsed.price} at ${report.parsed.market}`);
      } catch (error) {
        console.error('❌ Failed to ingest SMS price data:', error);
      }
    }

    // Respond to Twilio webhook
    res.status(200).send(`
      <?xml version="1.0" encoding="UTF-8"?>
      <Response>
        <Message>Thank you! Price report received: ${report.parsed?.product} GHS ${report.parsed?.price} at ${report.parsed?.market}</Message>
      </Response>
    `);

  } catch (error) {
    console.error('SMS webhook error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get recent SMS reports
router.get('/reports', (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const reports = smsCollectionService.getRecentReports(limit);
    res.json({ success: true, reports });
  } catch (error) {
    console.error('Error fetching SMS reports:', error);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

// Get collection statistics
router.get('/stats', (req, res) => {
  try {
    const stats = smsCollectionService.getCollectionStats();
    res.json({ success: true, stats });
  } catch (error) {
    console.error('Error fetching SMS stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Get field collectors
router.get('/collectors', (req, res) => {
  try {
    const collectors = smsCollectionService.getCollectors();
    res.json({ success: true, collectors });
  } catch (error) {
    console.error('Error fetching collectors:', error);
    res.status(500).json({ error: 'Failed to fetch collectors' });
  }
});

// Get specific collector
router.get('/collectors/:id', (req, res) => {
  try {
    const collector = smsCollectionService.getCollectorById(req.params.id);
    if (!collector) {
      return res.status(404).json({ error: 'Collector not found' });
    }
    res.json({ success: true, collector });
  } catch (error) {
    console.error('Error fetching collector:', error);
    res.status(500).json({ error: 'Failed to fetch collector' });
  }
});

// Test endpoint to simulate SMS report
router.post('/test-report', (req, res) => {
  try {
    const { product, price, market, collectorPhone } = req.body;
    
    if (!product || !price || !market) {
      return res.status(400).json({ error: 'Missing required fields: product, price, market' });
    }

    const testPhone = collectorPhone || '+233241234567'; // Default to first collector
    const smsBody = `PRICE ${product.toUpperCase()} ${price} ${market.toUpperCase()}`;
    
    const report = smsCollectionService.processIncomingSMS(testPhone, smsBody);
    
    // Send to ingestion pipeline if valid
    if (report.parsed?.isValid) {
      const ingestionData = {
        source: 'sms_field_collector',
        sourceId: report.collectorId || report.from,
        product: report.parsed.product,
        price: report.parsed.price,
        market: report.parsed.market,
        location: report.parsed.location || report.parsed.market,
        timestamp: report.timestamp.toISOString(),
        metadata: {
          smsId: report.id,
          collectorPhone: report.from,
          qualityScore: report.qualityScore,
          confidence: report.parsed.confidence,
          rawSMS: report.body,
          isTestData: true
        }
      };

      ingestionService.bulkIngestPriceData([ingestionData]);
    }
    
    res.json({ 
      success: true, 
      message: 'Test report created',
      report,
      ingested: report.parsed?.isValid || false
    });
  } catch (error) {
    console.error('Error creating test report:', error);
    res.status(500).json({ error: 'Failed to create test report' });
  }
});

// Initialize with storage
export function createSMSRoutes(storage: IStorage) {
  ingestionService = PriceDataIngestionService.getInstance(storage);
  return router;
}

export { router as smsRoutes };