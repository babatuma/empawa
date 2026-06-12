// Logistics Core - Delivery, transportation and coordination system for Empawa
export interface LogisticsConfig {
  // Delivery Options
  enableDelivery: boolean;
  deliveryMethods: ('standard' | 'express' | 'pickup' | 'ambassador')[];
  deliveryZones: string[];
  maxDeliveryDistance: number; // kilometers
  
  // Transportation
  enableVehicleTracking: boolean;
  supportedVehicles: ('motorbike' | 'bicycle' | 'tricycle' | 'car' | 'truck')[];
  enableMultiStop: boolean;
  enableReturnTrips: boolean;
  
  // Ambassador Network
  enableAmbassadorDelivery: boolean;
  ambassadorRadius: number; // kilometers
  enableAmbassadorCoordination: boolean;
  ambassadorCommissionRate: number;
  
  // Scheduling
  enableScheduledDeliveries: boolean;
  enableTimeSlots: boolean;
  workingHours: { start: string; end: string };
  workingDays: number[]; // 0-6, Sunday=0
  
  // Real-time Features
  enableLiveTracking: boolean;
  enableETAUpdates: boolean;
  enableRouteOptimization: boolean;
  enableTrafficUpdates: boolean;
  
  // Ghana-specific Features
  enableMarketCoordination: boolean;
  enableRuralDelivery: boolean;
  enableSeasonalAdjustments: boolean;
  enableLocalLogistics: boolean;
  
  // Business Features
  enableBulkDelivery: boolean;
  enableCOD: boolean; // Cash on Delivery
  enableProofOfDelivery: boolean;
  enableReturnManagement: boolean;
  
  // Cost Management
  baseFee: number;
  perKmRate: number;
  expediteFee: number;
  codFee: number;
}

export interface DeliveryAddress {
  id: string;
  label: string; // "Home", "Office", etc.
  recipientName: string;
  phoneNumber: string;
  address: string;
  city: string;
  region: string;
  landmarks?: string;
  coordinates?: [number, number]; // [lat, lng]
  accessInstructions?: string;
  isDefault: boolean;
}

export interface Vehicle {
  id: string;
  type: 'motorbike' | 'bicycle' | 'tricycle' | 'car' | 'truck';
  make: string;
  model: string;
  licensePlate: string;
  capacity: {
    weight: number; // kg
    volume: number; // liters
    maxItems: number;
  };
  driverId: string;
  isActive: boolean;
  currentLocation?: [number, number];
  status: 'available' | 'on_delivery' | 'maintenance' | 'offline';
}

export interface DeliveryRoute {
  id: string;
  driverId: string;
  vehicleId: string;
  stops: {
    orderId: string;
    address: DeliveryAddress;
    estimatedArrival: Date;
    actualArrival?: Date;
    status: 'pending' | 'en_route' | 'arrived' | 'completed' | 'failed';
    notes?: string;
  }[];
  
  // Route Optimization
  totalDistance: number;
  estimatedDuration: number; // minutes
  actualDuration?: number;
  optimizationScore: number;
  
  // Status
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled';
  startedAt?: Date;
  completedAt?: Date;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface Delivery {
  id: string;
  orderId: string;
  routeId?: string;
  
  // Delivery Details
  method: 'standard' | 'express' | 'pickup' | 'ambassador';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  
  // Addresses
  pickupAddress: DeliveryAddress;
  deliveryAddress: DeliveryAddress;
  
  // Package Info
  package: {
    dimensions: { length: number; width: number; height: number };
    weight: number;
    value: number;
    fragile: boolean;
    specialInstructions?: string;
  };
  
  // Scheduling
  scheduledDate?: Date;
  timeSlot?: string;
  estimatedDelivery: Date;
  actualDelivery?: Date;
  
  // Assignment
  assignedDriver?: string;
  assignedVehicle?: string;
  assignedAmbassador?: string;
  
  // Status & Tracking
  status: 'pending' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'failed' | 'returned';
  trackingNumber: string;
  currentLocation?: [number, number];
  
  // Proof of Delivery
  proof?: {
    signature?: string;
    photo?: string;
    recipientName: string;
    deliveredAt: Date;
    notes?: string;
  };
  
  // Financial
  cost: {
    baseFee: number;
    distanceFee: number;
    expediteFee: number;
    codFee: number;
    total: number;
  };
  
  // Communication
  notifications: {
    sms: boolean;
    whatsapp: boolean;
    push: boolean;
  };
  
  createdAt: Date;
  updatedAt: Date;
}

export interface Ambassador {
  id: string;
  userId: string;
  name: string;
  phoneNumber: string;
  location: {
    region: string;
    city: string;
    coordinates: [number, number];
    serviceRadius: number; // kilometers
  };
  
