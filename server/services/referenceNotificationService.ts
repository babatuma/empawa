// Reference Code Notification Service - Handles all notifications for reference code lifecycle
import { storage } from '../storage';
import { ghanaSmsService } from './smsService';
import { whatsappService } from '../whatsappService';
import { ReferenceTransaction } from '@shared/schema';

export interface NotificationTemplate {
  sms: string;
  whatsapp: string;
  ussd?: string;
}

export interface NotificationRecipient {
  userId: number;
  phone: string;
  preferredChannel?: 'sms' | 'whatsapp' | 'ussd';
  language?: 'en' | 'tw' | 'ha';
}

export class ReferenceNotificationService {
  private static templates: { [key: string]: { [lang: string]: NotificationTemplate } } = {
    // Reference code created
    reference_created: {
      en: {
        sms: 'Reference {code} created for {product}. Valid for 48 hours. Share with sellers to get quotes.',
        whatsapp: '✅ Reference Code Created!\n\n📝 Code: *{code}*\n🛒 Product: {product}\n⏰ Valid: 48 hours\n\nShare this code with sellers to get the best quotes!'
      },
      tw: {
        sms: 'Reference {code} a wɔayɛ ma {product}. Ɛbɛtumi ayɛ nnɔnhwerew 48. Kyɛ adɔntɔnfo ma wɔnka bo.',
        whatsapp: '✅ Reference Code a wɔayɛ!\n\n📝 Code: *{code}*\n🛒 Adeɛ: {product}\n⏰ Berɛ: nnɔnhwerew 48\n\nKyɛ adɔntɔnfo ma wɔnka bo pa!'
      },
      ha: {
        sms: 'Reference {code} an halitta domin {product}. Zai iya aiki sa\'o\'i 48. Raba da masu sayarwa domin samun farashi.',
        whatsapp: '✅ Reference Code an halitta!\n\n📝 Code: *{code}*\n🛒 Kaya: {product}\n⏰ Lokaci: sa\'o\'i 48\n\nRaba da masu sayarwa domin samun farashi mafi kyau!'
      }
    },

    // Seller quote received
    quote_received: {
      en: {
        sms: 'Quote received for {code}: GH₵{price} from seller. Reply ACCEPT {code} to confirm or check other quotes.',
        whatsapp: '💰 *New Quote Received!*\n\n📝 Code: {code}\n🛒 Product: {product}\n💵 Price: *GH₵{price}*\n👤 Seller: {sellerName}\n📍 Location: {location}\n\nReply *ACCEPT {code}* to confirm this deal!'
      },
      tw: {
        sms: 'Wɔanya bo ma {code}: GH₵{price} firi adɔntɔnfo hɔ. Yi ACCEPT {code} sɛ wopɛ anaa hwɛ aboa foforo.',
        whatsapp: '💰 *Bo Foforo!*\n\n📝 Code: {code}\n🛒 Adeɛ: {product}\n💵 Bo: *GH₵{price}*\n👤 Adɔntɔnfo: {sellerName}\n📍 Baabi: {location}\n\nYi *ACCEPT {code}* sɛ wopɛ!'
      },
      ha: {
        sms: 'An karbi farashi domin {code}: GH₵{price} daga mai sayarwa. Amsa ACCEPT {code} domin tabbatarwa ko duba wasu farashin.',
        whatsapp: '💰 *Sabon Farashi!*\n\n📝 Code: {code}\n🛒 Kaya: {product}\n💵 Farashi: *GH₵{price}*\n👤 Mai sayarwa: {sellerName}\n📍 Wuri: {location}\n\nAmsa *ACCEPT {code}* domin tabbatarwa!'
      }
    },

    // Deal confirmed
    deal_confirmed: {
      en: {
        sms: 'Deal confirmed for {code}! Meet seller at {location}. Price: GH₵{price}. Contact: {sellerPhone}',
        whatsapp: '🎉 *Deal Confirmed!*\n\n📝 Code: {code}\n🛒 Product: {product}\n💵 Final Price: *GH₵{price}*\n👤 Seller: {sellerName}\n📞 Contact: {sellerPhone}\n📍 Location: {location}\n\n✅ Your shopping is secured with Empawa!'
      },
      tw: {
        sms: 'Adwo aba ma {code}! Hyia adɔntɔnfo wɔ {location}. Bo: GH₵{price}. Fon: {sellerPhone}',
        whatsapp: '🎉 *Adwo Aba!*\n\n📝 Code: {code}\n🛒 Adeɛ: {product}\n💵 Bo a etwa: *GH₵{price}*\n👤 Adɔntɔnfo: {sellerName}\n📞 Fon: {sellerPhone}\n📍 Baabi: {location}\n\n✅ Wo atɔ ahwɛ Empawa!'
      },
      ha: {
        sms: 'An tabbatar da cinikin {code}! Hadu da mai sayarwa a {location}. Farashi: GH₵{price}. Lamba: {sellerPhone}',
        whatsapp: '🎉 *An Tabbatar da Ciniki!*\n\n📝 Code: {code}\n🛒 Kaya: {product}\n💵 Farashi na karshe: *GH₵{price}*\n👤 Mai sayarwa: {sellerName}\n📞 Lamba: {sellerPhone}\n📍 Wuri: {location}\n\n✅ Empawa ta kare sayayyarki!'
      }
    },

    // Reference expired
    reference_expired: {
      en: {
        sms: 'Reference {code} has expired. Create a new one to continue shopping with guaranteed prices.',
        whatsapp: '⏰ *Reference Expired*\n\n📝 Code: {code}\n🛒 Product: {product}\n\n💡 Create a new reference code to get fresh quotes and guaranteed prices!'
      },
      tw: {
        sms: 'Reference {code} atwa. Yɛ foforo na toa so na adwo.',
        whatsapp: '⏰ *Reference Atwa*\n\n📝 Code: {code}\n🛒 Adeɛ: {product}\n\n💡 Yɛ reference code foforo na anya bo foforo!'
      },
      ha: {
        sms: 'Reference {code} ya karewa. Halitta sabuwa domin ci gaba da sayayya da tabbataccen farashi.',
        whatsapp: '⏰ *Reference Ya Karewa*\n\n📝 Code: {code}\n🛒 Kaya: {product}\n\n💡 Halitta sabuwan code domin samun sababbin farashin!'
      }
    },

    // New reference request for seller
    seller_new_request: {
      en: {
        sms: 'New reference request: {product} (Code: {code}). Reply QUOTE {code} {price} to send your best offer.',
        whatsapp: '🔔 *New Reference Request*\n\n📝 Code: {code}\n🛒 Product: *{product}*\n📍 Area: {buyerLocation}\n💰 Budget: ~GH₵{estimatedPrice}\n\nReply *QUOTE {code} [your_price]* to send your best offer!'
      },
      tw: {
        sms: 'Reference request foforo: {product} (Code: {code}). Yi QUOTE {code} {price} na ka wo bo pa.',
        whatsapp: '🔔 *Reference Request Foforo*\n\n📝 Code: {code}\n🛒 Adeɛ: *{product}*\n📍 Mpɔtam: {buyerLocation}\n💰 Sika: ~GH₵{estimatedPrice}\n\nYi *QUOTE {code} [wo bo]* na ka wo bo pa!'
      },
      ha: {
        sms: 'Sabuwar bukatar reference: {product} (Code: {code}). Amsa QUOTE {code} {price} domin aika mafi kyawun farashi.',
        whatsapp: '🔔 *Sabuwar Bukatar Reference*\n\n📝 Code: {code}\n🛒 Kaya: *{product}*\n📍 Yanki: {buyerLocation}\n💰 Kudade: ~GH₵{estimatedPrice}\n\nAmsa *QUOTE {code} [farashinka]* domin aika mafi kyawun farashi!'
      }
    }
  };

