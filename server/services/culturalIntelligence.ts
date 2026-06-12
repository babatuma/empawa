// Cultural Intelligence Engine - Ghana's festivals, traditions, and market patterns
// Integrates cultural events, religious observances, and regional preferences

interface CulturalIntelligence {
  getFestivalCalendar(): Promise<FestivalEvent[]>;
  getCulturalDemandImpact(product: string, date: string): Promise<CulturalImpact>;
  getRegionalPreferences(region: string): Promise<RegionalPreference>;
  getReligiousEventImpact(event: string, product: string): Promise<ReligiousImpact>;
  getCookingTraditions(product: string): Promise<CookingTradition[]>;
  getMarketDayIntelligence(location: string): Promise<MarketDayInfo>;
}

interface FestivalEvent {
  name: string;
  date: string;
  region: string[];
  type: 'traditional' | 'religious' | 'national';
  productsAffected: string[];
  demandIncrease: number;
  duration: number;
  preparationPeriod: number;
}

interface CulturalImpact {
  eventName: string;
  impactLevel: 'high' | 'medium' | 'low';
  priceMultiplier: number;
  demandPattern: string;
  marketBehavior: string;
  recommendations: string[];
}

interface RegionalPreference {
  region: string;
  preferredProducts: string[];
  cookingStyles: string[];
  marketDays: string[];
  culturalNotes: string[];
  languagePreference: string;
}

interface ReligiousImpact {
  event: string;
  religion: string;
  fastingPeriod?: boolean;
  feastingPeriod?: boolean;
  dietaryRestrictions: string[];
  increasedDemand: string[];
  decreasedDemand: string[];
}

interface CookingTradition {
  dish: string;
  occasion: string;
  ingredients: string[];
  region: string;
  seasonality: string;
  culturalSignificance: string;
}

interface MarketDayInfo {
  location: string;
  mainMarketDays: string[];
  peakHours: string[];
  culturalPractices: string[];
  bestDealTimes: string[];
  crowdPatterns: string;
}

class GhanaCulturalIntelligence implements CulturalIntelligence {
  
  // Comprehensive Ghana festival calendar
  async getFestivalCalendar(): Promise<FestivalEvent[]> {
    return [
      {
        name: 'Christmas & New Year',
        date: '2025-12-25',
        region: ['All Ghana'],
        type: 'religious',
        productsAffected: ['rice', 'chicken', 'drinks', 'oil', 'spices'],
        demandIncrease: 35,
        duration: 7,
        preparationPeriod: 14
      },
      {
        name: 'Homowo Festival',
        date: '2025-08-15',
        region: ['Greater Accra'],
        type: 'traditional',
        productsAffected: ['palm_nut_soup_ingredients', 'fish', 'corn'],
        demandIncrease: 25,
        duration: 3,
        preparationPeriod: 7
      },
      {
        name: 'Yam Festival (Odwira)',
        date: '2025-09-20',
        region: ['Eastern Region', 'Ashanti'],
        type: 'traditional',
        productsAffected: ['yam', 'palm_oil', 'pepper'],
        demandIncrease: 40,
        duration: 2,
        preparationPeriod: 5
      },
      {
        name: 'Eid al-Fitr',
        date: '2025-04-10',
        region: ['Northern Region', 'Upper East', 'Upper West'],
        type: 'religious',
        productsAffected: ['rice', 'meat', 'dates', 'milk'],
        demandIncrease: 30,
        duration: 3,
        preparationPeriod: 10
      },
      {
        name: 'Damba Festival',
        date: '2025-05-15',
        region: ['Northern Region'],
        type: 'traditional',
        productsAffected: ['rice', 'meat', 'kola_nuts'],
        demandIncrease: 20,
        duration: 2,
        preparationPeriod: 7
      },
      {
        name: 'Easter',
        date: '2025-04-20',
        region: ['All Ghana'],
        type: 'religious',
        productsAffected: ['fish', 'vegetables', 'fruits'],
        demandIncrease: 15,
        duration: 4,
        preparationPeriod: 3
      }
    ];
  }

  // Cultural demand impact analysis
  async getCulturalDemandImpact(product: string, date: string): Promise<CulturalImpact> {
    const festivals = await this.getFestivalCalendar();
    const targetDate = new Date(date);
    
    // Find relevant festivals within impact period
    const relevantFestivals = festivals.filter(festival => {
      const festivalDate = new Date(festival.date);
      const daysDiff = Math.abs((targetDate.getTime() - festivalDate.getTime()) / (1000 * 60 * 60 * 24));
      return daysDiff <= festival.preparationPeriod && festival.productsAffected.includes(product);
    });

    if (relevantFestivals.length > 0) {
      const festival = relevantFestivals[0];
      return {
        eventName: festival.name,
        impactLevel: festival.demandIncrease > 25 ? 'high' : festival.demandIncrease > 15 ? 'medium' : 'low',
        priceMultiplier: 1 + (festival.demandIncrease / 100),
        demandPattern: `Demand increases ${festival.demandIncrease}% during ${festival.name}`,
        marketBehavior: 'Bulk buying, family purchases, gift giving',
        recommendations: [
          `Stock up ${festival.preparationPeriod} days before ${festival.name}`,
          'Expect higher prices and limited availability',
          'Consider buying from wholesale markets',
          'Quality expectations are higher during festivals'
        ]
      };
    }

    return {
      eventName: 'Normal period',
      impactLevel: 'low',
      priceMultiplier: 1,
      demandPattern: 'Regular daily consumption',
      marketBehavior: 'Standard purchasing patterns',
      recommendations: ['Good time for regular purchases', 'Stable prices expected']
    };
  }

