// Voice Intelligence Service - Multi-language support for Ghana
// Supports Twi, Ga, Hausa, and English with audio responses

interface VoiceCapabilities {
  speechToText(audioData: ArrayBuffer, language?: string): Promise<string>;
  textToSpeech(text: string, language: string, voice?: string): Promise<string>;
  detectLanguage(text: string): Promise<string>;
  translateToEnglish(text: string, sourceLanguage: string): Promise<string>;
  generateLocalResponse(message: string, targetLanguage: string): Promise<string>;
}

interface VoiceCommand {
  command: string;
  language: string;
  confidence: number;
  intent: string;
  entities: Record<string, any>;
}

class GhanaVoiceIntelligence implements VoiceCapabilities {
  
  // Language detection for Ghana's major languages
  async detectLanguage(text: string): Promise<string> {
    const languagePatterns = {
      'twi': ['me', 'wo', 'ɛ', 'ɔ', 'akwaaba', 'medaase', 'yɛ'],
      'ga': ['mi', 'wo', 'ɛ', 'akpe', 'bawo', 'ɔ'],
      'hausa': ['ni', 'ka', 'da', 'na', 'sannu', 'nagode'],
      'english': ['i', 'you', 'the', 'and', 'is', 'hello', 'thank']
    };
    
    const lowerText = text.toLowerCase();
    const scores: Record<string, number> = {};
    
    for (const [lang, patterns] of Object.entries(languagePatterns)) {
      scores[lang] = patterns.filter(pattern => lowerText.includes(pattern)).length;
    }
    
    const detectedLang = Object.entries(scores).reduce((a, b) => scores[a[0]] > scores[b[0]] ? a : b)[0];
    return detectedLang || 'english';
  }

  // Speech-to-text with Ghana language support
  async speechToText(audioData: ArrayBuffer, language?: string): Promise<string> {
    // Placeholder for Web Speech API or external service integration
    // In production, integrate with Google Speech-to-Text or Azure Speech
    console.log('🎤 Processing audio for language:', language);
    
    // Simulated response - replace with real audio processing
    const sampleResponses = {
      'twi': 'Me pɛ rice',
      'ga': 'Mi ba rice',
      'hausa': 'Ina son rice',
      'english': 'I want rice'
    };
    
    return sampleResponses[language as keyof typeof sampleResponses] || 'I want rice';
  }

  // Text-to-speech with local accents and voices
  async textToSpeech(text: string, language: string, voice?: string): Promise<string> {
    // Placeholder for speech synthesis
    // In production, integrate with browser Web Speech API or external TTS service
    console.log('🔊 Generating audio for:', { text: text.substring(0, 50), language, voice });
    
    // Return audio URL placeholder - replace with real audio generation
    return `data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmAaAUee1O3QfDELJHHH9N2QQAoUXrTp66hVFApGn+DyvmAaAUee1O3QfDEKJHHH9N2QQQkUXrTq66hVFApGn+DyvmAaAUee1O3QfDEKJHHH9N2QQQkUXrTq66hVFApGn+DyvmAaAUee1O3QfA==/audio.wav`;
  }

  // Translate local languages to English for processing
  async translateToEnglish(text: string, sourceLanguage: string): Promise<string> {
    const translations: Record<string, Record<string, string>> = {
      'twi': {
        'me pɛ rice': 'I want rice',
        'ɛhe ne rice bo?': 'How much is rice?',
        'akwaaba': 'welcome',
        'medaase': 'thank you'
      },
      'ga': {
        'mi ba rice': 'I want rice',
        'rice bo ɛhe?': 'How much is rice?',
        'akpe': 'thank you'
      },
      'hausa': {
        'ina son rice': 'I want rice',
        'nawa ne rice?': 'How much is rice?',
        'nagode': 'thank you'
      }
    };
    
    const langTranslations = translations[sourceLanguage];
    const lowerText = text.toLowerCase();
    
    for (const [local, english] of Object.entries(langTranslations || {})) {
      if (lowerText.includes(local)) {
        return english;
      }
    }
    
    return text; // Return original if no translation found
  }

  // Generate responses in local languages
  async generateLocalResponse(message: string, targetLanguage: string): Promise<string> {
    const responses: Record<string, Record<string, string>> = {
      'twi': {
        'welcome': 'Akwaaba! Me din de Fatima. Mɛboa wo.',
        'rice_price': 'Rice bo yɛ GH₵8-12. Wo pɛ sellers?',
        'thank_you': 'Medaase paa!',
        'goodbye': 'Nante yie!'
      },
      'ga': {
        'welcome': 'Akwaaba! Mi din ni Fatima. Mi kpa mo.',
        'rice_price': 'Rice bo ɛ GH₵8-12. Mo pɛ sellers?',
        'thank_you': 'Akpe!',
        'goodbye': 'Mi naa!'
      },
      'hausa': {
        'welcome': 'Sannu! Sunana Fatima. Zan taimake ku.',
        'rice_price': 'Rice farashin GH₵8-12. Kuna son sellers?',
        'thank_you': 'Nagode!',
        'goodbye': 'Sai an jima!'
      }
    };
    
    const langResponses = responses[targetLanguage];
    if (langResponses && message in langResponses) {
      return langResponses[message as keyof typeof langResponses];
    }
    
    return message; // Return English if no translation available
  }

  // Process voice commands with intent recognition
  async processVoiceCommand(audioText: string): Promise<VoiceCommand> {
    const language = await this.detectLanguage(audioText);
    const englishText = await this.translateToEnglish(audioText, language);
    
    // Intent detection
    let intent = 'general';
    let entities: Record<string, any> = {};
    
    if (englishText.includes('price') || englishText.includes('cost') || englishText.includes('much')) {
      intent = 'price_inquiry';
    } else if (englishText.includes('seller') || englishText.includes('find') || englishText.includes('who')) {
      intent = 'find_seller';
    } else if (englishText.includes('rice') || englishText.includes('gari') || englishText.includes('plantain')) {
      intent = 'product_inquiry';
      entities.product = englishText.match(/(rice|gari|plantain|tomato|onion)/)?.[0] || 'unknown';
    }
    
    return {
      command: englishText,
      language,
      confidence: 0.85,
      intent,
      entities
    };
  }
}

export const voiceIntelligence = new GhanaVoiceIntelligence();
export type { VoiceCapabilities, VoiceCommand };