  // Send notification to a single recipient
  static async sendNotification(params: {
    type: string;
    recipient: NotificationRecipient;
    data: { [key: string]: any };
    channels?: ('sms' | 'whatsapp')[];
  }): Promise<boolean> {
    const { type, recipient, data, channels = ['sms', 'whatsapp'] } = params;
    
    try {
      const language = recipient.language || 'en';
      const template = this.templates[type]?.[language];
      
      if (!template) {
        console.error(`❌ No template found for type: ${type}, language: ${language}`);
        return false;
      }

      const results: boolean[] = [];

      // Send via preferred channel first, then fallback
      const channelOrder = recipient.preferredChannel 
        ? [recipient.preferredChannel, ...channels.filter(c => c !== recipient.preferredChannel)]
        : channels;

      for (const channel of channelOrder) {
        if (channel === 'sms' && channels.includes('sms')) {
          const smsText = this.interpolateTemplate(template.sms, data);
          const smsResult = await this.sendSMS(recipient.phone, smsText);
          results.push(smsResult);
          
          if (smsResult) {
            console.log(`📱 SMS notification sent to ${recipient.phone}: ${type}`);
            break; // Success, no need to try other channels
          }
        }
        
        if (channel === 'whatsapp' && channels.includes('whatsapp')) {
          const whatsappText = this.interpolateTemplate(template.whatsapp, data);
          const whatsappResult = await this.sendWhatsApp(recipient.phone, whatsappText);
          results.push(whatsappResult);
          
          if (whatsappResult) {
            console.log(`💬 WhatsApp notification sent to ${recipient.phone}: ${type}`);
            break; // Success, no need to try other channels
          }
        }
      }

      return results.some(r => r);
      
    } catch (error) {
      console.error(`❌ Error sending notification to ${recipient.phone}:`, error);
      return false;
    }
  }

