// USSD Reference Code Service - Handles USSD operations for reference codes
import { ReferenceCodeEngine } from './referenceCodeEngine';
import { storage } from '../storage';

export class UssdReferenceCodeService {

  // Create USSD menu for reference code operations
  static createReferenceCodeMenu(): string {
    return `CON Ghana Reference Codes
1. Create New Reference
2. Check Reference Status  
3. My Active References
4. Help
0. Back to Main Menu`;
  }

  // Create reference code creation menu
  static createProductSelectionMenu(): string {
    return `CON Select Product Category:
1. Rice & Grains
2. Vegetables  
3. Fruits
4. Meat & Fish
5. Other Products
0. Back`;
  }

  // Create product-specific menus
  static createProductTypeMenu(category: string): string {
    switch (category) {
      case '1': // Rice & Grains
        return `CON Select Product:
1. Rice
2. Maize
3. Millet
4. Sorghum
5. Custom Product
0. Back`;
        
      case '2': // Vegetables
        return `CON Select Product:
1. Tomatoes
2. Onions
3. Peppers
4. Okra
5. Custom Product
0. Back`;
        
      case '3': // Fruits
        return `CON Select Product:
1. Plantain
2. Bananas
3. Oranges
4. Pineapple
5. Custom Product
0. Back`;
        
      case '4': // Meat & Fish
        return `CON Select Product:
1. Fresh Fish
2. Dried Fish
3. Chicken
4. Beef
5. Custom Product
0. Back`;
        
      default:
        return `CON Enter product name:
Example: Cassava, Yam, etc.
0. Back`;
    }
  }

  // Get product name from category and type selection
  static getProductName(category: string, type: string): string {
    const products: { [key: string]: { [key: string]: string } } = {
      '1': { '1': 'Rice', '2': 'Maize', '3': 'Millet', '4': 'Sorghum' },
      '2': { '1': 'Tomatoes', '2': 'Onions', '3': 'Peppers', '4': 'Okra' },
      '3': { '1': 'Plantain', '2': 'Bananas', '3': 'Oranges', '4': 'Pineapple' },
      '4': { '1': 'Fresh Fish', '2': 'Dried Fish', '3': 'Chicken', '4': 'Beef' }
    };
    
    return products[category]?.[type] || 'Custom Product';
  }

  // Create price input menu
  static createPriceInputMenu(productName: string): string {
    return `CON Enter estimated price for ${productName}:
Format: 5.50 (in GHS)
Or press 0 to skip price

0. Skip Price`;
  }

  // Create confirmation menu
  static createConfirmationMenu(productName: string, price?: string): string {
    const priceText = price ? ` - GH₵${price}` : '';
    return `CON Confirm Reference Creation:
Product: ${productName}${priceText}

1. Create Reference
2. Edit Details
0. Cancel`;
  }

  // Create reference success screen
  static createReferenceSuccessScreen(referenceCode: string, productName: string, price?: string): string {
    const priceText = price ? `\nPrice: GH₵${price}` : '';
    return `END Reference Created Successfully!

Code: ${referenceCode}
Product: ${productName}${priceText}
Valid: 48 hours

Share this code with sellers to get quotes.`;
  }

  // Create reference status display
  static createReferenceStatusScreen(transaction: any): string {
    const status = transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1);
    const expiryText = transaction.expiresAt ? 
      `\nExpires: ${new Date(transaction.expiresAt).toLocaleDateString()}` : '';
    const priceText = transaction.actualPrice ? 
      `\nFinal Price: GH₵${transaction.actualPrice}` : '';
    
