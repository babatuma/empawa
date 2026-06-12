import type { 
  Courier, 
  DeliveryRequest, 
  DeliveryTracking, 
  CourierRating, 
  CourierPayment,
  InsertCourier,
  InsertDeliveryRequest,
  InsertDeliveryTracking,
  InsertCourierRating,
  InsertCourierPayment
} from "@shared/schema";
import { 
  estimateDistanceBetweenAddresses, 
  calculateCourierSuitabilityScore,
  estimateDeliveryTime,
  validateGhanaDigitalAddress 
} from './utils/ghana-address-utils';
import { geoServices, type GeoLocation } from './services/geoServices';

/**
 * Logistics & Delivery Service
 * Priority 4: Community Couriers Network Effect
 * 
 * Features:
 * - Community Couriers registration
 * - Smart courier matching algorithm
 * - Real-time delivery tracking
 * - Two-way rating system
 * - Commission-based payments
 */
export class LogisticsService {
  
  constructor() {
    console.log('🚚 Logistics & Delivery Service initialized');
  }

  // =============================================
  // COURIER MANAGEMENT
  // =============================================

  async registerCourier(courierData: Omit<InsertCourier, 'courierCode' | 'createdAt' | 'updatedAt'>): Promise<Courier> {
    try {
      const { storage } = await import('./storage');
      
      // Generate unique courier code
      const courierCode = this.generateCourierCode();
      
      const courier = await storage.createCourier({
        ...courierData,
        courierCode,
        status: 'offline',
        isVerified: false,
        rating: 5.0,
        totalDeliveries: 0,
        totalEarnings: 0,
        commissionRate: 15.0 // 15% default commission
      });

      console.log(`✅ New courier registered: ${courier.courierCode} - ${courier.fullName}`);
      return courier;
    } catch (error) {
      console.error('❌ Failed to register courier:', error);
      throw error;
    }
  }

  async getAvailableCouriers(pickupLocation?: { lat: number; lng: number }): Promise<Courier[]> {
    try {
      const { storage } = await import('./storage');
      const availableCouriers = await storage.getAvailableCouriers(pickupLocation);
      
      // Sort by distance if location provided, otherwise by rating
      if (pickupLocation) {
        return availableCouriers.sort((a, b) => {
          // Guard against missing location data
          if (!a.currentLocation || !b.currentLocation) {
            if (!a.currentLocation && !b.currentLocation) return 0;
            if (!a.currentLocation) return 1;
            if (!b.currentLocation) return -1;
          }
          
          const distanceA = geoServices.calculateDistance(pickupLocation, a.currentLocation as GeoLocation);
          const distanceB = geoServices.calculateDistance(pickupLocation, b.currentLocation as GeoLocation);
          return distanceA - distanceB;
        });
      }
      
      return availableCouriers.sort((a, b) => parseFloat(b.rating?.toString() || '0') - parseFloat(a.rating?.toString() || '0'));
    } catch (error) {
      console.error('❌ Failed to get available couriers:', error);
      throw error;
    }
  }

  async updateCourierLocation(courierId: number, location: { lat: number; lng: number; address?: string }): Promise<Courier | undefined> {
    try {
      const { storage } = await import('./storage');
      return await storage.updateCourierLocation(courierId, location);
    } catch (error) {
      console.error('❌ Failed to update courier location:', error);
      throw error;
    }
  }

  // =============================================
  // DELIVERY REQUEST MANAGEMENT
  // =============================================

  async createDeliveryRequest(requestData: Omit<InsertDeliveryRequest, 'requestCode' | 'status' | 'createdAt' | 'updatedAt'>): Promise<DeliveryRequest> {
    try {
      const { storage } = await import('./storage');
      
      // Generate unique request code
      const requestCode = this.generateRequestCode();
      
      // Calculate delivery fee based on distance using geo services
      const distance = geoServices.calculateDistance(
        requestData.pickupLocation as GeoLocation,
        requestData.deliveryLocation as GeoLocation
      );
      
      const deliveryFee = this.calculateDeliveryFee(distance, requestData.packageValue);

      const request = await storage.createDeliveryRequest({
        ...requestData,
        requestCode,
        distance,
        deliveryFee,
        status: 'requested'
      });

      console.log(`📦 New delivery request: ${request.requestCode} - ${distance.toFixed(2)}km - GHS ${deliveryFee}`);
      
      // Try to auto-assign to nearest available courier
      await this.autoAssignCourier(request.id);
      
      return request;
    } catch (error) {
      console.error('❌ Failed to create delivery request:', error);
      throw error;
    }
  }

  // =============================================
  // COURIER MATCHING ALGORITHM
  // =============================================

