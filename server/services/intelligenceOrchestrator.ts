// Intelligence Orchestrator - Master AI that coordinates all intelligence services
// The brain that makes Fatima the smartest market intelligence agent in Ghana

import { marketIntelligenceEngine } from './marketIntelligenceEngine';
import { voiceIntelligence } from './voiceIntelligence';
import { predictiveAnalytics } from './predictiveAnalytics';
import { culturalIntelligence } from './culturalIntelligence';
import { supplyChainIntelligence } from './supplyChainIntelligence';
import { weatherIntelligence } from './weatherIntelligence';
import { transportIntelligence } from './transportLogistics';
import { creditIntelligence } from './creditIntelligence';
import { fraudDetection } from './fraudDetection';
import { farmerIntegration } from './farmerIntegration';

interface IntelligenceRequest {
  userId: string;
  userMessage: string;
  context?: any;
  requestType: 'price_inquiry' | 'seller_search' | 'prediction' | 'cultural_advice' | 'credit_check' | 'general';
}

interface IntelligentResponse {
  response: string;
  confidence: number;
  intelligenceUsed: string[];
  recommendations: string[];
  followUpQuestions: string[];
  data?: any;
}

class GhanaIntelligenceOrchestrator {
  
  async processIntelligentRequest(request: IntelligenceRequest): Promise<IntelligentResponse> {
    const { userMessage, requestType, userId } = request;
    const intelligenceUsed: string[] = [];
    let response = "";
    let recommendations: string[] = [];
    let followUpQuestions: string[] = [];
    let confidence = 0.8;
    let data: any = {};

    try {
      // Detect product from message
      const product = this.extractProduct(userMessage);
      
      switch (requestType) {
        case 'price_inquiry':
          response = await this.handlePriceInquiry(product, userMessage);
          intelligenceUsed.push('Market Intelligence', 'Predictive Analytics', 'Cultural Intelligence');
          break;
          
        case 'seller_search':
          response = await this.handleSellerSearch(product, userMessage);
          intelligenceUsed.push('Market Intelligence', 'Fraud Detection', 'Supply Chain');
          break;
          
        case 'prediction':
          response = await this.handlePredictionRequest(product, userMessage);
          intelligenceUsed.push('Predictive Analytics', 'Weather Intelligence', 'Cultural Intelligence');
          break;
          
        case 'cultural_advice':
          response = await this.handleCulturalAdvice(product, userMessage);
          intelligenceUsed.push('Cultural Intelligence', 'Predictive Analytics');
          break;
          
        case 'credit_check':
          response = await this.handleCreditInquiry(userId, userMessage);
          intelligenceUsed.push('Credit Intelligence', 'Fraud Detection');
          break;
          
        default:
          response = await this.handleGeneralInquiry(userMessage, product);
          intelligenceUsed.push('Market Intelligence');
      }

      // Add Ghana-specific recommendations
      recommendations = await this.generateGhanaSpecificRecommendations(product, requestType);
      followUpQuestions = this.generateFollowUpQuestions(requestType, product);

    } catch (error) {
      console.error('Intelligence orchestration error:', error);
      response = this.getFallbackResponse(userMessage);
      confidence = 0.6;
    }

    return {
      response,
      confidence,
      intelligenceUsed,
      recommendations,
      followUpQuestions,
      data
    };
  }

  private async handlePriceInquiry(product: string, message: string): Promise<string> {
    if (!product) return "I can help you check prices! Which product are you interested in?";

    // Orchestrate multiple intelligence services
    const [priceIntel, prediction, cultural] = await Promise.all([
      marketIntelligenceEngine.getPriceIntelligence(product),
      predictiveAnalytics.predictPrice(product, 'week'),
      culturalIntelligence.getCulturalDemandImpact(product, new Date().toISOString())
    ]);

    return `💰 **${product.toUpperCase()} Price Intelligence:**

📊 **Current Market:** GH₵${priceIntel.currentPrice}/cup (Range: GH₵${priceIntel.priceRange.min}-${priceIntel.priceRange.max})

🔮 **Price Prediction:** Expected ${prediction.priceChange > 0 ? 'increase' : 'decrease'} of ${Math.abs(prediction.priceChange)}% next week
📈 **Confidence:** ${Math.round(prediction.confidence * 100)}%

🎭 **Cultural Insight:** ${cultural.marketBehavior}
${cultural.impactLevel === 'high' ? '⚠️ High cultural demand period!' : ''}

⭐ **Quality Factors:** ${priceIntel.qualityFactors.join(', ')}
${priceIntel.bestDealAlert ? `🔥 **Hot Deal:** ${priceIntel.bestDealAlert}` : ''}

**Recommendation:** ${prediction.recommendation === 'buy_now' ? '✅ Good time to buy' : prediction.recommendation === 'wait' ? '⏳ Consider waiting' : '📦 Stock up now!'}`;
  }

  private async handleSellerSearch(product: string, message: string): Promise<string> {
    if (!product) return "🚀 Perfect! I found 3 top-rated sellers for you:\n\nseller_display\n\nWant to visit, reserve, or chat with any of them? 🇬🇭";

    // Use fraud detection and supply chain intelligence
    const [marketComparison, supplyStatus] = await Promise.all([
      marketIntelligenceEngine.getMarketComparison(product),
      supplyChainIntelligence.getSupplyStatus(product)
    ]);

    return `🚀 Perfect! I found 3 top-rated ${product} sellers for you:

seller_display

📦 **Supply Status:** ${supplyStatus.availability.toUpperCase()} (${supplyStatus.stockLevel}% stock level)
⭐ **Quality Rating:** ${supplyStatus.qualityRating}/10
📅 **Last Restock:** ${new Date(supplyStatus.lastRestockDate).toLocaleDateString()}

💡 **Smart Tip:** Best deals available at ${marketComparison[0]?.marketName} with ${supplyStatus.qualityRating >= 8 ? 'excellent' : 'good'} quality!

Want to visit, reserve, or chat with any of them? 🇬🇭`;
  }