    return `END Reference Status

Code: ${transaction.referenceCode}
Product: ${transaction.productType}
Status: ${status}${expiryText}${priceText}`;
  }

  // Create active references list
  static async createActiveReferencesList(phoneNumber: string): Promise<string> {
    try {
      const user = await storage.getUserByPhone(phoneNumber);
      if (!user) {
        return 'END Please register at empawa.com first to use reference codes.';
      }

      const transactions = await storage.getReferenceTransactionsByBuyer(user.id);
      const activeTransactions = transactions.filter(t => 
        t.status === 'pending' || t.status === 'confirmed' || t.status === 'quoted'
      );

      if (activeTransactions.length === 0) {
        return 'END No active reference codes found.\n\nCreate a new reference to start shopping!';
      }

      let response = 'CON Your Active References:\n\n';
      activeTransactions.slice(0, 5).forEach((transaction, index) => {
        response += `${index + 1}. ${transaction.referenceCode} - ${transaction.productType}\n`;
      });
      
      response += '\nSelect number for details\n0. Back';
      return response;
      
    } catch (error) {
      console.error('❌ Error getting active references:', error);
      return 'END Error retrieving references. Please try again.';
    }
  }

  // Create help screen
  static createHelpScreen(): string {
    return `END USSD Reference Code Help

Create Reference:
- Choose product category
- Select specific product
- Set estimated price (optional)
- Get 6-digit code

Share Code:
- Give code to sellers
- Get quotes and offers
- Compare prices easily

Check Status:
- Enter your reference code
- See current status
- Track deal progress

Valid for 48 hours.`;
  }

  // Process USSD reference code request
  static async processUSSDRequest(params: {
    sessionId: string;
    phoneNumber: string;
    text: string;
  }): Promise<string> {
    const { sessionId, phoneNumber, text } = params;
    const inputs = text.split('*').filter(input => input.length > 0);
    
    try {
      console.log(`📞 USSD Reference request: ${inputs.join('*')} from ${phoneNumber}`);
      
      // Main reference menu (first access)
      if (inputs.length === 0) {
        return this.createReferenceCodeMenu();
      }
      
      const mainChoice = inputs[0];
      
      switch (mainChoice) {
        case '1': // Create New Reference
          return await this.handleCreateReference(inputs, phoneNumber, sessionId);
          
        case '2': // Check Reference Status
          return await this.handleCheckStatus(inputs, phoneNumber);
          
        case '3': // My Active References
          return await this.createActiveReferencesList(phoneNumber);
          
        case '4': // Help
          return this.createHelpScreen();
          
        case '0': // Back to Main Menu
          return 'END Thank you for using Empawa Reference Codes!';
          
        default:
          return 'END Invalid selection. Please try again.';
      }
      
    } catch (error) {
      console.error('❌ Error processing USSD reference request:', error);
      return 'END Service temporarily unavailable. Please try again later.';
    }
  }

  // Handle create reference flow
  private static async handleCreateReference(inputs: string[], phoneNumber: string, sessionId: string): Promise<string> {
    if (inputs.length === 1) {
      // Show product category selection
      return this.createProductSelectionMenu();
    }
    
    if (inputs.length === 2) {
      // Show product type selection for chosen category
      const category = inputs[1];
      if (category === '0') return this.createReferenceCodeMenu();
      return this.createProductTypeMenu(category);
    }
    
    if (inputs.length === 3) {
      const category = inputs[1];
      const type = inputs[2];
      
      if (type === '0') return this.createProductSelectionMenu();
      
      // If custom product selected, ask for product name
      if (type === '5') {
        return `CON Enter product name:
Example: Cassava, Yam, etc.
Then press Send`;
      }
      
      // Show price input for predefined product
      const productName = this.getProductName(category, type);
      return this.createPriceInputMenu(productName);
    }
    
    if (inputs.length === 4) {
      const category = inputs[1];
      const type = inputs[2];
      const priceOrName = inputs[3];
      
      // If custom product, this is the product name
      if (type === '5') {
        return this.createPriceInputMenu(priceOrName);
      }
      
      // Otherwise this is the price
      const productName = this.getProductName(category, type);
      const price = priceOrName === '0' ? undefined : priceOrName;
      
      return this.createConfirmationMenu(productName, price);
    }
    
    if (inputs.length === 5) {
      const category = inputs[1];
      const type = inputs[2];
      const input3 = inputs[3];
      const input4 = inputs[4];
      
      let productName: string;
      let price: string | undefined;
      
      // Handle custom product flow vs predefined product flow
      if (type === '5') {
        // Custom product: input3 = productName, input4 = price
        productName = input3;
        price = input4 === '0' ? undefined : input4;
        return this.createConfirmationMenu(productName, price);
      } else {
        // Predefined product: input3 = price, input4 = confirmation choice
        productName = this.getProductName(category, type);
        price = input3 === '0' ? undefined : input3;
        const choice = input4;
        
        if (choice === '1') {
          // Create the reference
          return await this.createReferenceCode(phoneNumber, productName, price);
        } else if (choice === '2') {
          // Edit details - go back to price input
          return this.createPriceInputMenu(productName);
        } else {
          return 'END Reference creation cancelled.';
        }
      }
    }
    
    if (inputs.length === 6) {
      // Custom product confirmation
      const productName = inputs[3];
      const price = inputs[4] === '0' ? undefined : inputs[4];
      const choice = inputs[5];
      
      if (choice === '1') {
        return await this.createReferenceCode(phoneNumber, productName, price);
      } else if (choice === '2') {
        return this.createPriceInputMenu(productName);
      } else {
        return 'END Reference creation cancelled.';
      }
    }
    
    return 'END Invalid input. Please try again.';
  }

  // Handle check status flow  
  private static async handleCheckStatus(inputs: string[], phoneNumber: string): Promise<string> {
    if (inputs.length === 1) {
      return `CON Enter your 6-digit reference code:
Example: ABC123
Then press Send`;
    }
    
    if (inputs.length === 2) {
      const referenceCode = inputs[1].toUpperCase();
      
      if (referenceCode.length !== 6) {
        return 'END Invalid reference code format. Code must be 6 characters.';
      }
      
      try {
        const transaction = await storage.getReferenceTransactionByCode(referenceCode);
        if (!transaction) {
          return `END Reference code ${referenceCode} not found.`;
        }
        
        return this.createReferenceStatusScreen(transaction);
        
      } catch (error) {
        console.error('❌ Error checking reference status:', error);
        return 'END Error checking reference status. Please try again.';
      }
    }
    
    return 'END Invalid input. Please try again.';
  }

  // Create reference code
  private static async createReferenceCode(phoneNumber: string, productName: string, price?: string): Promise<string> {
    try {
      // Find user by phone number
      const user = await storage.getUserByPhone(phoneNumber);
      if (!user) {
        return 'END Please register at empawa.com first to create reference codes.';
      }

      // Generate reference code
      const referenceCode = await ReferenceCodeEngine.generateAutoReference({
        buyerId: user.id,
        productName,
        estimatedPrice: price ? parseFloat(price) : undefined,
        context: 'ussd_request',
        metadata: { 
          ussdRequest: true,
          phoneNumber,
          requestedAt: new Date()
        }
      });

      return this.createReferenceSuccessScreen(referenceCode, productName, price);
      
    } catch (error) {
      console.error('❌ Error creating USSD reference:', error);
      return 'END Error creating reference code. Please try again.';
    }
  }

  // Handle seller confirmation via USSD
  static async handleSellerConfirmation(params: {
    phoneNumber: string;
    referenceCode: string;
    price?: string;
  }): Promise<string> {
    const { phoneNumber, referenceCode, price } = params;
    
    try {
      const transaction = await storage.getReferenceTransactionByCode(referenceCode);
      if (!transaction) {
        return `END Reference ${referenceCode} not found.`;
      }

      // Update transaction status
      await storage.updateReferenceTransaction(transaction.id!, {
        status: 'confirmed',
        actualPrice: price || null,
        sellerContactedAt: new Date(),
        followUpsSent: (transaction.followUpsSent || 0) + 1
      });

      return `END Deal confirmed for reference ${referenceCode}!

Product: ${transaction.productType}
${price ? `Price: GH₵${price}` : ''}

Buyer will be notified. Thank you for using Empawa!`;
      
    } catch (error) {
      console.error('❌ Error confirming USSD deal:', error);
      return 'END Error confirming deal. Please try again.';
    }
  }
}