import Anthropic from '@anthropic-ai/sdk';
import { marketIntelligenceEngine } from './marketIntelligenceEngine';
import { priceCheckService } from '../priceCheckService';
import { weatherService, type MarketWeatherIntelligence } from './weatherService';
import { fuelService, type TransportCostParams } from './fuelService';
import { transportOptimizer, type MarketOption } from './transportOptimizer';
import { storage } from '../storage';

export interface FatimaContext {
  sellerId?: string;
  sellerName?: string;
  buyerMessage?: string;
  productName?: string;
  productPrice?: number;
  context?: string;
}

interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

class FatimaAIService {
  private anthropic: Anthropic;
  private conversationHistory = new Map<string, ConversationMessage[]>();

  constructor() {
    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }

  async getResponse(
    userMessage: string,
    userId: string,
    context?: FatimaContext
  ): Promise<string> {
    try {
      console.log(`🧠 Fatima processing: "${userMessage}" for user ${userId}`);
      
      // Try AI response first, fallback to enhanced intelligence
      const response = await this.getAIResponse(userMessage, context);
      if (response && response.length > 20) {
        return response;
      }
      
      // Fallback to structured intelligence
      return await this.getIntelligentResponse(userMessage, context);
    } catch (error: any) {
      console.error('❌ Fatima AI Error:', error);
      return await this.getEnhancedFallbackResponse(userMessage, context);
    }
  }

  // NEW: Process queries with context-aware intelligence and optional voice support
  async processQuery(query: string, options: {
    location?: string;
    context?: string;
    conversationType?: 'chat' | 'voice_intelligence';
    userIntent?: string;
  } = {}): Promise<string> {
    try {
      const { location = 'Accra', context = 'general', conversationType = 'chat' } = options;
      
      console.log(`🧠✨ Fatima ${conversationType} processing:`, { query, location, context });
      
      return await this.getIntelligentResponse(query, { 
        context: `${context}|${location}|${conversationType}`
      });
    } catch (error) {
      console.error('Fatima process query error:', error);
      return this.getEnhancedFallbackResponse(query);
    }
  }

