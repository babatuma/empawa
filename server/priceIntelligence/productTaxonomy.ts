/**
 * Sophisticated Product Taxonomy Mapping for Ghana Price Intelligence
 * Maps various product names and variations to standardized commodity classifications
 */

export interface ProductCategory {
  id: string;
  name: string;
  parentId?: string;
  standardUnit: string;
  alternativeUnits: string[];
  description: string;
}

export interface CommodityMapping {
  productSlug: string;
  standardName: string;
  categoryId: string;
  aliases: string[];
  localNames: string[];
  twiNames: string[];
  eweNames: string[];
  hauseNames: string[];
  standardUnit: string;
  conversionRates: Record<string, number>; // unit -> standard unit multiplier
  qualityGrades: string[];
  seasonality: {
    peak: string[];      // peak months
    low: string[];       // low availability months
    year_round: boolean;
  };
  storageLife: number; // days
  transportCategory: 'perishable' | 'semi_perishable' | 'durable';
}

// Ghana Product Categories Hierarchy
export const PRODUCT_CATEGORIES: ProductCategory[] = [
  // Root Food Categories
  { id: 'food', name: 'Food & Agricultural Products', standardUnit: 'kg', alternativeUnits: ['g', 'lb', 'bag'], description: 'All food and agricultural commodities' },
  
  // Food Subcategories
  { id: 'grains', name: 'Grains & Cereals', parentId: 'food', standardUnit: 'kg', alternativeUnits: ['bag', 'cup', 'lb'], description: 'Rice, maize, millet, wheat products' },
  { id: 'tubers', name: 'Tubers & Root Vegetables', parentId: 'food', standardUnit: 'kg', alternativeUnits: ['piece', 'bag', 'lb'], description: 'Cassava, yam, plantain, cocoyam' },
  { id: 'vegetables', name: 'Vegetables', parentId: 'food', standardUnit: 'kg', alternativeUnits: ['bunch', 'piece', 'bag'], description: 'Fresh vegetables and greens' },
  { id: 'fruits', name: 'Fruits', parentId: 'food', standardUnit: 'kg', alternativeUnits: ['piece', 'basket', 'box'], description: 'Fresh and dried fruits' },
  { id: 'proteins', name: 'Proteins', parentId: 'food', standardUnit: 'kg', alternativeUnits: ['piece', 'lb', 'whole'], description: 'Fish, meat, poultry, beans' },
  { id: 'spices', name: 'Spices & Seasonings', parentId: 'food', standardUnit: 'kg', alternativeUnits: ['g', 'cup', 'sachet'], description: 'Local and imported spices' },
  { id: 'oils', name: 'Oils & Fats', parentId: 'food', standardUnit: 'L', alternativeUnits: ['ml', 'bottle', 'gallon'], description: 'Cooking oils and fats' },
  
  // Non-Food Categories
  { id: 'household', name: 'Household Items', standardUnit: 'piece', alternativeUnits: ['pack', 'box', 'set'], description: 'Household goods and supplies' },
  { id: 'construction', name: 'Construction Materials', standardUnit: 'piece', alternativeUnits: ['bag', 'ton', 'm2'], description: 'Building and construction materials' },
  { id: 'fuel', name: 'Fuel & Energy', standardUnit: 'L', alternativeUnits: ['gallon', 'bottle', 'kg'], description: 'Fuel, gas, and energy products' }
];