  // Capabilities
  capabilities: {
    deliveryMethods: string[];
    maxPackageWeight: number;
    vehicleType?: string;
    languages: string[];
  };
  
  // Performance
  stats: {
    totalDeliveries: number;
    successfulDeliveries: number;
    averageRating: number;
    onTimeRate: number;
    responseTime: number; // minutes
  };
  
  // Availability
  availability: {
    workingHours: { start: string; end: string };
    workingDays: number[];
    isAvailable: boolean;
    maxDailyDeliveries: number;
    currentAssignments: number;
  };
  
  // Financial
  earnings: {
    totalEarnings: number;
    pendingPayments: number;
    commissionRate: number;
  };
  
  status: 'active' | 'inactive' | 'suspended' | 'pending';
  joinedAt: Date;
  lastActiveAt: Date;
}

export interface LogisticsState {
  deliveries: Map<string, Delivery>;
  routes: Map<string, DeliveryRoute>;
  vehicles: Map<string, Vehicle>;
  ambassadors: Map<string, Ambassador>;
  addresses: Map<string, DeliveryAddress>;
  
  // Real-time tracking
  liveLocations: Map<string, [number, number]>; // driverId/vehicleId -> coordinates
  routeUpdates: Map<string, Date>; // routeId -> last update
  
  // System state
  activeDeliveries: Set<string>;
  availableVehicles: Set<string>;
  availableAmbassadors: Set<string>;
  
  // Analytics
  performanceMetrics: {
    onTimeRate: number;
    avgDeliveryTime: number;
    customerSatisfaction: number;
    costPerDelivery: number;
  };
}

export class LogisticsCore {
  private config: LogisticsConfig;
  private state: LogisticsState = {
    deliveries: new Map(),
    routes: new Map(),
    vehicles: new Map(),
    ambassadors: new Map(),
    addresses: new Map(),
    liveLocations: new Map(),
    routeUpdates: new Map(),
    activeDeliveries: new Set(),
    availableVehicles: new Set(),
    availableAmbassadors: new Set(),
    performanceMetrics: {
      onTimeRate: 0.85,
      avgDeliveryTime: 45,
      customerSatisfaction: 4.2,
      costPerDelivery: 15.0
    }
  };

  constructor(config: LogisticsConfig) {
    this.config = config;
  }