  // Send notifications to multiple recipients
  static async sendBulkNotifications(params: {
    type: string;
    recipients: NotificationRecipient[];
    data: { [key: string]: any };
    channels?: ('sms' | 'whatsapp')[];
  }): Promise<{ sent: number; failed: number }> {
    const { type, recipients, data, channels } = params;
    
    const results = await Promise.allSettled(
      recipients.map(recipient => 
        this.sendNotification({ type, recipient, data, channels })
      )
    );

    const sent = results.filter(r => r.status === 'fulfilled' && r.value).length;
    const failed = results.length - sent;

    console.log(`📊 Bulk notification ${type}: ${sent} sent, ${failed} failed`);
    return { sent, failed };
  }

  // Reference code lifecycle notifications
  static async notifyReferenceCreated(transaction: ReferenceTransaction): Promise<void> {
    try {
      const buyer = await storage.getUser(transaction.buyerId);
      if (!buyer?.phone) return;

      await this.sendNotification({
        type: 'reference_created',
        recipient: {
          userId: buyer.id!,
          phone: buyer.phone,
          preferredChannel: 'sms',
          language: (buyer.language || 'en') as any
        },
        data: {
          code: transaction.referenceCode,
          product: transaction.productType,
          estimatedPrice: transaction.estimatedPrice
        }
      });
    } catch (error) {
      console.error('❌ Error notifying reference created:', error);
    }
  }

  static async notifyQuoteReceived(transaction: ReferenceTransaction, sellerInfo: any): Promise<void> {
    try {
      const buyer = await storage.getUser(transaction.buyerId);
      if (!buyer?.phone) return;

      await this.sendNotification({
        type: 'quote_received',
        recipient: {
          userId: buyer.id!,
          phone: buyer.phone,
          preferredChannel: 'sms',
          language: (buyer.language || 'en') as any
        },
        data: {
          code: transaction.referenceCode,
          product: transaction.productType,
          price: transaction.actualPrice,
          sellerName: sellerInfo.name || 'Anonymous Seller',
          location: sellerInfo.location || 'Local Market',
          sellerPhone: sellerInfo.phone
        }
      });
    } catch (error) {
      console.error('❌ Error notifying quote received:', error);
    }
  }