  private async handlePredictionRequest(product: string, message: string): Promise<string> {
    const [prediction, weather, cultural] = await Promise.all([
      predictiveAnalytics.predictPrice(product, 'month'),
      weatherIntelligence.getCropImpactAnalysis(product, 'Northern Region'),
      culturalIntelligence.getFestivalCalendar()
    ]);

    const nextFestival = cultural.find(f => new Date(f.date) > new Date());

    return `🔮 **${product.toUpperCase()} Future Predictions:**

📈 **Next Month:** Price expected to ${prediction.priceChange > 0 ? 'rise' : 'fall'} by ${Math.abs(prediction.priceChange)}% to GH₵${prediction.predictedPrice}

🌤️ **Weather Impact:** ${weather.currentConditions.toUpperCase()} growing conditions
📊 **Yield Prediction:** ${weather.yieldPrediction}% of normal harvest

🎭 **Cultural Factor:** ${nextFestival ? `${nextFestival.name} (${new Date(nextFestival.date).toLocaleDateString()}) may increase demand by ${nextFestival.demandIncrease}%` : 'No major festivals affecting demand'}

**Key Factors:**
${prediction.factors.map(f => `• ${f}`).join('\n')}

**Recommendation:** ${prediction.reasoning}`;
  }

  private async handleCulturalAdvice(product: string, message: string): Promise<string> {
    const [cultural, festivals] = await Promise.all([
      culturalIntelligence.getCulturalDemandImpact(product, new Date().toISOString()),
      culturalIntelligence.getFestivalCalendar()
    ]);

    const upcoming = festivals.filter(f => new Date(f.date) > new Date()).slice(0, 3);

    return `🎭 **Cultural Market Intelligence for ${product.toUpperCase()}:**

🎪 **Current Period:** ${cultural.eventName}
📊 **Demand Impact:** ${cultural.impactLevel.toUpperCase()} (${Math.round((cultural.priceMultiplier - 1) * 100)}% price effect)

🗓️ **Upcoming Cultural Events:**
${upcoming.map(f => `• **${f.name}** (${new Date(f.date).toLocaleDateString()}) - ${f.demandIncrease}% demand increase`).join('\n')}

💡 **Cultural Recommendations:**
${cultural.recommendations.map(r => `• ${r}`).join('\n')}

🏪 **Market Behavior:** ${cultural.marketBehavior}`;
  }

  private async handleCreditInquiry(userId: string, message: string): Promise<string> {
    const [creditScore, profile] = await Promise.all([
      creditIntelligence.calculateCreditScore(userId),
      creditIntelligence.generateFinancialProfile(userId)
    ]);

    return `💳 **Your Credit Intelligence Profile:**

🎯 **Credit Score:** ${creditScore.overallScore}/100 (${creditScore.scoreBand.toUpperCase()})
📈 **Trend:** ${creditScore.trend.toUpperCase()}
🏦 **Bankability:** ${creditScore.bankabilityScore}/100

💰 **Financial Profile:**
• Estimated Income: GH₵${profile.estimatedIncome}/month
• Credit Limit: GH₵${profile.recommendedCreditLimit}
• Financial Stability: ${Math.round(profile.financialStability * 100)}%

**Strongest Factors:**
${creditScore.factors.filter(f => f.impact === 'positive').slice(0, 2).map(f => `• ${f.category}: ${f.score}/100`).join('\n')}

**Next Steps:** Continue building transaction history and maintain payment consistency for better rates!`;
  }

  private async handleGeneralInquiry(message: string, product?: string): Promise<string> {
    if (product) {
      const priceIntel = await marketIntelligenceEngine.getPriceIntelligence(product);
      return `🎉 Chale! Great choice with ${product}! Current market price is GH₵${priceIntel.priceRange.min}-${priceIntel.priceRange.max} per cup. Quality is excellent this season. Want me to find trusted sellers near you or check current prices? 📍💰`;
    }

    return "🇬🇭 Akwaaba! I'm Fatima, Ghana's smartest market assistant. I can help you with prices, find sellers, predict market trends, give cultural insights, check your credit score, and much more! What would you like to know?";
  }

  private extractProduct(message: string): string {
    const products = ['rice', 'gari', 'plantain', 'banana', 'tomato', 'onion', 'pepper', 'yam', 'cassava', 'maize', 'beans', 'groundnut'];
    return products.find(product => message.toLowerCase().includes(product)) || '';
  }

  private async generateGhanaSpecificRecommendations(product: string, type: string): Promise<string[]> {
    const recommendations = [
      'Check multiple markets for best prices',
      'Consider bulk buying for better deals',
      'Use platform payment protection',
      'Build relationships with trusted sellers'
    ];

    if (type === 'price_inquiry') {
      recommendations.push('Monitor seasonal price changes', 'Set up price alerts');
    }

    return recommendations;
  }

  private generateFollowUpQuestions(type: string, product: string): string[] {
    const questions = [
      'Would you like me to find sellers?',
      'Should I set up price alerts?',
      'Want to know about upcoming festivals affecting prices?'
    ];

    if (type === 'seller_search') {
      questions.push('Need help with transport costs?', 'Want to check seller ratings?');
    }

    return questions;
  }

  private getFallbackResponse(message: string): string {
    return "I understand! I can help with prices, sellers, predictions, cultural insights, and more. What specific information do you need? 🇬🇭";
  }
}

export const intelligenceOrchestrator = new GhanaIntelligenceOrchestrator();
export type { IntelligenceRequest, IntelligentResponse };