  // Delivery Management
  async createDelivery(deliveryData: {
    orderId: string;
    method: Delivery['method'];
    priority?: Delivery['priority'];
    pickupAddress: DeliveryAddress;
    deliveryAddress: DeliveryAddress;
    package: Delivery['package'];
    scheduledDate?: Date;
    timeSlot?: string;
    codAmount?: number;
  }): Promise<{ success: boolean; delivery?: Delivery; errors: string[] }> {
    const errors: string[] = [];

    if (!this.config.enableDelivery) {
      errors.push('Delivery service not enabled');
      return { success: false, errors };
    }

    if (!this.config.deliveryMethods.includes(deliveryData.method)) {
      errors.push(`Delivery method ${deliveryData.method} not supported`);
      return { success: false, errors };
    }

    // Calculate delivery distance and validate zone
    const distance = this.calculateDistance(
      deliveryData.pickupAddress.coordinates || [0, 0],
      deliveryData.deliveryAddress.coordinates || [0, 0]
    );

    if (distance > this.config.maxDeliveryDistance) {
      errors.push(`Delivery distance ${distance}km exceeds maximum ${this.config.maxDeliveryDistance}km`);
      return { success: false, errors };
    }

    // Calculate costs
    const cost = this.calculateDeliveryCost(deliveryData.method, distance, deliveryData.codAmount);

    // Estimate delivery time
    const estimatedDelivery = this.calculateEstimatedDelivery(
      deliveryData.method,
      distance,
      deliveryData.scheduledDate
    );

    const delivery: Delivery = {
      id: this.generateDeliveryId(),
      orderId: deliveryData.orderId,
      method: deliveryData.method,
      priority: deliveryData.priority || 'medium',
      pickupAddress: deliveryData.pickupAddress,
      deliveryAddress: deliveryData.deliveryAddress,
      package: deliveryData.package,
      scheduledDate: deliveryData.scheduledDate,
      timeSlot: deliveryData.timeSlot,
      estimatedDelivery,
      status: 'pending',
      trackingNumber: this.generateTrackingNumber(),
      cost,
      notifications: {
        sms: true,
        whatsapp: true,
        push: true
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.state.deliveries.set(delivery.id, delivery);

    // Try to assign delivery
    await this.assignDelivery(delivery.id);

    return { success: true, delivery, errors: [] };
  }

  // Assignment System
  async assignDelivery(deliveryId: string): Promise<{ success: boolean; errors: string[] }> {
    const delivery = this.state.deliveries.get(deliveryId);
    if (!delivery) {
      return { success: false, errors: ['Delivery not found'] };
    }

    if (delivery.method === 'ambassador' && this.config.enableAmbassadorDelivery) {
      return await this.assignAmbassadorDelivery(deliveryId);
    } else {
      return await this.assignVehicleDelivery(deliveryId);
    }
  }

  private async assignAmbassadorDelivery(deliveryId: string): Promise<{ success: boolean; errors: string[] }> {
    const delivery = this.state.deliveries.get(deliveryId)!;
    const pickupCoords = delivery.pickupAddress.coordinates || [0, 0];

    // Find available ambassadors within radius
    const availableAmbassadors = Array.from(this.state.ambassadors.values()).filter(ambassador => {
      if (!ambassador.availability.isAvailable || ambassador.status !== 'active') return false;
      
      const distance = this.calculateDistance(pickupCoords, ambassador.location.coordinates);
      return distance <= ambassador.location.serviceRadius;
    });

    if (availableAmbassadors.length === 0) {
      return { success: false, errors: ['No available ambassadors in area'] };
    }

    // Select best ambassador based on rating and distance
    const bestAmbassador = availableAmbassadors.sort((a, b) => {
      const distanceA = this.calculateDistance(pickupCoords, a.location.coordinates);
      const distanceB = this.calculateDistance(pickupCoords, b.location.coordinates);
      const scoreA = (a.stats.averageRating * 0.7) + ((10 - distanceA) * 0.3);
      const scoreB = (b.stats.averageRating * 0.7) + ((10 - distanceB) * 0.3);
      return scoreB - scoreA;
    })[0];

    // Assign delivery
    delivery.assignedAmbassador = bestAmbassador.id;
    delivery.status = 'picked_up';
    delivery.updatedAt = new Date();

    // Update ambassador availability
    bestAmbassador.availability.currentAssignments++;

    return { success: true, errors: [] };
  }

  private async assignVehicleDelivery(deliveryId: string): Promise<{ success: boolean; errors: string[] }> {
    const delivery = this.state.deliveries.get(deliveryId)!;

    // Find suitable available vehicle
    const availableVehicles = Array.from(this.state.vehicles.values()).filter(vehicle => 
      vehicle.isActive && 
      vehicle.status === 'available' &&
      vehicle.capacity.weight >= delivery.package.weight
    );

    if (availableVehicles.length === 0) {
      return { success: false, errors: ['No available vehicles'] };
    }

    // Select best vehicle (closest with best capacity match)
    const bestVehicle = availableVehicles[0]; // Simplified selection

    // Create or find existing route
    const route = await this.findOrCreateRoute(bestVehicle.id, delivery);

    // Assign delivery
    delivery.assignedVehicle = bestVehicle.id;
    delivery.assignedDriver = bestVehicle.driverId;
    delivery.routeId = route.id;
    delivery.status = 'picked_up';
    delivery.updatedAt = new Date();

    // Update vehicle status
    bestVehicle.status = 'on_delivery';

    return { success: true, errors: [] };
  }

  // Route Optimization
  private async findOrCreateRoute(vehicleId: string, delivery: Delivery): Promise<DeliveryRoute> {
    const vehicle = this.state.vehicles.get(vehicleId)!;

    // Check for existing incomplete route for this vehicle
    const existingRoute = Array.from(this.state.routes.values()).find(route => 
      route.vehicleId === vehicleId && 
      route.status === 'planned' &&
      route.stops.length < 8 // Max stops per route
    );

    if (existingRoute && this.config.enableMultiStop) {
      // Add to existing route
      existingRoute.stops.push({
        orderId: delivery.orderId,
        address: delivery.deliveryAddress,
        estimatedArrival: new Date(Date.now() + (existingRoute.stops.length * 15 * 60 * 1000)),
        status: 'pending'
      });

      // Re-optimize route
      await this.optimizeRoute(existingRoute.id);
      
      return existingRoute;
    } else {
      // Create new route
      const route: DeliveryRoute = {
        id: this.generateRouteId(),
        driverId: vehicle.driverId,
        vehicleId: vehicleId,
        stops: [{
          orderId: delivery.orderId,
          address: delivery.deliveryAddress,
          estimatedArrival: delivery.estimatedDelivery,
          status: 'pending'
        }],
        totalDistance: this.calculateDistance(
          vehicle.currentLocation || [0, 0],
          delivery.deliveryAddress.coordinates || [0, 0]
        ),
        estimatedDuration: 30, // minutes
        optimizationScore: 1.0,
        status: 'planned',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.state.routes.set(route.id, route);
      return route;
    }
  }

  async optimizeRoute(routeId: string): Promise<{ success: boolean; errors: string[] }> {
    if (!this.config.enableRouteOptimization) {
      return { success: false, errors: ['Route optimization not enabled'] };
    }

    const route = this.state.routes.get(routeId);
    if (!route) {
      return { success: false, errors: ['Route not found'] };
    }

    // Simple optimization: sort by distance from current location
    const vehicle = this.state.vehicles.get(route.vehicleId)!;
    const startLocation = vehicle.currentLocation || [0, 0];

    route.stops.sort((a, b) => {
      const distanceA = this.calculateDistance(startLocation, a.address.coordinates || [0, 0]);
      const distanceB = this.calculateDistance(startLocation, b.address.coordinates || [0, 0]);
      return distanceA - distanceB;
    });

    // Recalculate estimates
    let currentTime = new Date();
    let totalDistance = 0;
    let currentLocation = startLocation;

    for (let i = 0; i < route.stops.length; i++) {
      const stop = route.stops[i];
      const stopLocation = stop.address.coordinates || [0, 0];
      const distance = this.calculateDistance(currentLocation, stopLocation);
      
      totalDistance += distance;
      currentTime = new Date(currentTime.getTime() + (distance / 30 * 60 * 1000)); // 30 km/h avg speed
      
      stop.estimatedArrival = new Date(currentTime);
      currentLocation = stopLocation;
    }

    route.totalDistance = totalDistance;
    route.estimatedDuration = (currentTime.getTime() - new Date().getTime()) / (1000 * 60);
    route.optimizationScore = this.calculateOptimizationScore(route);
    route.updatedAt = new Date();

    return { success: true, errors: [] };
  }

  // Tracking & Updates
  async updateDeliveryStatus(deliveryId: string, status: Delivery['status'], data?: {
    location?: [number, number];
    notes?: string;
    proof?: Delivery['proof'];
  }): Promise<{ success: boolean; errors: string[] }> {
    const delivery = this.state.deliveries.get(deliveryId);
    if (!delivery) {
      return { success: false, errors: ['Delivery not found'] };
    }

    delivery.status = status;
    delivery.updatedAt = new Date();

    if (data?.location) {
      delivery.currentLocation = data.location;
    }

    if (status === 'delivered' && data?.proof) {
      delivery.proof = data.proof;
      delivery.actualDelivery = new Date();
      
      // Update performance metrics
      this.updatePerformanceMetrics(delivery);
    }

    // Send notifications
    await this.sendDeliveryNotification(delivery, status);

    return { success: true, errors: [] };
  }

  async trackDelivery(trackingNumber: string): Promise<{
    success: boolean;
    tracking?: {
      status: string;
      currentLocation?: [number, number];
      estimatedDelivery: Date;
      history: { status: string; timestamp: Date; location?: string }[];
    };
    errors: string[];
  }> {
    const delivery = Array.from(this.state.deliveries.values()).find(d => 
      d.trackingNumber === trackingNumber
    );

    if (!delivery) {
      return { success: false, errors: ['Invalid tracking number'] };
    }

    // In real implementation, this would fetch actual tracking history
    const tracking = {
      status: delivery.status,
      currentLocation: delivery.currentLocation,
      estimatedDelivery: delivery.estimatedDelivery,
      history: [
        { status: 'pending', timestamp: delivery.createdAt },
        { status: delivery.status, timestamp: delivery.updatedAt }
      ]
    };

    return { success: true, tracking, errors: [] };
  }

  // Ambassador Management
  async registerAmbassador(ambassadorData: {
    userId: string;
    name: string;
    phoneNumber: string;
    location: Ambassador['location'];
    capabilities: Ambassador['capabilities'];
  }): Promise<{ success: boolean; ambassadorId?: string; errors: string[] }> {
    const errors: string[] = [];

    if (!this.config.enableAmbassadorDelivery) {
      errors.push('Ambassador program not enabled');
      return { success: false, errors };
    }

    const ambassador: Ambassador = {
      id: this.generateAmbassadorId(),
      userId: ambassadorData.userId,
      name: ambassadorData.name,
      phoneNumber: ambassadorData.phoneNumber,
      location: ambassadorData.location,
      capabilities: ambassadorData.capabilities,
      stats: {
        totalDeliveries: 0,
        successfulDeliveries: 0,
        averageRating: 5.0,
        onTimeRate: 1.0,
        responseTime: 5
      },
      availability: {
        workingHours: { start: '08:00', end: '18:00' },
        workingDays: [1, 2, 3, 4, 5, 6], // Monday to Saturday
        isAvailable: true,
        maxDailyDeliveries: 10,
        currentAssignments: 0
      },
      earnings: {
        totalEarnings: 0,
        pendingPayments: 0,
        commissionRate: this.config.ambassadorCommissionRate
      },
      status: 'pending',
      joinedAt: new Date(),
      lastActiveAt: new Date()
    };

    this.state.ambassadors.set(ambassador.id, ambassador);

    return { success: true, ambassadorId: ambassador.id, errors: [] };
  }

  // Utility methods
  private calculateDistance(coord1: [number, number], coord2: [number, number]): number {
    // Haversine formula for calculating distance between two coordinates
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(coord2[0] - coord1[0]);
    const dLon = this.toRadians(coord2[1] - coord1[1]);
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(this.toRadians(coord1[0])) * Math.cos(this.toRadians(coord2[0])) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  private calculateDeliveryCost(method: string, distance: number, codAmount?: number): Delivery['cost'] {
    const baseFee = this.config.baseFee;
    const distanceFee = distance * this.config.perKmRate;
    const expediteFee = method === 'express' ? this.config.expediteFee : 0;
    const codFee = codAmount ? this.config.codFee : 0;

    return {
      baseFee,
      distanceFee,
      expediteFee,
      codFee,
      total: baseFee + distanceFee + expediteFee + codFee
    };
  }

  private calculateEstimatedDelivery(method: string, distance: number, scheduledDate?: Date): Date {
    const baseTime = scheduledDate || new Date();
    const deliveryHours = method === 'express' ? 2 : method === 'standard' ? 24 : 48;
    const additionalTime = distance > 10 ? Math.floor(distance / 10) * 2 : 0; // Extra hours for longer distances
    
    return new Date(baseTime.getTime() + (deliveryHours + additionalTime) * 60 * 60 * 1000);
  }

  private calculateOptimizationScore(route: DeliveryRoute): number {
    // Simple optimization score based on total distance vs. straight-line distance
    if (route.stops.length < 2) return 1.0;
    
    const straightLineDistance = this.calculateDistance(
      route.stops[0].address.coordinates || [0, 0],
      route.stops[route.stops.length - 1].address.coordinates || [0, 0]
    );
    
    return straightLineDistance / route.totalDistance;
  }

  private updatePerformanceMetrics(delivery: Delivery): void {
    if (delivery.actualDelivery && delivery.estimatedDelivery) {
      const onTime = delivery.actualDelivery <= delivery.estimatedDelivery;
      if (onTime) {
        this.state.performanceMetrics.onTimeRate = 
          (this.state.performanceMetrics.onTimeRate * 0.9) + (1.0 * 0.1);
      }
    }
  }

  private async sendDeliveryNotification(delivery: Delivery, status: string): Promise<void> {
    // In real implementation, integrate with CommunicationCore
    // to send SMS/WhatsApp notifications about delivery updates
  }

  // ID Generators
  private generateDeliveryId(): string {
    return 'del_' + Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  private generateRouteId(): string {
    return 'route_' + Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  private generateAmbassadorId(): string {
    return 'amb_' + Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  private generateTrackingNumber(): string {
    return 'EMP' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
  }

  // Getters
  getDelivery(deliveryId: string): Delivery | undefined {
    return this.state.deliveries.get(deliveryId);
  }

  getRoute(routeId: string): DeliveryRoute | undefined {
    return this.state.routes.get(routeId);
  }

  getAmbassador(ambassadorId: string): Ambassador | undefined {
    return this.state.ambassadors.get(ambassadorId);
  }

  getActiveDeliveries(): Delivery[] {
    return Array.from(this.state.deliveries.values()).filter(d => 
      ['picked_up', 'in_transit', 'out_for_delivery'].includes(d.status)
    );
  }

  getPerformanceMetrics(): typeof this.state.performanceMetrics {
    return { ...this.state.performanceMetrics };
  }

  getState(): LogisticsState {
    return {
      ...this.state,
      deliveries: new Map(this.state.deliveries),
      routes: new Map(this.state.routes),
      vehicles: new Map(this.state.vehicles),
      ambassadors: new Map(this.state.ambassadors),
      addresses: new Map(this.state.addresses),
      liveLocations: new Map(this.state.liveLocations),
      routeUpdates: new Map(this.state.routeUpdates),
      activeDeliveries: new Set(this.state.activeDeliveries),
      availableVehicles: new Set(this.state.availableVehicles),
      availableAmbassadors: new Set(this.state.availableAmbassadors)
    };
  }
}

// Preset configurations for different Empawa logistics needs
export const LogisticsConfigs = {
  buyer: {
    enableDelivery: true,
    deliveryMethods: ['standard', 'express', 'pickup'],
    deliveryZones: ['Greater Accra', 'Ashanti', 'Northern'],
    maxDeliveryDistance: 50,
    enableVehicleTracking: false,
    supportedVehicles: ['motorbike', 'bicycle'],
    enableMultiStop: false,
    enableReturnTrips: false,
    enableAmbassadorDelivery: true,
    ambassadorRadius: 10,
    enableAmbassadorCoordination: false,
    ambassadorCommissionRate: 0.15,
    enableScheduledDeliveries: true,
    enableTimeSlots: true,
    workingHours: { start: '06:00', end: '20:00' },
    workingDays: [1, 2, 3, 4, 5, 6],
    enableLiveTracking: true,
    enableETAUpdates: true,
    enableRouteOptimization: false,
    enableTrafficUpdates: false,
    enableMarketCoordination: true,
    enableRuralDelivery: false,
    enableSeasonalAdjustments: false,
    enableLocalLogistics: true,
    enableBulkDelivery: false,
    enableCOD: true,
    enableProofOfDelivery: true,
    enableReturnManagement: true,
    baseFee: 5.0,
    perKmRate: 1.0,
    expediteFee: 10.0,
    codFee: 2.0
  },

  seller: {
    enableDelivery: true,
    deliveryMethods: ['standard', 'express', 'pickup', 'ambassador'],
    deliveryZones: ['Greater Accra', 'Ashanti', 'Northern', 'Western', 'Eastern'],
    maxDeliveryDistance: 100,
    enableVehicleTracking: true,
    supportedVehicles: ['motorbike', 'bicycle', 'tricycle', 'car'],
    enableMultiStop: true,
    enableReturnTrips: true,
    enableAmbassadorDelivery: true,
    ambassadorRadius: 15,
    enableAmbassadorCoordination: true,
    ambassadorCommissionRate: 0.20,
    enableScheduledDeliveries: true,
    enableTimeSlots: true,
    workingHours: { start: '05:00', end: '22:00' },
    workingDays: [1, 2, 3, 4, 5, 6, 0],
    enableLiveTracking: true,
    enableETAUpdates: true,
    enableRouteOptimization: true,
    enableTrafficUpdates: false,
    enableMarketCoordination: true,
    enableRuralDelivery: true,
    enableSeasonalAdjustments: true,
    enableLocalLogistics: true,
    enableBulkDelivery: true,
    enableCOD: true,
    enableProofOfDelivery: true,
    enableReturnManagement: true,
    baseFee: 0, // Sellers don't pay base fee
    perKmRate: 0.8,
    expediteFee: 8.0,
    codFee: 1.5
  },

  ambassador: {
    enableDelivery: true,
    deliveryMethods: ['ambassador'],
    deliveryZones: ['All Regions'],
    maxDeliveryDistance: 25,
    enableVehicleTracking: true,
    supportedVehicles: ['motorbike', 'bicycle', 'tricycle'],
    enableMultiStop: true,
    enableReturnTrips: true,
    enableAmbassadorDelivery: true,
    ambassadorRadius: 20,
    enableAmbassadorCoordination: true,
    ambassadorCommissionRate: 0.25,
    enableScheduledDeliveries: false,
    enableTimeSlots: false,
    workingHours: { start: '06:00', end: '19:00' },
    workingDays: [1, 2, 3, 4, 5, 6],
    enableLiveTracking: true,
    enableETAUpdates: true,
    enableRouteOptimization: true,
    enableTrafficUpdates: false,
    enableMarketCoordination: true,
    enableRuralDelivery: true,
    enableSeasonalAdjustments: true,
    enableLocalLogistics: true,
    enableBulkDelivery: false,
    enableCOD: true,
    enableProofOfDelivery: true,
    enableReturnManagement: false,
    baseFee: 0,
    perKmRate: 1.2,
    expediteFee: 0,
    codFee: 2.5
  }
} satisfies Record<string, LogisticsConfig>;