  async autoAssignCourier(deliveryRequestId: number): Promise<boolean> {
    try {
      const { storage } = await import('./storage');
      const request = await storage.getDeliveryRequest(deliveryRequestId);
      
      if (!request || request.status !== 'requested') {
        return false;
      }

      // Find best courier based on:
      // 1. Availability (status = 'available')
      // 2. Distance from pickup location
      // 3. Rating and delivery history
      // 4. Vehicle type suitability
      
      const availableCouriers = await this.getAvailableCouriers(request.pickupLocation as any);
      
      if (availableCouriers.length === 0) {
        console.log(`⏳ No available couriers for delivery ${request.requestCode}`);
        return false;
      }

      // Smart matching algorithm
      const bestCourier = this.findBestCourier(request, availableCouriers);
      
      if (bestCourier) {
        await storage.assignCourierToDelivery(deliveryRequestId, bestCourier.id);
        await storage.updateCourierStatus(bestCourier.id, 'busy');
        
        // Create initial tracking entry
        await this.createTrackingUpdate(deliveryRequestId, bestCourier.id, {
          status: 'assigned',
          statusMessage: `Courier ${bestCourier.fullName} assigned to your delivery`,
          currentLocation: bestCourier.currentLocation as any
        });

        console.log(`🎯 Auto-assigned courier ${bestCourier.courierCode} to delivery ${request.requestCode}`);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('❌ Failed to auto-assign courier:', error);
      return false;
    }
  }

  // =============================================
  // DELIVERY TRACKING
  // =============================================

  async createTrackingUpdate(
    deliveryRequestId: number, 
    courierId: number, 
    updateData: {
      status: string;
      statusMessage?: string;
      currentLocation: { lat: number; lng: number; address?: string };
      estimatedArrival?: Date;
    }
  ): Promise<DeliveryTracking> {
    try {
      const { storage } = await import('./storage');
      
      const tracking = await storage.createDeliveryTracking({
        deliveryRequestId,
        courierId,
        currentLocation: updateData.currentLocation,
        status: updateData.status as any,
        statusMessage: updateData.statusMessage,
        estimatedArrival: updateData.estimatedArrival
      });

      // Update delivery request status
      await storage.updateDeliveryRequest(deliveryRequestId, {
        status: updateData.status as any
      });

      console.log(`📍 Tracking update: ${updateData.status} - ${updateData.statusMessage}`);
      return tracking;
    } catch (error) {
      console.error('❌ Failed to create tracking update:', error);
      throw error;
    }
  }

  // =============================================
  // RATINGS & PAYMENTS
  // =============================================

  async createCourierRating(ratingData: Omit<InsertCourierRating, 'createdAt'>): Promise<CourierRating> {
    try {
      const { storage } = await import('./storage');
      
      const rating = await storage.createCourierRating(ratingData);
      
      // Update courier's average rating
      await this.updateCourierAverageRating(ratingData.courierId);
      
      console.log(`⭐ New rating: Courier ${ratingData.courierId} - ${ratingData.courierRating}/5 stars`);
      return rating;
    } catch (error) {
      console.error('❌ Failed to create courier rating:', error);
      throw error;
    }
  }

  async processCourierPayment(deliveryRequestId: number): Promise<CourierPayment> {
    try {
      const { storage } = await import('./storage');
      const request = await storage.getDeliveryRequest(deliveryRequestId);
      
      if (!request || !request.assignedCourierId) {
        throw new Error('Invalid delivery request or no assigned courier');
      }

      const courier = await storage.getCourier(request.assignedCourierId);
      if (!courier) {
        throw new Error('Courier not found');
      }

      // Calculate payment breakdown
      const deliveryFee = parseFloat(request.deliveryFee.toString());
      const commissionRate = parseFloat(courier.commissionRate.toString());
      const platformFee = (deliveryFee * commissionRate) / 100;
      const courierEarnings = deliveryFee - platformFee;

      const payment = await storage.createCourierPayment({
        courierId: request.assignedCourierId,
        deliveryRequestId,
        deliveryFee: request.deliveryFee,
        commissionRate: courier.commissionRate,
        courierEarnings,
        platformFee,
        status: 'pending'
      });

      // Update courier total earnings
      await storage.updateCourier(request.assignedCourierId, {
        totalEarnings: parseFloat(courier.totalEarnings.toString()) + courierEarnings,
        totalDeliveries: courier.totalDeliveries + 1
      });

      console.log(`💰 Payment processed: GHS ${courierEarnings} for courier ${courier.courierCode}`);
      return payment;
    } catch (error) {
      console.error('❌ Failed to process courier payment:', error);
      throw error;
    }
  }

  // =============================================
  // UTILITY METHODS
  // =============================================

  private generateCourierCode(): string {
    const timestamp = Date.now().toString().slice(-6);
    return `EMP${timestamp}`;
  }

  private generateRequestCode(): string {
    const year = new Date().getFullYear();
    const timestamp = Date.now().toString().slice(-6);
    return `DEL${year}${timestamp}`;
  }

  private calculateDistance(point1: { lat: number; lng: number }, point2: { lat: number; lng: number }): number {
    // Haversine formula for calculating distance between two points
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(point2.lat - point1.lat);
    const dLng = this.toRadians(point2.lng - point1.lng);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRadians(point1.lat)) * Math.cos(this.toRadians(point2.lat)) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  private calculateDeliveryFee(distance: number, packageValue?: number): number {
    // Ghana delivery pricing model
    const baseFee = 5.0; // GHS 5 base fee
    const perKmRate = 2.0; // GHS 2 per km
    const distanceFee = distance * perKmRate;
    
    // Add insurance fee for valuable packages
    const insuranceFee = packageValue && packageValue > 100 ? packageValue * 0.01 : 0;
    
    return Math.round((baseFee + distanceFee + insuranceFee) * 100) / 100;
  }

  private findBestCourier(request: DeliveryRequest, availableCouriers: Courier[]): Courier | null {
    if (availableCouriers.length === 0) return null;

    // Score each courier based on multiple factors
    const scoredCouriers = availableCouriers.map(courier => {
      let score = 0;
      
      // Use digital addresses if available for more accurate scoring
      if (request.pickupDigitalAddress && courier.digitalAddress && 
          validateGhanaDigitalAddress(request.pickupDigitalAddress) && 
          validateGhanaDigitalAddress(courier.digitalAddress)) {
        
        // Digital address-based scoring (max 100 points)
        score = calculateCourierSuitabilityScore(
          courier.digitalAddress,
          request.pickupDigitalAddress,
          request.deliveryDigitalAddress || '',
          parseFloat(courier.rating?.toString() || '5.0'),
          courier.totalDeliveries || 0
        );
        
        console.log(`📍 ${courier.courierCode}: Digital address scoring = ${score}`);
        
      } else {
        // Fallback to GPS-based scoring for legacy requests
        
        // Distance score (closer is better, max 40 points)
        const distance = this.calculateDistance(
          request.pickupLocation as any,
          courier.currentLocation as any
        );
        score += Math.max(0, 40 - distance * 2);
        
        // Rating score (max 30 points)
        score += parseFloat(courier.rating?.toString() || '0') * 6;
        
        // Experience score (max 20 points)
        score += Math.min(20, courier.totalDeliveries * 0.5);
        
        // Vehicle suitability score (max 10 points)
        score += this.getVehicleSuitabilityScore(courier.vehicleType, request);
        
        console.log(`🗺️ ${courier.courierCode}: GPS-based scoring = ${score}`);
      }
      
      return { courier, score };
    });

    // Return courier with highest score
    scoredCouriers.sort((a, b) => b.score - a.score);
    const bestMatch = scoredCouriers[0];
    
    console.log(`🎯 Best courier match: ${bestMatch.courier.courierCode} (${bestMatch.score} points)`);
    return bestMatch.courier;
  }

  private getVehicleSuitabilityScore(vehicleType: string, request: DeliveryRequest): number {
    // Vehicle scoring based on package characteristics
    const packageValue = parseFloat(request.packageValue?.toString() || '0');
    
    switch (vehicleType) {
      case 'motorbike':
        return packageValue < 200 ? 10 : 6; // Good for small, quick deliveries
      case 'car':
        return packageValue > 100 ? 10 : 8; // Good for valuable items
      case 'bicycle':
        return packageValue < 50 ? 8 : 4; // Good for very small items
      case 'tricycle':
        return 7; // Moderate for most deliveries
      default:
        return 5;
    }
  }

  private async updateCourierAverageRating(courierId: number): Promise<void> {
    try {
      const { storage } = await import('./storage');
      const ratings = await storage.getCourierRatings(courierId);
      
      if (ratings.length === 0) return;
      
      const validRatings = ratings.filter(r => r.courierRating !== null).map(r => r.courierRating!);
      const averageRating = validRatings.reduce((sum, rating) => sum + rating, 0) / validRatings.length;
      
      await storage.updateCourier(courierId, {
        rating: Math.round(averageRating * 100) / 100
      });
    } catch (error) {
      console.error('❌ Failed to update courier average rating:', error);
    }
  }
}

// Export singleton instance
export const logisticsService = new LogisticsService();