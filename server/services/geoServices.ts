/**
 * Geo Services - Location Intelligence for Ghana Market
 * Provides comprehensive geospatial services for logistics, market intelligence, and location-aware features
 */

export interface GhanaLocation {
  lat: number;
  lng: number;
  region?: string;
  district?: string;
  area?: string;
  digitalAddress?: string;
  marketName?: string;
}

export interface GeoDistance {
  distance: number; // in kilometers
  duration: number; // in minutes (estimated)
  route?: GeoLocation[];
}

export interface GeoLocation {
  lat: number;
  lng: number;
  timestamp?: Date;
  accuracy?: number; // in meters
}

export interface MarketLocation extends GhanaLocation {
  marketId: string;
  marketName: string;
  marketType: 'major' | 'district' | 'community' | 'roadside';
  operatingHours: {
    open: string;
    close: string;
    days: string[];
  };
  primaryCommodities: string[];
  averageTraffic: 'low' | 'medium' | 'high';
}

export interface GeofenceZone {
  id: string;
  name: string;
  center: GeoLocation;
  radius: number; // in meters
  type: 'market' | 'delivery_zone' | 'restricted' | 'premium';
  isActive: boolean;
}

/**
 * Comprehensive Geo Services for Ghana Market Operations
 */
export class GeoServices {
  private static instance: GeoServices;
  private ghanaMarkets: MarketLocation[] = [];
  private geofenceZones: GeofenceZone[] = [];

  private constructor() {
    this.initializeGhanaMarkets();
    this.initializeGeofenceZones();
    console.log('🌍 Geo Services initialized for Ghana');
  }

  static getInstance(): GeoServices {
    if (!GeoServices.instance) {
      GeoServices.instance = new GeoServices();
    }
    return GeoServices.instance;
  }

  // ==================================================================================
  // CORE GEOSPATIAL CALCULATIONS
  // ==================================================================================

