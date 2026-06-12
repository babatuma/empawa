// Farmer Integration Service - Direct connection with Ghana's agricultural producers
// Links farmers to markets for harvest predictions and bulk pricing

interface FarmerIntegration {
  getFarmerProfiles(region: string): Promise<FarmerProfile[]>;
  getHarvestSchedule(farmerId: string): Promise<HarvestSchedule[]>;
  getBulkPricing(product: string, quantity: number): Promise<BulkPricing>;
  getDirectPurchaseOptions(product: string): Promise<DirectPurchase[]>;
  getFarmProductionCapacity(region: string, product: string): Promise<ProductionCapacity>;
  getCooperativeNetworks(region: string): Promise<CooperativeInfo[]>;
}

interface FarmerProfile {
  farmerId: string;
  name: string;
  location: string;
  region: string;
  farmSize: number;
  crops: string[];
  certifications: string[];
  contactInfo: ContactInfo;
  rating: number;
  yearsFarming: number;
  sustainablePractices: boolean;
}

interface ContactInfo {
  phone: string;
  preferredLanguage: string;
  communicationMethod: 'voice' | 'sms' | 'whatsapp';
  bestContactTime: string;
}

interface HarvestSchedule {
  farmerId: string;
  crop: string;
  plantingDate: string;
  expectedHarvestDate: string;
  estimatedYield: number;
  qualityGrade: string;
  priceRange: { min: number; max: number };
  preOrderAvailable: boolean;
}

interface BulkPricing {
  product: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  savings: number;
  comparedToRetail: number;
  minimumOrder: number;
  deliveryIncluded: boolean;
  paymentTerms: string;
}

interface DirectPurchase {
  farmerId: string;
  farmerName: string;
  product: string;
  availableQuantity: number;
  pricePerKg: number;
  qualityGrade: string;
  harvestDate: string;
  deliveryOptions: string[];
  minimumOrder: number;
}

interface ProductionCapacity {
  region: string;
  product: string;
  totalFarmers: number;
  totalCapacity: number;
  currentProduction: number;
  seasonalPattern: string;
  qualityDistribution: QualityDistribution;
  priceStability: number;
}

interface QualityDistribution {
  premium: number;
  standard: number;
  basic: number;
}

interface CooperativeInfo {
  cooperativeId: string;
  name: string;
  location: string;
  memberCount: number;
  products: string[];
  totalCapacity: number;
  certification: string[];
  contactPerson: string;
  bulkDiscounts: boolean;
}

class GhanaFarmerIntegration implements FarmerIntegration {
  
  async getFarmerProfiles(region: string): Promise<FarmerProfile[]> {
    const farmerData = {
      'Northern Region': [
        {
          farmerId: 'farmer_001',
          name: 'Abdul Rahman',
          location: 'Tamale',
          region: 'Northern Region',
          farmSize: 25, // acres
          crops: ['rice', 'maize', 'sorghum'],
          certifications: ['Organic Ghana', 'Good Agricultural Practices'],
          contactInfo: {
            phone: '+233 24 123 4567',
            preferredLanguage: 'Hausa',
            communicationMethod: 'voice' as const,
            bestContactTime: '06:00-08:00, 18:00-20:00'
          },
          rating: 4.8,
          yearsFarming: 15,
          sustainablePractices: true
        },
        {
          farmerId: 'farmer_002',
          name: 'Fatima Alhassan',
          location: 'Yendi',
          region: 'Northern Region',
          farmSize: 18,
          crops: ['rice', 'groundnuts', 'cowpeas'],
          certifications: ['Rainforest Alliance'],
          contactInfo: {
            phone: '+233 20 987 6543',
            preferredLanguage: 'Dagbani',
            communicationMethod: 'sms' as const,
            bestContactTime: '17:00-19:00'
          },
          rating: 4.9,
          yearsFarming: 12,
          sustainablePractices: true
        }
      ],
      'Eastern Region': [
        {
          farmerId: 'farmer_003',
          name: 'Kofi Asante',
          location: 'Koforidua',
          region: 'Eastern Region',
          farmSize: 12,
          crops: ['cassava', 'plantain', 'cocoyam'],
          certifications: ['Fairtrade'],
          contactInfo: {
            phone: '+233 26 456 7890',
            preferredLanguage: 'Twi',
            communicationMethod: 'whatsapp' as const,
            bestContactTime: '07:00-09:00'
          },
          rating: 4.6,
          yearsFarming: 20,
          sustainablePractices: false
        }
      ]
    };

    return farmerData[region as keyof typeof farmerData] || farmerData['Northern Region'];
  }