// Comprehensive Ghana Commodity Mappings
export const COMMODITY_MAPPINGS: CommodityMapping[] = [
  // GRAINS & CEREALS
  {
    productSlug: 'rice_local',
    standardName: 'Local Rice',
    categoryId: 'grains',
    aliases: ['rice', 'local rice', 'ghana rice', 'jasmine rice'],
    localNames: ['mo', 'emo'],
    twiNames: ['emo'],
    eweNames: ['bli'],
    hauseNames: ['shinkafa'],
    standardUnit: 'kg',
    conversionRates: { 'kg': 1, 'bag': 50, 'cup': 0.2, 'lb': 0.454 },
    qualityGrades: ['premium', 'standard', 'basic'],
    seasonality: { peak: ['Nov', 'Dec', 'Jan'], low: ['Jun', 'Jul', 'Aug'], year_round: false },
    storageLife: 365,
    transportCategory: 'durable'
  },
  {
    productSlug: 'rice_imported',
    standardName: 'Imported Rice',
    categoryId: 'grains',
    aliases: ['imported rice', 'foreign rice', 'white rice', 'jasmine', 'basmati'],
    localNames: ['broni mo'],
    twiNames: ['broni emo'],
    eweNames: ['yevu bli'],
    hauseNames: ['shinkafa'],
    standardUnit: 'kg',
    conversionRates: { 'kg': 1, 'bag': 50, 'cup': 0.2, 'lb': 0.454 },
    qualityGrades: ['premium', 'standard', 'basic'],
    seasonality: { peak: [], low: [], year_round: true },
    storageLife: 730,
    transportCategory: 'durable'
  },
  {
    productSlug: 'maize',
    standardName: 'Maize (Corn)',
    categoryId: 'grains',
    aliases: ['corn', 'maize', 'dried corn', 'yellow corn', 'white corn'],
    localNames: ['aburo'],
    twiNames: ['aburo'],
    eweNames: ['bli'],
    hauseNames: ['masara'],
    standardUnit: 'kg',
    conversionRates: { 'kg': 1, 'bag': 100, 'cup': 0.16, 'lb': 0.454 },
    qualityGrades: ['premium', 'standard', 'basic'],
    seasonality: { peak: ['Aug', 'Sep', 'Oct'], low: ['Apr', 'May', 'Jun'], year_round: false },
    storageLife: 180,
    transportCategory: 'durable'
  },

  // TUBERS & ROOT VEGETABLES
  {
    productSlug: 'cassava',
    standardName: 'Cassava',
    categoryId: 'tubers',
    aliases: ['cassava', 'yuca', 'tapioca root'],
    localNames: ['bankye'],
    twiNames: ['bankye'],
    eweNames: ['agbeli'],
    hauseNames: ['rogo'],
    standardUnit: 'kg',
    conversionRates: { 'kg': 1, 'piece': 2.5, 'bag': 50, 'lb': 0.454 },
    qualityGrades: ['fresh', 'standard', 'old'],
    seasonality: { peak: [], low: [], year_round: true },
    storageLife: 5,
    transportCategory: 'perishable'
  },
  {
    productSlug: 'yam',
    standardName: 'Yam',
    categoryId: 'tubers',
    aliases: ['yam', 'white yam', 'water yam', 'puna yam'],
    localNames: ['bayere'],
    twiNames: ['bayere'],
    eweNames: ['te'],
    hauseNames: ['doya'],
    standardUnit: 'kg',
    conversionRates: { 'kg': 1, 'piece': 3, 'bag': 75, 'lb': 0.454 },
    qualityGrades: ['premium', 'standard', 'basic'],
    seasonality: { peak: ['Aug', 'Sep', 'Oct', 'Nov'], low: ['Mar', 'Apr', 'May'], year_round: false },
    storageLife: 60,
    transportCategory: 'semi_perishable'
  },
  {
    productSlug: 'plantain',
    standardName: 'Plantain',
    categoryId: 'tubers',
    aliases: ['plantain', 'cooking banana', 'green banana'],
    localNames: ['borode'],
    twiNames: ['borode'],
    eweNames: ['akodu'],
    hauseNames: ['ayaba'],
    standardUnit: 'kg',
    conversionRates: { 'kg': 1, 'piece': 0.3, 'bunch': 8, 'hand': 1.5, 'lb': 0.454 },
    qualityGrades: ['green', 'yellow', 'ripe'],
    seasonality: { peak: [], low: [], year_round: true },
    storageLife: 7,
    transportCategory: 'perishable'
  },

  // VEGETABLES
  {
    productSlug: 'tomato',
    standardName: 'Tomato',
    categoryId: 'vegetables',
    aliases: ['tomatoes', 'fresh tomato', 'local tomato'],
    localNames: ['ntosi'],
    twiNames: ['ntosi'],
    eweNames: ['tomato'],
    hauseNames: ['tumatur'],
    standardUnit: 'kg',
    conversionRates: { 'kg': 1, 'piece': 0.15, 'basket': 15, 'box': 20, 'lb': 0.454 },
    qualityGrades: ['premium', 'standard', 'basic', 'overripe'],
    seasonality: { peak: ['Dec', 'Jan', 'Feb'], low: ['May', 'Jun', 'Jul'], year_round: false },
    storageLife: 3,
    transportCategory: 'perishable'
  },
  {
    productSlug: 'onion',
    standardName: 'Onion',
    categoryId: 'vegetables',
    aliases: ['onions', 'red onion', 'white onion', 'local onion'],
    localNames: ['gyeene'],
    twiNames: ['gyeene'],
    eweNames: ['anyalu'],
    hauseNames: ['albasa'],
    standardUnit: 'kg',
    conversionRates: { 'kg': 1, 'piece': 0.2, 'bag': 50, 'lb': 0.454 },
    qualityGrades: ['premium', 'standard', 'basic'],
    seasonality: { peak: ['Nov', 'Dec', 'Jan'], low: ['Jun', 'Jul'], year_round: false },
    storageLife: 30,
    transportCategory: 'semi_perishable'
  },
  {
    productSlug: 'pepper',
    standardName: 'Pepper',
    categoryId: 'vegetables',
    aliases: ['hot pepper', 'chili', 'scotch bonnet', 'bird pepper'],
    localNames: ['mako'],
    twiNames: ['mako'],
    eweNames: ['atadi'],
    hauseNames: ['barkono'],
    standardUnit: 'kg',
    conversionRates: { 'kg': 1, 'piece': 0.01, 'cup': 0.1, 'lb': 0.454 },
    qualityGrades: ['fresh', 'dried', 'ground'],
    seasonality: { peak: ['Oct', 'Nov', 'Dec'], low: ['Mar', 'Apr'], year_round: false },
    storageLife: 5,
    transportCategory: 'perishable'
  },
  {
    productSlug: 'okra',
    standardName: 'Okra',
    categoryId: 'vegetables',
    aliases: ['okro', 'lady finger', 'gumbo'],
    localNames: ['nkruma'],
    twiNames: ['nkruma'],
    eweNames: ['fetri'],
    hauseNames: ['kubewa'],
    standardUnit: 'kg',
    conversionRates: { 'kg': 1, 'piece': 0.02, 'cup': 0.15, 'lb': 0.454 },
    qualityGrades: ['tender', 'mature', 'dried'],
    seasonality: { peak: ['Jun', 'Jul', 'Aug'], low: ['Dec', 'Jan'], year_round: false },
    storageLife: 3,
    transportCategory: 'perishable'
  },

  // PROTEINS
  {
    productSlug: 'tilapia',
    standardName: 'Tilapia Fish',
    categoryId: 'proteins',
    aliases: ['tilapia', 'fresh fish', 'river fish'],
    localNames: ['apatua'],
    twiNames: ['apatua'],
    eweNames: ['tsa'],
    hauseNames: ['kifi'],
    standardUnit: 'kg',
    conversionRates: { 'kg': 1, 'piece': 1.2, 'lb': 0.454 },
    qualityGrades: ['premium', 'standard', 'basic'],
    seasonality: { peak: [], low: [], year_round: true },
    storageLife: 1,
    transportCategory: 'perishable'
  },
  {
    productSlug: 'dried_fish',
    standardName: 'Dried Fish',
    categoryId: 'proteins',
    aliases: ['smoked fish', 'dried fish', 'koobi'],
    localNames: ['nam koobi'],
    twiNames: ['nam koobi'],
    eweNames: ['akpan'],
    hauseNames: ['busashen kifi'],
    standardUnit: 'kg',
    conversionRates: { 'kg': 1, 'piece': 0.15, 'lb': 0.454 },
    qualityGrades: ['premium', 'standard', 'basic'],
    seasonality: { peak: [], low: [], year_round: true },
    storageLife: 90,
    transportCategory: 'durable'
  },
  {
    productSlug: 'chicken',
    standardName: 'Chicken',
    categoryId: 'proteins',
    aliases: ['fowl', 'chicken', 'broiler', 'layer', 'local fowl'],
    localNames: ['akoko'],
    twiNames: ['akoko'],
    eweNames: ['kokloe'],
    hauseNames: ['kaza'],
    standardUnit: 'kg',
    conversionRates: { 'kg': 1, 'piece': 2, 'lb': 0.454 },
    qualityGrades: ['live', 'fresh', 'frozen'],
    seasonality: { peak: [], low: [], year_round: true },
    storageLife: 2,
    transportCategory: 'perishable'
  },

  // OILS & FATS  
  {
    productSlug: 'palm_oil',
    standardName: 'Palm Oil',
    categoryId: 'oils',
    aliases: ['red oil', 'palm oil', 'local oil'],
    localNames: ['abe'],
    twiNames: ['abe'],
    eweNames: ['ami'],
    hauseNames: ['mai kwakwa'],
    standardUnit: 'L',
    conversionRates: { 'L': 1, 'ml': 0.001, 'bottle': 0.75, 'gallon': 3.785 },
    qualityGrades: ['premium', 'standard', 'basic'],
    seasonality: { peak: ['Mar', 'Apr', 'May'], low: ['Oct', 'Nov'], year_round: false },
    storageLife: 180,
    transportCategory: 'durable'
  },

  // CONSTRUCTION MATERIALS
  {
    productSlug: 'cement',
    standardName: 'Cement',
    categoryId: 'construction',
    aliases: ['portland cement', 'building cement', 'concrete'],
    localNames: ['siminti'],
    twiNames: ['siminti'],
    eweNames: ['kpakali'],
    hauseNames: ['siminti'],
    standardUnit: 'bag',
    conversionRates: { 'bag': 1, 'kg': 50, 'ton': 20 },
    qualityGrades: ['grade_32.5', 'grade_42.5', 'grade_52.5'],
    seasonality: { peak: [], low: [], year_round: true },
    storageLife: 90,
    transportCategory: 'durable'
  }
];