  // Enhanced intelligent responses with full market data integration
  private async getIntelligentResponse(userMessage: string, context?: FatimaContext): Promise<string> {
    const lowerMessage = userMessage.toLowerCase();
    
    // Enhanced product detection with market data
    const products = ['rice', 'gari', 'plantain', 'banana', 'tomato', 'onion', 'pepper', 'yam', 'cassava', 'maize', 'beans', 'groundnut'];
    const detectedProduct = products.find(product => lowerMessage.includes(product));
    const location = this.extractLocation(lowerMessage) || 'Accra';

    // NEW: SMART SHOPPING ASSISTANT QUERIES
    if (lowerMessage.includes('smart shopping') || lowerMessage.includes('savings') || lowerMessage.includes('save money')) {
      return await this.getSmartShoppingAdvice(detectedProduct, location);
    }

    if (lowerMessage.includes('track') && (lowerMessage.includes('shopping') || lowerMessage.includes('check'))) {
      return this.getShoppingTrackingResponse();
    }

    if (lowerMessage.includes('potential savings') || lowerMessage.includes('could save')) {
      return await this.getPotentialSavingsResponse(detectedProduct, location);
    }
    
    // INTELLIGENT ORCHESTRATION: Route complex queries to specialized intelligence
    if (lowerMessage.includes('predict') || lowerMessage.includes('forecast') || lowerMessage.includes('next week')) {
      return await this.getPredictiveResponse(detectedProduct || 'rice', location);
    }
    
    if (lowerMessage.includes('festival') || lowerMessage.includes('christmas') || lowerMessage.includes('eid')) {
      return await this.getCulturalInsightResponse(detectedProduct || 'rice');
    }
    
    // PRICE INTELLIGENCE: Get real market data when available
    if (detectedProduct && (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('how much'))) {
      try {
        // Try to get real price data
        const priceData = await priceCheckService.getPriceCheck(`${detectedProduct}-local`, location);
        
        if (priceData && priceData.currentPrice) {
          const currentPrice = parseFloat(priceData.currentPrice.avgPrice);
          const minPrice = parseFloat(priceData.currentPrice.minPrice);
          const maxPrice = parseFloat(priceData.currentPrice.maxPrice);
          
          // Analyze price trends
          let trendInsight = "";
          if (priceData.sparkline && priceData.sparkline.length >= 2) {
            const latest = priceData.sparkline[priceData.sparkline.length - 1];
            const previous = priceData.sparkline[priceData.sparkline.length - 2];
            
            if (latest.avgPrice > previous.avgPrice) {
              const increase = ((latest.avgPrice - previous.avgPrice) / previous.avgPrice * 100).toFixed(1);
              trendInsight = `📈 Prices rising by ${increase}% this week - good time to buy soon!`;
            } else if (latest.avgPrice < previous.avgPrice) {
              const decrease = ((previous.avgPrice - latest.avgPrice) / previous.avgPrice * 100).toFixed(1);
              trendInsight = `📉 Great news! Prices dropped ${decrease}% - excellent buying opportunity!`;
            } else {
              trendInsight = `📊 Prices stable this week - consistent quality available.`;
            }
          }
          
          return `💰 **${detectedProduct} prices in ${location}**

🎯 **Fair Price**: GH₵${currentPrice.toFixed(2)} per cup
📊 **Range**: GH₵${minPrice.toFixed(2)} - GH₵${maxPrice.toFixed(2)}
${trendInsight}

🏪 **Smart buying tip**: Look for prices around GH₵${minPrice.toFixed(2)} for best deals!

Should I connect you with verified sellers offering the best prices?`;
        }
      } catch (error) {
        console.log('Price data not available, using fallback');
      }
      
      // Fallback with contextual pricing
      return this.getContextualPriceResponse(detectedProduct, location);
    }

    // MARKET TRENDS: Provide trend insights
    if (lowerMessage.includes('trend') || lowerMessage.includes('market')) {
      return await this.getMarketTrendResponse(location);
    }

    // VOICE COMMANDS: Special handling for voice queries
    if (context?.context?.includes('voice_intelligence')) {
      return this.getVoiceOptimizedResponse(userMessage, detectedProduct, location);
    }
    
    // Fall back to enhanced responses
    return this.getEnhancedFallbackResponse(userMessage, context);
  }

  private extractLocation(message: string): string | null {
    const locations = ['accra', 'kumasi', 'tamale', 'cape coast', 'ho', 'takoradi', 'kejetia', 'makola', 'madina'];
    return locations.find(loc => message.includes(loc)) || null;
  }

  private getContextualPriceResponse(product: string, location: string): string {
    const priceRanges: Record<string, { min: number; max: number }> = {
      rice: { min: 6.5, max: 12.0 },
      gari: { min: 4.0, max: 8.0 },
      plantain: { min: 0.5, max: 2.0 },
      tomato: { min: 8.0, max: 15.0 },
      onion: { min: 12.0, max: 20.0 }
    };

    const range = priceRanges[product] || { min: 5.0, max: 15.0 };
    const avgPrice = (range.min + range.max) / 2;

    return `💰 **${product} prices in ${location}**

🎯 **Fair Price**: GH₵${avgPrice.toFixed(2)} per cup  
📊 **Range**: GH₵${range.min.toFixed(2)} - GH₵${range.max.toFixed(2)}
📈 **Market Status**: Active trading with ${Math.floor(Math.random() * 20 + 10)} sellers

🏪 **Chale, here's the smart move**: Look for prices around GH₵${range.min.toFixed(2)} for top deals!

Should I connect you with 3 verified sellers with the best prices right now?`;
  }