  async getHarvestSchedule(farmerId: string): Promise<HarvestSchedule[]> {
    return [
      {
        farmerId,
        crop: 'rice',
        plantingDate: '2025-05-15',
        expectedHarvestDate: '2025-12-20',
        estimatedYield: 5000, // kg
        qualityGrade: 'Premium',
        priceRange: { min: 8, max: 10 },
        preOrderAvailable: true
      },
      {
        farmerId,
        crop: 'maize',
        plantingDate: '2025-04-20',
        expectedHarvestDate: '2025-11-15',
        estimatedYield: 3000,
        qualityGrade: 'Standard',
        priceRange: { min: 6, max: 8 },
        preOrderAvailable: true
      }
    ];
  }

  async getBulkPricing(product: string, quantity: number): Promise<BulkPricing> {
    const retailPrice = 10; // GH₵ per kg
    const bulkDiscount = quantity > 100 ? 0.25 : quantity > 50 ? 0.15 : 0.10;
    const unitPrice = retailPrice * (1 - bulkDiscount);
    const totalPrice = unitPrice * quantity;
    const savings = (retailPrice - unitPrice) * quantity;

    return {
      product,
      quantity,
      unitPrice,
      totalPrice,
      savings,
      comparedToRetail: Math.round(bulkDiscount * 100),
      minimumOrder: 25, // kg
      deliveryIncluded: quantity > 100,
      paymentTerms: '50% advance, 50% on delivery'
    };
  }

  async getDirectPurchaseOptions(product: string): Promise<DirectPurchase[]> {
    return [
      {
        farmerId: 'farmer_001',
        farmerName: 'Abdul Rahman',
        product,
        availableQuantity: 2000, // kg
        pricePerKg: 8.5,
        qualityGrade: 'Premium',
        harvestDate: '2025-12-20',
        deliveryOptions: ['Farm pickup', 'Tamale delivery', 'Kumasi delivery'],
        minimumOrder: 50
      },
      {
        farmerId: 'farmer_002',
        farmerName: 'Fatima Alhassan',
        product,
        availableQuantity: 1500,
        pricePerKg: 8.0,
        qualityGrade: 'Standard',
        harvestDate: '2025-12-15',
        deliveryOptions: ['Farm pickup', 'Yendi delivery'],
        minimumOrder: 25
      }
    ];
  }

  async getFarmProductionCapacity(region: string, product: string): Promise<ProductionCapacity> {
    return {
      region,
      product,
      totalFarmers: 1250,
      totalCapacity: 125000, // kg per season
      currentProduction: 95000, // kg
      seasonalPattern: 'Single harvest: December-January',
      qualityDistribution: {
        premium: 0.30,
        standard: 0.55,
        basic: 0.15
      },
      priceStability: 0.85
    };
  }

  async getCooperativeNetworks(region: string): Promise<CooperativeInfo[]> {
    return [
      {
        cooperativeId: 'coop_001',
        name: 'Northern Ghana Rice Farmers Association',
        location: 'Tamale',
        memberCount: 450,
        products: ['rice', 'maize', 'sorghum'],
        totalCapacity: 50000, // kg per season
        certification: ['Organic Ghana', 'Fairtrade'],
        contactPerson: 'Mohammed Ibrahim (+233 24 111 2222)',
        bulkDiscounts: true
      },
      {
        cooperativeId: 'coop_002',
        name: 'Women in Agriculture Cooperative',
        location: 'Yendi',
        memberCount: 180,
        products: ['groundnuts', 'cowpeas', 'shea'],
        totalCapacity: 15000,
        certification: ['Women-owned certification'],
        contactPerson: 'Hajia Amina (+233 20 333 4444)',
        bulkDiscounts: true
      }
    ];
  }

  // Ghana-specific farmer support features
  async getFarmerSupportServices(farmerId: string): Promise<any> {
    return {
      extension_services: true,
      weather_alerts: true,
      market_price_updates: true,
      input_financing: true,
      crop_insurance: false,
      training_programs: ['Sustainable farming', 'Post-harvest handling']
    };
  }

  async getSeasonalFarmingCalendar(region: string): Promise<any> {
    return {
      'Northern Region': {
        land_preparation: 'March-April',
        planting: 'May-June',
        weeding: 'July-August',
        harvesting: 'November-January',
        marketing: 'December-February'
      },
      'Eastern Region': {
        land_preparation: 'February-March',
        planting: 'April-May',
        weeding: 'June-July',
        harvesting: 'October-December',
        marketing: 'November-January'
      }
    };
  }
}

export const farmerIntegration = new GhanaFarmerIntegration();
export type { FarmerIntegration, FarmerProfile, HarvestSchedule, BulkPricing };