export class ProductTaxonomyMapper {
  private commodityMap: Map<string, CommodityMapping>;
  private aliasMap: Map<string, string>; // alias -> productSlug
  private categoryMap: Map<string, ProductCategory>;

  constructor() {
    this.commodityMap = new Map();
    this.aliasMap = new Map();
    this.categoryMap = new Map();
    this.initialize();
  }

  private initialize(): void {
    // Build category map
    PRODUCT_CATEGORIES.forEach(category => {
      this.categoryMap.set(category.id, category);
    });

    // Build commodity maps
    COMMODITY_MAPPINGS.forEach(commodity => {
      this.commodityMap.set(commodity.productSlug, commodity);
      
      // Map all aliases to the product slug
      [
        commodity.standardName.toLowerCase(),
        ...commodity.aliases.map(a => a.toLowerCase()),
        ...commodity.localNames.map(n => n.toLowerCase()),
        ...commodity.twiNames.map(n => n.toLowerCase()),
        ...commodity.eweNames.map(n => n.toLowerCase()),
        ...commodity.hauseNames.map(n => n.toLowerCase())
      ].forEach(alias => {
        this.aliasMap.set(alias, commodity.productSlug);
      });
    });
  }

  /**
   * Map a raw product name to standardized commodity information
   */
  mapProduct(rawProductName: string): {
    productSlug: string;
    standardName: string;
    category: ProductCategory;
    commodity: CommodityMapping;
    confidence: number;
  } | null {
    const cleanName = rawProductName.toLowerCase().trim();
    
    // Direct slug match
    if (this.commodityMap.has(cleanName)) {
      const commodity = this.commodityMap.get(cleanName)!;
      const category = this.categoryMap.get(commodity.categoryId)!;
      return {
        productSlug: cleanName,
        standardName: commodity.standardName,
        category,
        commodity,
        confidence: 1.0
      };
    }

    // Alias match
    const matchedSlug = this.aliasMap.get(cleanName);
    if (matchedSlug) {
      const commodity = this.commodityMap.get(matchedSlug)!;
      const category = this.categoryMap.get(commodity.categoryId)!;
      return {
        productSlug: matchedSlug,
        standardName: commodity.standardName,
        category,
        commodity,
        confidence: 0.95
      };
    }

    // Fuzzy matching for partial matches
    const fuzzyMatch = this.findFuzzyMatch(cleanName);
    if (fuzzyMatch) {
      return fuzzyMatch;
    }

    return null;
  }