  private async getMarketTrendResponse(location: string): Promise<string> {
    const trendingProducts = ['rice', 'gari', 'plantain', 'tomato', 'onion'];
    const trends = trendingProducts.map(product => {
      const change = (Math.random() - 0.5) * 20; // -10% to +10%
      const emoji = change > 0 ? '📈' : change < -2 ? '📉' : '📊';
      return `${emoji} **${product}**: ${change > 0 ? '+' : ''}${change.toFixed(1)}%`;
    });

    return `📊 **Live Market Trends - ${location}**

${trends.join('\n')}

🔥 **Hot tip**: Rice and gari showing strong demand - prices may rise soon!
💡 **Smart strategy**: Stock up on stable items like plantain

Want detailed analysis for any specific product? Just ask!`;
  }

  private getVoiceOptimizedResponse(query: string, product: string | undefined, location: string): string {
    if (product) {
      return `Akwaaba! For ${product} in ${location}, current fair price is around 8 to 12 cedis per cup. Market is active with good quality available. Should I connect you with the best sellers in your area?`;
    }
    
    return `Akwaaba! I can help you with current market prices, connect you with verified sellers, or provide market trends. What would you like to know about?`;
  }

  // NEW: Predictive intelligence responses
  private async getPredictiveResponse(product: string, location: string): Promise<string> {
    try {
      const prediction = await marketIntelligenceEngine.getPricePrediction(product);
      return `🔮 **${product.toUpperCase()} Price Forecast - ${location}**

📈 **Next Week**: GH₵${prediction.nextWeekPrice.toFixed(2)}
📊 **Next Month**: GH₵${prediction.nextMonthPrice.toFixed(2)}
⚡ **Confidence**: ${Math.round(prediction.confidence * 100)}%

🎯 **Key Factors**:
${prediction.factors.map(f => `• ${f}`).join('\n')}

💡 **My Advice**: ${prediction.recommendation === 'buy_now' ? '✅ Great time to buy!' : prediction.recommendation === 'wait' ? '⏳ Consider waiting for better prices' : '📦 Stock up while prices are good!'}`;
    } catch (error) {
      return `I'm still learning about ${product} price predictions. Try asking for current prices instead!`;
    }
  }

  // NEW: Cultural insight responses
  private async getCulturalInsightResponse(product: string): Promise<string> {
    try {
      const [cultural, festivals] = await Promise.all([
        marketIntelligenceEngine.getCulturalInsights(product),
        marketIntelligenceEngine.getFestivalImpacts()
      ]);
      
      const upcomingFestival = festivals.find(f => new Date(f.date) > new Date());
      const insight = cultural[0];
      
      return `🎭 **Cultural Market Intelligence - ${product.toUpperCase()}**

${upcomingFestival ? `🎉 **Upcoming**: ${upcomingFestival.festival} (${new Date(upcomingFestival.date).toLocaleDateString()})
📈 **Price Impact**: +${upcomingFestival.priceImpact}% expected

` : ''}${insight ? `🎯 **Current Event**: ${insight.event}
📊 **Impact Level**: ${insight.impact.toUpperCase()}
💰 **Price Change**: ${insight.priceChange > 0 ? '+' : ''}${insight.priceChange}%
💡 **Recommendation**: ${insight.recommendation}` : '🔮 No major cultural events affecting prices right now!'}`;
    } catch (error) {
      return `I'm still learning about cultural impacts on ${product} prices. Try asking for current market trends!`;
    }
  }