  // Regional preferences and cultural patterns
  async getRegionalPreferences(region: string): Promise<RegionalPreference> {
    const preferences = {
      'Greater Accra': {
        region: 'Greater Accra',
        preferredProducts: ['rice', 'gari', 'plantain', 'fish', 'tomatoes'],
        cookingStyles: ['jollof_rice', 'waakye', 'banku', 'kelewele'],
        marketDays: ['Tuesday', 'Thursday', 'Saturday'],
        culturalNotes: ['Ga and Dangme traditions', 'Coastal seafood preference', 'Urban lifestyle'],
        languagePreference: 'English/Ga'
      },
      'Ashanti': {
        region: 'Ashanti',
        preferredProducts: ['fufu_ingredients', 'palm_oil', 'yam', 'plantain'],
        cookingStyles: ['fufu', 'ampesi', 'palm_nut_soup'],
        marketDays: ['Wednesday', 'Saturday'],
        culturalNotes: ['Rich cultural traditions', 'Gold and kente culture', 'Traditional foods'],
        languagePreference: 'English/Twi'
      },
      'Northern Region': {
        region: 'Northern Region',
        preferredProducts: ['rice', 'millet', 'beans', 'groundnuts', 'meat'],
        cookingStyles: ['tuo_zaafi', 'rice_dishes', 'meat_stews'],
        marketDays: ['Friday', 'Sunday'],
        culturalNotes: ['Islamic traditions', 'Cattle and farming culture', 'Communal eating'],
        languagePreference: 'English/Hausa/Dagbani'
      }
    };

    return preferences[region as keyof typeof preferences] || preferences['Greater Accra'];
  }

  // Religious event market impact
  async getReligiousEventImpact(event: string, product: string): Promise<ReligiousImpact> {
    const religiousEvents = {
      'Ramadan': {
        event: 'Ramadan',
        religion: 'Islam',
        fastingPeriod: true,
        feastingPeriod: false,
        dietaryRestrictions: ['halal_only'],
        increasedDemand: ['dates', 'milk', 'rice', 'meat'],
        decreasedDemand: ['alcohol', 'pork']
      },
      'Christmas': {
        event: 'Christmas',
        religion: 'Christianity',
        fastingPeriod: false,
        feastingPeriod: true,
        dietaryRestrictions: [],
        increasedDemand: ['rice', 'chicken', 'drinks', 'fruits'],
        decreasedDemand: []
      },
      'Easter': {
        event: 'Easter',
        religion: 'Christianity',
        fastingPeriod: false,
        feastingPeriod: true,
        dietaryRestrictions: ['no_meat_friday'],
        increasedDemand: ['fish', 'vegetables'],
        decreasedDemand: ['meat']
      }
    };

    return religiousEvents[event as keyof typeof religiousEvents] || religiousEvents['Christmas'];
  }

  // Traditional cooking knowledge
  async getCookingTraditions(product: string): Promise<CookingTradition[]> {
    const traditions = {
      'rice': [
        {
          dish: 'Jollof Rice',
          occasion: 'Celebrations, parties',
          ingredients: ['rice', 'tomatoes', 'onions', 'spices'],
          region: 'All Ghana',
          seasonality: 'Year-round',
          culturalSignificance: 'National dish, symbol of celebration'
        },
        {
          dish: 'Waakye',
          occasion: 'Daily meals, breakfast',
          ingredients: ['rice', 'beans', 'millet_leaves'],
          region: 'Greater Accra, Northern',
          seasonality: 'Year-round',
          culturalSignificance: 'Popular street food, affordable nutrition'
        }
      ],
      'yam': [
        {
          dish: 'Ampesi',
          occasion: 'Daily meals, traditional gatherings',
          ingredients: ['yam', 'plantain', 'palm_oil', 'pepper'],
          region: 'Ashanti, Central',
          seasonality: 'Yam season (September-December)',
          culturalSignificance: 'Traditional Akan dish, cultural heritage'
        }
      ]
    };

    return traditions[product as keyof typeof traditions] || [];
  }

  // Market day intelligence
  async getMarketDayIntelligence(location: string): Promise<MarketDayInfo> {
    const marketInfo = {
      'Kejetia Market': {
        location: 'Kejetia Market, Kumasi',
        mainMarketDays: ['Tuesday', 'Thursday', 'Saturday'],
        peakHours: ['6:00-9:00', '16:00-18:00'],
        culturalPractices: ['Morning prayers before opening', 'Afternoon rest period'],
        bestDealTimes: ['Early morning', 'Late evening'],
        crowdPatterns: 'Busiest on Saturdays, quieter on Mondays'
      },
      'Makola Market': {
        location: 'Makola Market, Accra',
        mainMarketDays: ['Wednesday', 'Friday', 'Saturday'],
        peakHours: ['7:00-10:00', '15:00-17:00'],
        culturalPractices: ['Traditional market ceremonies', 'Vendor associations'],
        bestDealTimes: ['Early morning', 'Market closing time'],
        crowdPatterns: 'Peak on Fridays, moderate on weekdays'
      }
    };

    return marketInfo[location as keyof typeof marketInfo] || marketInfo['Kejetia Market'];
  }
}

export const culturalIntelligence = new GhanaCulturalIntelligence();
export type { CulturalIntelligence, FestivalEvent, CulturalImpact };