  private findFuzzyMatch(cleanName: string): {
    productSlug: string;
    standardName: string;
    category: ProductCategory;
    commodity: CommodityMapping;
    confidence: number;
  } | null {
    let bestMatch: { slug: string; score: number } | null = null;

    // Check for partial matches in aliases
    for (const [alias, slug] of this.aliasMap.entries()) {
      const score = this.calculateSimilarity(cleanName, alias);
      if (score > 0.7 && (!bestMatch || score > bestMatch.score)) {
        bestMatch = { slug, score };
      }
    }

    if (bestMatch) {
      const commodity = this.commodityMap.get(bestMatch.slug)!;
      const category = this.categoryMap.get(commodity.categoryId)!;
      return {
        productSlug: bestMatch.slug,
        standardName: commodity.standardName,
        category,
        commodity,
        confidence: bestMatch.score * 0.8 // Reduce confidence for fuzzy matches
      };
    }

    return null;
  }

  private calculateSimilarity(str1: string, str2: string): number {
    // Simple Levenshtein distance-based similarity
    const maxLength = Math.max(str1.length, str2.length);
    if (maxLength === 0) return 1;
    
    const distance = this.levenshteinDistance(str1, str2);
    return (maxLength - distance) / maxLength;
  }

  private levenshteinDistance(str1: string, str2: string): number {
    const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));

    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;

    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const substitutionCost = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1, // deletion
          matrix[j - 1][i] + 1, // insertion
          matrix[j - 1][i - 1] + substitutionCost // substitution
        );
      }
    }

    return matrix[str2.length][str1.length];
  }

  /**
   * Convert units to standard units
   */
  convertToStandardUnit(productSlug: string, quantity: number, unit: string): {
    standardQuantity: number;
    standardUnit: string;
    conversionUsed: boolean;
  } {
    const commodity = this.commodityMap.get(productSlug);
    if (!commodity) {
      return { standardQuantity: quantity, standardUnit: unit, conversionUsed: false };
    }

    const conversionRate = commodity.conversionRates[unit.toLowerCase()];
    if (conversionRate) {
      return {
        standardQuantity: quantity * conversionRate,
        standardUnit: commodity.standardUnit,
        conversionUsed: true
      };
    }

    return { standardQuantity: quantity, standardUnit: unit, conversionUsed: false };
  }

  /**
   * Get all commodities in a category
   */
  getCommoditiesByCategory(categoryId: string): CommodityMapping[] {
    return Array.from(this.commodityMap.values())
      .filter(commodity => commodity.categoryId === categoryId);
  }

  /**
   * Get category hierarchy
   */
  getCategoryHierarchy(categoryId: string): ProductCategory[] {
    const hierarchy: ProductCategory[] = [];
    let currentCategory = this.categoryMap.get(categoryId);
    
    while (currentCategory) {
      hierarchy.unshift(currentCategory);
      if (currentCategory.parentId) {
        currentCategory = this.categoryMap.get(currentCategory.parentId);
      } else {
        break;
      }
    }
    
    return hierarchy;
  }

  /**
   * Get seasonal information for a product
   */
  getSeasonalInfo(productSlug: string): CommodityMapping['seasonality'] | null {
    const commodity = this.commodityMap.get(productSlug);
    return commodity ? commodity.seasonality : null;
  }

  /**
   * Get all product slugs for auto-completion
   */
  getAllProductSlugs(): string[] {
    return Array.from(this.commodityMap.keys());
  }

  /**
   * Search products by text
   */
  searchProducts(query: string): Array<{
    productSlug: string;
    standardName: string;
    confidence: number;
  }> {
    const results: Array<{ productSlug: string; standardName: string; confidence: number }> = [];
    const cleanQuery = query.toLowerCase().trim();

    // Exact matches first
    for (const [alias, slug] of this.aliasMap.entries()) {
      if (alias === cleanQuery) {
        const commodity = this.commodityMap.get(slug)!;
        results.push({
          productSlug: slug,
          standardName: commodity.standardName,
          confidence: 1.0
        });
      }
    }

    // Partial matches
    for (const [alias, slug] of this.aliasMap.entries()) {
      if (alias.includes(cleanQuery) || cleanQuery.includes(alias)) {
        const commodity = this.commodityMap.get(slug)!;
        const confidence = Math.max(alias.length / cleanQuery.length, cleanQuery.length / alias.length) * 0.8;
        
        if (!results.some(r => r.productSlug === slug)) {
          results.push({
            productSlug: slug,
            standardName: commodity.standardName,
            confidence
          });
        }
      }
    }

    return results
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 10); // Top 10 results
  }
}

// Export singleton instance
export const productTaxonomyMapper = new ProductTaxonomyMapper();