  static async notifyDealConfirmed(transaction: ReferenceTransaction, sellerInfo: any): Promise<void> {
    try {
      const buyer = await storage.getUser(transaction.buyerId);
      if (!buyer?.phone) return;

      await this.sendNotification({
        type: 'deal_confirmed',
        recipient: {
          userId: buyer.id!,
          phone: buyer.phone,
          preferredChannel: 'sms',
          language: (buyer.language || 'en') as any
        },
        data: {
          code: transaction.referenceCode,
          product: transaction.productType,
          price: transaction.actualPrice,
          sellerName: sellerInfo.name || 'Seller',
          sellerPhone: sellerInfo.phone,
          location: sellerInfo.location || 'Agreed Location'
        }
      });
    } catch (error) {
      console.error('❌ Error notifying deal confirmed:', error);
    }
  }

  static async notifyReferenceExpired(transaction: ReferenceTransaction): Promise<void> {
    try {
      const buyer = await storage.getUser(transaction.buyerId);
      if (!buyer?.phone) return;

      await this.sendNotification({
        type: 'reference_expired',
        recipient: {
          userId: buyer.id!,
          phone: buyer.phone,
          preferredChannel: 'sms',
          language: (buyer.language || 'en') as any
        },
        data: {
          code: transaction.referenceCode,
          product: transaction.productType
        }
      });
    } catch (error) {
      console.error('❌ Error notifying reference expired:', error);
    }
  }

  static async notifySellerNewRequest(transaction: ReferenceTransaction, sellers: any[]): Promise<void> {
    try {
      const buyer = await storage.getUser(transaction.buyerId);
      if (!sellers.length) return;

      const recipients: NotificationRecipient[] = sellers.map(seller => ({
        userId: seller.id,
        phone: seller.phone,
        preferredChannel: seller.preferredNotificationChannel as any,
        language: seller.language as any
      }));

      await this.sendBulkNotifications({
        type: 'seller_new_request',
        recipients,
        data: {
          code: transaction.referenceCode,
          product: transaction.productType,
          estimatedPrice: transaction.estimatedPrice || 'Not specified',
          buyerLocation: 'Local area'
        }
      });
    } catch (error) {
      console.error('❌ Error notifying sellers of new request:', error);
    }
  }

  // Helper methods
  private static interpolateTemplate(template: string, data: { [key: string]: any }): string {
    return template.replace(/\{(\w+)\}/g, (match, key) => {
      return data[key] !== undefined ? String(data[key]) : match;
    });
  }

  private static async sendSMS(phone: string, message: string): Promise<boolean> {
    try {
      await ghanaSmsService.sendSms(phone, message);
      return true;
    } catch (error) {
      console.error(`❌ SMS send failed to ${phone}:`, error);
      return false;
    }
  }

  private static async sendWhatsApp(phone: string, message: string): Promise<boolean> {
    try {
      await whatsappService.sendMessage({ to: phone, body: message });
      return true;
    } catch (error) {
      console.error(`❌ WhatsApp send failed to ${phone}:`, error);
      return false;
    }
  }

  // Analytics and monitoring
  static async getNotificationStats(timeframe: 'daily' | 'weekly' | 'monthly' = 'daily'): Promise<any> {
    // This would integrate with analytics service
    return {
      timeframe,
      totalSent: 0,
      totalFailed: 0,
      byChannel: {
        sms: { sent: 0, failed: 0 },
        whatsapp: { sent: 0, failed: 0 }
      },
      byType: {
        reference_created: 0,
        quote_received: 0,
        deal_confirmed: 0,
        reference_expired: 0,
        seller_new_request: 0
      }
    };
  }
}