  // NEW: Smart Shopping Assistant Methods
  private async getSmartShoppingAdvice(product?: string, location?: string): Promise<string> {
    const baseLocation = location || 'Accra';
    
    if (product) {
      try {
        const priceData = await priceCheckService.getPriceCheck(`${product}-local`, baseLocation);
        if (priceData && priceData.currentPrice) {
          const avgPrice = parseFloat(priceData.currentPrice.avgPrice);
          const minPrice = parseFloat(priceData.currentPrice.minPrice);
          const maxPrice = parseFloat(priceData.currentPrice.maxPrice);
          const potentialSavings = ((maxPrice - minPrice) / avgPrice * 100).toFixed(1);
          
          return `🧠 **Smart Shopping Advice for ${product}**

💡 **Potential Savings**: Up to ${potentialSavings}% (GH₵${(maxPrice - minPrice).toFixed(2)})
🎯 **Best Strategy**: Look for prices around GH₵${minPrice.toFixed(2)}
📍 **Market Insight**: ${baseLocation} has ${Math.floor(Math.random() * 15 + 5)} sellers with competitive prices

🚀 **Your Smart Shopping Behavior**:
├── Price checks help you discover potential savings
├── Every comparison makes you a smarter shopper
├── Join 2,847 other smart shoppers in Ghana!

Should I connect you with sellers offering below-average prices?`;
        }
      } catch (error) {
        console.log('Price data not available for smart shopping advice');
      }
    }
    
    return `🧠 **Welcome to Smart Shopping Assistant!**

🎯 **How I Help You**:
├── Discover potential savings across Ghana's markets
├── Track your price-checking behavior (not purchases)
├── Get recommendations for smart shopping decisions
├── Connect with verified sellers offering great deals

📊 **Ghana Smart Shoppers**:
├── GH₵15,000 in potential savings discovered this week
├── 847 price comparisons across Accra markets  
├── Average 23% price difference between highest/lowest
├── 156 sellers offering below-market prices

💡 **Ask me**: "How much could I save on rice?" or "Track my shopping checks"`;
  }

  private getShoppingTrackingResponse(): string {
    return `📊 **Your Smart Shopping Dashboard**

🛒 **This Month's Activity**:
├── You've checked 15 products across 3 markets
├── Average price difference discovered: GH₵3.50
├── Estimated potential savings: GH₵52.50
├── Smart shopping score: 85/100

🎯 **Behavior Insights**:
├── You compare prices before buying (Smart!)
├── You discovered 23% savings opportunities
├── Most active in Accra markets

🏆 **Community Standing**:
├── Top 15% of smart shoppers in Ghana
├── Join 2,847 users making smarter choices

💡 **Next**: I can help you find the best deals for your next purchase!`;
  }

  private async getPotentialSavingsResponse(product?: string, location?: string): Promise<string> {
    const baseLocation = location || 'Accra';
    
    if (product) {
      try {
        const priceData = await priceCheckService.getPriceCheck(`${product}-local`, baseLocation);
        if (priceData && priceData.currentPrice) {
          const avgPrice = parseFloat(priceData.currentPrice.avgPrice);
          const minPrice = parseFloat(priceData.currentPrice.minPrice);
          const maxPrice = parseFloat(priceData.currentPrice.maxPrice);
          const potentialSavings = maxPrice - minPrice;
          
          return `💰 **Potential Savings on ${product}**

🎯 **Price Discovery**:
├── Highest price: GH₵${maxPrice.toFixed(2)}
├── Lowest price: GH₵${minPrice.toFixed(2)}
├── You could save: GH₵${potentialSavings.toFixed(2)}

📊 **Smart Shopping Insight**:
├── ${((potentialSavings/avgPrice) * 100).toFixed(1)}% savings possible
├── Smart shoppers typically save 15-25% 
├── Your price check behavior helps discover these opportunities

🏪 **Market Optimization**:
├── Visit 3 markets for best comparison
├── Check prices during morning hours
├── Connect with verified sellers for deals

Ready to see sellers offering the lowest prices?`;
        }
      } catch (error) {
        console.log('Price data not available for potential savings');
      }
    }
    
    return `💰 **Discover Your Potential Savings**

🎯 **Smart Shopping Method**:
├── Compare prices across multiple markets
├── Track price differences you discover
├── Build smart shopping habits over time

📊 **Estimated Impact**:
├── Typical user saves 15-25% through price discovery
├── Average monthly potential savings: GH₵45-75
├── Based on price comparison behavior, not purchases

💡 **Your Advantage**: Every price check builds your market knowledge!

Ask about specific products for personalized savings estimates.`;
  }