  /**
   * Calculate precise distance between two points using Haversine formula
   */
  calculateDistance(point1: GeoLocation, point2: GeoLocation): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(point2.lat - point1.lat);
    const dLng = this.toRadians(point2.lng - point1.lng);

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(point1.lat)) * Math.cos(this.toRadians(point2.lat)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Calculate travel time considering Ghana road conditions
   */
  calculateTravelTime(distance: number, transportMode: 'walking' | 'motorbike' | 'car' | 'trotro'): number {
    const speeds = {
      walking: 4, // km/h
      motorbike: 25, // km/h (considering Ghana traffic)
      car: 20, // km/h (considering Ghana traffic)
      trotro: 15 // km/h (considering stops and traffic)
    };

    const baseTime = (distance / speeds[transportMode]) * 60; // in minutes
    
    // Add Ghana-specific delays
    const trafficMultiplier = {
      walking: 1.0,
      motorbike: 1.2, // Traffic delays
      car: 1.5, // Heavier traffic delays
      trotro: 2.0 // Stops and route deviations
    };

    return Math.round(baseTime * trafficMultiplier[transportMode]);
  }

  /**
   * Get distance and travel time between two locations
   */
  getDistanceAndTime(from: GeoLocation, to: GeoLocation, transportMode: 'walking' | 'motorbike' | 'car' | 'trotro' = 'motorbike'): GeoDistance {
    const distance = this.calculateDistance(from, to);
    const duration = this.calculateTravelTime(distance, transportMode);

    return {
      distance: Math.round(distance * 100) / 100, // Round to 2 decimal places
      duration,
      route: [from, to] // Simple route for now
    };
  }

  // ==================================================================================
  // GHANA MARKET INTELLIGENCE
  // ==================================================================================

  /**
   * Find nearest Ghana markets to a location
   */
  findNearestMarkets(location: GeoLocation, limit: number = 5, maxDistance: number = 50): MarketLocation[] {
    return this.ghanaMarkets
      .map(market => ({
        ...market,
        distance: this.calculateDistance(location, market)
      }))
      .filter(market => market.distance <= maxDistance)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, limit)
      .map(({ distance, ...market }) => market);
  }

  /**
   * Get markets by region
   */
  getMarketsByRegion(region: string): MarketLocation[] {
    return this.ghanaMarkets.filter(market => 
      market.region?.toLowerCase() === region.toLowerCase()
    );
  }

  /**
   * Find markets with specific commodities
   */
  findMarketsByCommodity(commodity: string, location?: GeoLocation, maxDistance?: number): MarketLocation[] {
    let markets = this.ghanaMarkets.filter(market =>
      market.primaryCommodities.some(c => 
        c.toLowerCase().includes(commodity.toLowerCase())
      )
    );

    if (location && maxDistance) {
      markets = markets.filter(market => 
        this.calculateDistance(location, market) <= maxDistance
      );
    }

    return markets;
  }

  // ==================================================================================
  // GEOFENCING & ZONE MANAGEMENT
  // ==================================================================================

  /**
   * Check if location is within a geofence zone
   */
  isLocationInGeofence(location: GeoLocation, geofenceId: string): boolean {
    const geofence = this.geofenceZones.find(zone => zone.id === geofenceId);
    if (!geofence || !geofence.isActive) return false;

    const distance = this.calculateDistance(location, geofence.center) * 1000; // Convert to meters
    return distance <= geofence.radius;
  }

  /**
   * Get all geofence zones containing a location
   */
  getGeofenceZonesForLocation(location: GeoLocation): GeofenceZone[] {
    return this.geofenceZones.filter(zone => 
      zone.isActive && this.isLocationInGeofence(location, zone.id)
    );
  }

  /**
   * Create a new geofence zone
   */
  createGeofenceZone(zone: Omit<GeofenceZone, 'id'>): GeofenceZone {
    const newZone: GeofenceZone = {
      id: `zone_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ...zone
    };
    
    this.geofenceZones.push(newZone);
    console.log(`🔵 Geofence zone created: ${newZone.name} (${newZone.type})`);
    return newZone;
  }

  // ==================================================================================
  // GHANA DIGITAL ADDRESS INTEGRATION
  // ==================================================================================

  /**
   * Validate Ghana Digital Address format
   */
  validateGhanaDigitalAddress(address: string): boolean {
    // Ghana Digital Address format: AK-039-5028 or GA-054-4325
    const gpsPattern = /^[A-Z]{2}-\d{3}-\d{4}$/;
    return gpsPattern.test(address);
  }

  /**
   * Generate approximate coordinates from Ghana Digital Address
   * Note: This is a simplified implementation - real integration would use Ghana Post GPS API
   */
  async approximateLocationFromDigitalAddress(address: string): Promise<GeoLocation | null> {
    if (!this.validateGhanaDigitalAddress(address)) {
      return null;
    }

    // Regional approximations based on Ghana Digital Address prefixes
    const regionCodes: Record<string, { lat: number; lng: number; name: string }> = {
      'AK': { lat: 5.6037, lng: -0.1870, name: 'Accra' },      // Greater Accra
      'AS': { lat: 6.6885, lng: -1.6244, name: 'Kumasi' },     // Ashanti
      'BA': { lat: 7.3467, lng: -2.3285, name: 'Sunyani' },    // Brong Ahafo
      'CP': { lat: 5.1035, lng: -1.2466, name: 'Cape Coast' }, // Central
      'EP': { lat: 6.1022, lng: 0.2874, name: 'Ho' },          // Volta
      'GA': { lat: 5.5571, lng: -0.1967, name: 'Ga East' },    // Greater Accra variations
      'GT': { lat: 5.6037, lng: -0.1870, name: 'Tema' },       // Greater Accra - Tema
      'NP': { lat: 9.4073, lng: -0.8423, name: 'Tamale' },     // Northern
      'TV': { lat: 6.1022, lng: 0.2874, name: 'Volta' },       // Volta variations
      'UE': { lat: 10.7883, lng: -0.8709, name: 'Bolgatanga' }, // Upper East
      'UW': { lat: 10.0840, lng: -2.5017, name: 'Wa' },        // Upper West
      'WP': { lat: 4.8981, lng: -1.7758, name: 'Takoradi' },   // Western
    };

    const regionCode = address.substring(0, 2);
    const baseLocation = regionCodes[regionCode];
    
    if (!baseLocation) {
      return null;
    }

    // Add small random offset to approximate specific location within region
    const offset = 0.01; // ~1km radius
    return {
      lat: baseLocation.lat + (Math.random() - 0.5) * offset,
      lng: baseLocation.lng + (Math.random() - 0.5) * offset,
      timestamp: new Date(),
      accuracy: 1000 // 1km accuracy for digital address approximation
    };
  }

  // ==================================================================================
  // COURIER & LOGISTICS OPTIMIZATION
  // ==================================================================================

  /**
   * Find optimal courier for delivery based on location and criteria
   */
  findOptimalCourier(
    pickupLocation: GeoLocation, 
    deliveryLocation: GeoLocation,
    availableCouriers: Array<{ id: string; location: GeoLocation; rating: number; transportMode: string }>
  ): string | null {
    if (availableCouriers.length === 0) return null;

    const scores = availableCouriers.map(courier => {
      const pickupDistance = this.calculateDistance(courier.location, pickupLocation);
      const deliveryDistance = this.calculateDistance(pickupLocation, deliveryLocation);
      const totalDistance = pickupDistance + deliveryDistance;
      
      // Scoring factors (0-100 scale)
      const distanceScore = Math.max(0, 100 - (pickupDistance * 10)); // Closer is better
      const ratingScore = courier.rating * 20; // Rating out of 5, scaled to 100
      const modeBonus = courier.transportMode === 'motorbike' ? 10 : 0; // Prefer motorbikes
      
      const totalScore = (distanceScore * 0.5) + (ratingScore * 0.4) + (modeBonus * 0.1);
      
      return {
        courierId: courier.id,
        score: totalScore,
        pickupDistance,
        totalDistance
      };
    });

    const bestCourier = scores.reduce((best, current) => 
      current.score > best.score ? current : best
    );

    return bestCourier.courierId;
  }

  /**
   * Calculate delivery zone coverage
   */
  calculateDeliveryZoneCoverage(
    courierLocations: GeoLocation[],
    maxDeliveryRadius: number = 10 // km
  ): { coverage: number; gaps: GeoLocation[] } {
    // Simplified coverage calculation
    const totalArea = Math.PI * Math.pow(maxDeliveryRadius, 2);
    const coveredAreas = courierLocations.length * totalArea;
    
    return {
      coverage: Math.min(100, (coveredAreas / 1000) * 100), // Simplified percentage
      gaps: [] // Would implement gap detection in full version
    };
  }

  // ==================================================================================
  // PRIVATE HELPER METHODS
  // ==================================================================================

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Initialize major Ghana markets
   */
  private initializeGhanaMarkets(): void {
    this.ghanaMarkets = [
      {
        marketId: 'makola_central',
        marketName: 'Makola Market',
        lat: 5.5671,
        lng: -0.2070,
        region: 'Greater Accra',
        district: 'Accra Metropolitan',
        area: 'Central Accra',
        digitalAddress: 'GA-039-5028',
        marketType: 'major',
        operatingHours: { open: '05:00', close: '20:00', days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'] },
        primaryCommodities: ['Rice', 'Tomato', 'Onion', 'Pepper', 'Gari', 'Fish'],
        averageTraffic: 'high'
      },
      {
        marketId: 'kaneshie_market',
        marketName: 'Kaneshie Market',
        lat: 5.5640,
        lng: -0.2323,
        region: 'Greater Accra',
        district: 'Accra Metropolitan',
        area: 'Kaneshie',
        digitalAddress: 'GA-054-4325',
        marketType: 'major',
        operatingHours: { open: '05:00', close: '19:00', days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'] },
        primaryCommodities: ['Yam', 'Plantain', 'Cassava', 'Cocoyam', 'Vegetables'],
        averageTraffic: 'high'
      },
      {
        marketId: 'kejetia_kumasi',
        marketName: 'Kejetia Market',
        lat: 6.6959,
        lng: -1.6289,
        region: 'Ashanti',
        district: 'Kumasi Metropolitan',
        area: 'Central Kumasi',
        digitalAddress: 'AS-243-7621',
        marketType: 'major',
        operatingHours: { open: '05:00', close: '20:00', days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'] },
        primaryCommodities: ['Kente Cloth', 'Crafts', 'Yam', 'Maize', 'Tomato'],
        averageTraffic: 'high'
      },
      {
        marketId: 'tamale_central',
        marketName: 'Tamale Central Market',
        lat: 9.4034,
        lng: -0.8434,
        region: 'Northern',
        district: 'Tamale Metropolitan',
        area: 'Central Tamale',
        digitalAddress: 'NP-123-4567',
        marketType: 'major',
        operatingHours: { open: '05:30', close: '19:00', days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'] },
        primaryCommodities: ['Shea Butter', 'Millet', 'Sorghum', 'Groundnuts', 'Livestock'],
        averageTraffic: 'medium'
      },
      {
        marketId: 'tema_community_1',
        marketName: 'Tema Community 1 Market',
        lat: 5.6698,
        lng: -0.0166,
        region: 'Greater Accra',
        district: 'Tema Metropolitan',
        area: 'Community 1',
        digitalAddress: 'GT-123-9876',
        marketType: 'district',
        operatingHours: { open: '06:00', close: '18:00', days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'] },
        primaryCommodities: ['Fish', 'Frozen Foods', 'Rice', 'Imported Goods'],
        averageTraffic: 'medium'
      }
    ];

    console.log(`📍 Initialized ${this.ghanaMarkets.length} Ghana market locations`);
  }

  /**
   * Initialize geofence zones
   */
  private initializeGeofenceZones(): void {
    // Create geofence zones around major markets
    this.geofenceZones = this.ghanaMarkets.map(market => ({
      id: `${market.marketId}_zone`,
      name: `${market.marketName} Delivery Zone`,
      center: { lat: market.lat, lng: market.lng },
      radius: market.marketType === 'major' ? 5000 : 2000, // 5km for major, 2km for district
      type: 'market' as const,
      isActive: true
    }));

    // Add premium delivery zones in affluent areas
    this.geofenceZones.push(
      {
        id: 'east_legon_premium',
        name: 'East Legon Premium Zone',
        center: { lat: 5.6508, lng: -0.1467 },
        radius: 3000,
        type: 'premium',
        isActive: true
      },
      {
        id: 'airport_residential_premium',
        name: 'Airport Residential Premium Zone',
        center: { lat: 5.6037, lng: -0.1870 },
        radius: 2500,
        type: 'premium',
        isActive: true
      }
    );

    console.log(`🔵 Initialized ${this.geofenceZones.length} geofence zones`);
  }
}

// Export singleton instance
export const geoServices = GeoServices.getInstance();