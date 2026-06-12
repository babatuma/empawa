// Simple translation system for Empawa
// This is a placeholder until proper translation service is implemented

export type SupportedLanguage = 'en' | 'tw' | 'ga' | 'dag' | 'ha';

export const languageNames: Record<SupportedLanguage, string> = {
  en: 'English',
  tw: 'Twi',
  ga: 'Ga',
  dag: 'Dagbani',
  ha: 'Hausa'
};

// Basic translation dictionary (simplified for MVP)
export const translations: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    'hello': 'Hello',
    'welcome': 'Welcome',
    'price': 'Price',
    'buy': 'Buy',
    'sell': 'Sell',
    'message': 'Message',
    'search': 'Search'
  },
  tw: {
    'hello': 'Akwaaba',
    'welcome': 'Akwaaba',
    'price': 'Ebo',
    'buy': 'Tɔ',
    'sell': 'Tɔn',
    'message': 'Nkrasɛm',
    'search': 'Hwehwɛ'
  },
  ga: {
    'hello': 'Bawo',
    'welcome': 'Bawo',
    'price': 'Eboɔ',
    'buy': 'Shi',
    'sell': 'Shen',
    'message': 'Nkrasɛm',
    'search': 'Hwehwɛ'
  },
  dag: {
    // Note: These are placeholder translations
    // Real implementation needs native Dagbani speaker review
    'hello': 'Desiba',
    'welcome': 'Desiba',
    'price': 'Nyuni',
    'buy': 'Nyuya',
    'sell': 'Sayira',
    'message': 'Labasum',
    'search': 'Nyini'
  },
  ha: {
    'hello': 'Sannu',
    'welcome': 'Barka da zuwa',
    'price': 'Farashi',
    'buy': 'Saya',
    'sell': 'Sayarwa',
    'message': 'Saƙo',
    'search': 'Bincika'
  }
};

// Get translation for a key in target language
export function getTranslation(key: string, targetLang: SupportedLanguage): string {
  return translations[targetLang]?.[key] || translations.en[key] || key;
}

// Auto-translate text (simplified mock for MVP)
export function mockTranslateText(text: string, fromLang: SupportedLanguage, toLang: SupportedLanguage): string {
  if (fromLang === toLang) return text;
  
  // Simple keyword replacement for demo
  const words = text.toLowerCase().split(' ');
  const translatedWords = words.map(word => {
    // Find the English equivalent first
    let englishKey = word;
    if (fromLang !== 'en') {
      // Find the key in fromLang that matches this word
      for (const [key, value] of Object.entries(translations[fromLang])) {
        if (value.toLowerCase() === word) {
          englishKey = key;
          break;
        }
      }
    }
    
    // Now translate from English to target language
    return getTranslation(englishKey, toLang);
  });
  
  return translatedWords.join(' ');
}