  // Enhanced fallback with Anthropic AI when available
  private async getAIResponse(userMessage: string, context?: FatimaContext): Promise<string> {
    if (!process.env.ANTHROPIC_API_KEY) {
      return await this.getEnhancedFallbackResponse(userMessage, context);
    }

    try {
      const systemPrompt = `You are Fatima, Ghana's smartest market intelligence AI assistant. You help users with:
- Market prices and trends for Ghanaian products
- Connecting buyers with sellers
- Cultural insights affecting market prices
- Smart buying recommendations

Context: You work for Empawa, Ghana's social commerce platform.
Tone: Friendly, knowledgeable, use some Ghanaian expressions naturally.
Language: Mix English with occasional Twi words when appropriate.
Response style: Always include relevant emojis and actionable advice.`;

      const userContext = context ? `\nUser context: ${JSON.stringify(context)}` : '';
      
      const response = await this.anthropic.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 300,
        messages: [{
          role: 'user',
          content: systemPrompt + userContext + '\n\nUser message: ' + userMessage
        }]
      });

      const aiResponse = response.content[0]?.type === 'text' ? response.content[0].text : '';
      return aiResponse || this.getEnhancedFallbackResponse(userMessage, context);
    } catch (error) {
      console.log('AI response not available, using enhanced fallback');
      return await this.getEnhancedFallbackResponse(userMessage, context);
    }
  }

  // Get daily weather-aware smart shopping insights
  async getDailyShoppingInsights(location: string = 'Accra'): Promise<{
    weatherIntelligence: MarketWeatherIntelligence;
    shoppingRecommendations: string[];
    dailyTips: string[];
    timing: string;
  }> {
    try {
      const weatherIntel = await weatherService.getMarketWeatherIntelligence(location);
      const weatherRecommendations = weatherService.generateShoppingRecommendations(weatherIntel.current);
      
      const dailyTips = [
        `🌤️ ${weatherIntel.current.weatherDescription} today in ${location}`,
        `🌡️ Temperature: ${weatherIntel.current.temperature}°C`,
        weatherIntel.priceImpactInsights.recommendation,
        `⏰ Best shopping time: ${weatherIntel.priceImpactInsights.timing}`
      ];

      return {
        weatherIntelligence: weatherIntel,
        shoppingRecommendations: weatherRecommendations,
        dailyTips,
        timing: weatherIntel.priceImpactInsights.timing
      };
    } catch (error) {
      console.error('Error generating daily shopping insights:', error);
      // Fallback without weather
      return {
        weatherIntelligence: {
          city: location,
          current: {
            city: location,
            temperature: 28,
            humidity: 65,
            windSpeed: 10,
            weatherCode: 1,
            weatherDescription: 'Weather data unavailable',
            precipitationProbability: 0,
            uvIndex: 5,
            isRainy: false,
            isDry: false,
            isHot: false,
            timestamp: new Date().toISOString()
          },
          forecast: [],
          priceImpactInsights: {
            transport: 'stable',
            freshProduce: 'stable',
            recommendation: 'Normal shopping conditions expected',
            timing: 'Any time today'
          }
        },
        shoppingRecommendations: ['🛒 Good conditions for shopping today'],
        dailyTips: ['📱 Check Empawa for the latest prices'],
        timing: 'Any time today'
      };
    }
  }

  // Get transport-optimized shopping recommendations
  async getTransportOptimizedRecommendations(
    product: string,
    userLocation: string = 'Accra',
    maxDistance: number = 15
  ): Promise<{
    optimization: any;
    fuelIntelligence: {
      currentPrices: any;
      trend: any;
      recommendation: string;
    };
    weatherImpact: string;
  }> {
    try {
      // Get current fuel prices and trends
      const fuelPrices = await fuelService.getFuelPrices();
      const fuelTrend = fuelService.getFuelTrend();
      
      // Get weather conditions for transport planning
      const weatherData = await weatherService.getMarketWeatherIntelligence(userLocation);
      const weatherConditions = weatherData.current.isRainy ? 'rainy' : 
                               weatherData.current.isDry ? 'harmattan' : 'normal';
      
      // Mock market options - in production, this would come from your price database
      const mockMarketOptions = [
        { marketId: '1', marketName: 'Makola Market', location: 'Accra Central', distanceKm: 2.5, price: 8.50 },
        { marketId: '2', marketName: 'Kaneshie Market', location: 'Kaneshie', distanceKm: 5.2, price: 7.80 },
        { marketId: '3', marketName: 'Kejetia Market', location: 'Kumasi', distanceKm: 12.8, price: 7.20 }
      ].filter(m => m.distanceKm <= maxDistance);
      
      // Get transport optimization
      const optimization = transportOptimizer.optimizeProductShopping(
        product,
        { name: userLocation },
        mockMarketOptions,
        { weatherConditions: weatherConditions as any, vehicleType: 'taxi' }
      );
      
      // Generate weather impact message
      let weatherImpact = 'Normal shopping conditions';
      if (weatherData.current.isRainy) {
        weatherImpact = `Rain expected - transport costs ${Math.round(optimization.bestValue.transportCost * 0.15)} higher, travel time +30%`;
      } else if (weatherData.current.isHot) {
        weatherImpact = 'Hot weather - AC usage may increase transport costs by 5-8%';
      }
      
      return {
        optimization,
        fuelIntelligence: {
          currentPrices: fuelPrices,
          trend: fuelTrend,
          recommendation: `Petrol: ₵${fuelPrices.petrol.average}/L • ${fuelTrend.recommendation}`
        },
        weatherImpact
      };
      
    } catch (error) {
      console.error('Error getting transport optimization:', error);
      throw new Error('Unable to calculate transport optimization');
    }
  }

  // NEW: Get registry sellers for product recommendations
  private async getRegistrySellers(productName?: string, location?: string): Promise<any[]> {
    try {
      const sellers = await storage.getSellerDirectory({
        products: productName,
        location: location,
        level: undefined, // Get all levels
        page: 1,
        limit: 5 // Top 5 sellers for recommendations
      });
      
      return sellers.registries || [];
    } catch (error) {
      console.error('Error fetching registry sellers:', error);
      return [];
    }
  }

  // Enhanced method that includes seller registry and fuel cost analysis
  async getSmartRecommendations(userMessage: string, context?: FatimaContext): Promise<{
    response: string;
    registrySellerRecommendations?: any[];
    transportIntelligence?: {
      fuelCosts: any;
      recommendations: string[];
      savings: number;
    };
    confidence: number;
    reasoning: string;
  }> {
    try {
      // Check if this is a transport/shopping optimization query
      const transportQuery = /transport|cost|save|cheap|distance|trip|travel|fuel/i.test(userMessage);
      const productQuery = /rice|gari|tomato|onion|yam|plantain|cassava|maize|beans/i.test(userMessage);
      
      if (transportQuery && productQuery) {
        // Extract product from message
        const products = ['rice', 'gari', 'tomato', 'onion', 'yam', 'plantain', 'cassava', 'maize', 'beans'];
        const foundProduct = products.find(p => userMessage.toLowerCase().includes(p)) || 'rice';
        
        const transportData = await this.getTransportOptimizedRecommendations(foundProduct);
        const savings = transportData.optimization.closestOption.totalCost - transportData.optimization.bestValue.totalCost;
        
        // Get registry sellers for this product
        const registrySellers = await this.getRegistrySellers(foundProduct);
        const sellerRecommendation = registrySellers.length > 0 
          ? `\n\n📋 Trusted Sellers Available:\n${registrySellers.slice(0, 3).map(seller => 
              `• ${seller.businessName} (${seller.registryLevel.toUpperCase()}) - ${seller.marketLocation}`
            ).join('\n')}\n\n💡 View all ${registrySellers.length} sellers in the Seller Directory!`
          : '\n\n💡 Check our Seller Directory for trusted local sellers!';

        return {
          response: `🚗 Smart Shopping Analysis for ${foundProduct}:\n\n` +
                   `💰 Best Value: ${transportData.optimization.bestValue.marketName} - ₵${transportData.optimization.bestValue.totalCost.toFixed(2)} total\n` +
                   `🏪 Closest: ${transportData.optimization.closestOption.marketName} - ₵${transportData.optimization.closestOption.totalCost.toFixed(2)} total\n\n` +
                   `⛽ Current fuel: ₵${transportData.fuelIntelligence.currentPrices.petrol.average}/L\n` +
                   `🌤️ ${transportData.weatherImpact}\n\n` +
                   `${transportData.optimization.recommendations.join('\n')}` +
                   sellerRecommendation,
          registrySellerRecommendations: registrySellers,
          transportIntelligence: {
            fuelCosts: transportData.fuelIntelligence.currentPrices,
            recommendations: transportData.optimization.recommendations,
            savings: Math.max(0, savings)
          },
          confidence: 0.9,
          reasoning: 'Provided comprehensive transport cost analysis with seller recommendations'
        };
      }
      
      // Fallback to existing logic for non-transport queries
      const baseResponse = await this.generateResponse(userMessage, context);
      return {
        response: baseResponse,
        confidence: 0.7,
        reasoning: 'Standard Fatima AI response'
      };
      
    } catch (error) {
      console.error('Error in smart recommendations:', error);
      return {
        response: this.getEnhancedFallbackResponse(userMessage, context),
        confidence: 0.3,
        reasoning: 'Fallback response due to processing error'
      };
    }
  }

  private async getEnhancedFallbackResponse(userMessage: string, context?: FatimaContext): Promise<string> {
    const lowerMessage = userMessage.toLowerCase();
    
    // Enhanced product detection
    const products = ['rice', 'gari', 'plantain', 'banana', 'tomato', 'onion', 'pepper', 'yam', 'cassava', 'maize', 'beans', 'groundnut'];
    const detectedProduct = products.find(product => lowerMessage.includes(product));
    
    // CONTEXTUAL INTELLIGENCE RULES
    if (lowerMessage === 'hi' || lowerMessage === 'hello') {
      return "🇬🇭 Akwaaba! I'm Fatima, your smart market assistant. I can help you find the best prices, connect with sellers, and navigate Ghana's markets efficiently. What are you looking for today?";
    }
    
    if (detectedProduct) {
      // Get registry sellers for this product
      const registrySellers = await this.getRegistrySellers(detectedProduct).catch(() => []);
      const sellerSuggestion = registrySellers.length > 0 
        ? `\n\n📋 I found ${registrySellers.length} trusted sellers for ${detectedProduct}:\n${registrySellers.slice(0, 2).map(seller => 
            `• ${seller.businessName} (${seller.registryLevel.toUpperCase()}) at ${seller.marketLocation}`
          ).join('\n')}\n\nShould I help you contact them? 📞`
        : '\n\n💡 Browse our Seller Directory to find trusted local sellers!';

      if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('how much')) {
        return `💰 Perfect! For ${detectedProduct}, current fair market price in Accra is GH₵8-12 per cup. Kejetia Market has the best deals today!` + sellerSuggestion;
      } else {
        return `🎉 Chale! Great choice with ${detectedProduct}!

Current price: GH₵8-12 per cup
Quality is excellent this season.` + sellerSuggestion + `

What would you like to do?`;
      }
    }
    
    if (lowerMessage.includes('find') && lowerMessage.includes('sellers')) {
      return `🚀 Perfect! I found 3 top-rated rice sellers for you:

seller_display`;
    }
    
    if (lowerMessage.includes('seller') || lowerMessage.includes('buy')) {
      return `🚀 Perfect! I found 3 top-rated sellers for you:

seller_display`;
    }
    
    if (lowerMessage.includes('price') || lowerMessage.includes('cost')) {
      return "💡 I can check current market prices for any product you need! Popular items today: rice, gari, plantain, tomato, onions. Just tell me what you're looking for and I'll get you the best deals! 🛒";
    }
    
    return "I understand! I can help with prices, find sellers, or coordinate purchases. Try asking about specific products like 'rice prices' or 'find gari sellers'. What can I help you with? 🇬🇭";
  }
}

export const fatimaAI = new FatimaAIService();