/**
 * Location tracking service using device GPS
 * Provides real-time GPS location with latitude, longitude, and accuracy
 */

import * as Location from 'expo-location';

export interface GPSCoordinates {
  latitude: number;
  longitude: number;
  accuracy: number;
  altitude?: number;
  altitudeAccuracy?: number;
  heading?: number;
  speed?: number;
  timestamp: number;
}

export interface LocationPermissionStatus {
  granted: boolean;
  status: Location.PermissionStatus;
  canAskAgain: boolean;
}

class LocationTrackingService {
  private isTracking = false;
  private locationSubscription: Location.LocationSubscription | null = null;
  private updateInterval = 2000; // 2 seconds
  private lastUpdateTime = 0;

  /**
   * Request location permissions
   * @returns Permission status with details
   */
  async requestPermissions(): Promise<LocationPermissionStatus> {
    try {
      const foreground = await Location.requestForegroundPermissionsAsync();
      return {
        granted: foreground.status === 'granted',
        status: foreground.status,
        canAskAgain: foreground.canAskAgain
      };
    } catch (error) {
      console.error('Error requesting location permissions:', error);
      return {
        granted: false,
        status: 'undetermined' as Location.PermissionStatus,
        canAskAgain: false
      };
    }
  }

  /**
   * Check current permission status
   * @returns Current permission status without requesting
   */
  async checkPermissionStatus(): Promise<LocationPermissionStatus> {
    try {
      const status = await Location.getForegroundPermissionsAsync();
      return {
        granted: status.status === 'granted',
        status: status.status,
        canAskAgain: status.canAskAgain
      };
    } catch (error) {
      console.error('Error checking location permissions:', error);
      return {
        granted: false,
        status: 'undetermined' as Location.PermissionStatus,
        canAskAgain: false
      };
    }
  }

  /**
   * Get current GPS location
   * @returns GPS coordinates with latitude, longitude, and accuracy
   */
  async getCurrentLocation(): Promise<GPSCoordinates | null> {
    try {
      const permissionStatus = await this.checkPermissionStatus();
      if (!permissionStatus.granted) {
        console.warn('Location permission not granted');
        return null;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High
      });

      return this.normalizeLocationData(location);
    } catch (error) {
      console.error('Error getting current location:', error);
      return null;
    }
  }

  /**
   * Start tracking location with updates every 2 seconds
   * @param callback Function to call when location updates
   * @returns Promise that resolves when tracking starts or rejects on error
   */
  async startTracking(callback: (location: GPSCoordinates) => void): Promise<void> {
    try {
      const permissionStatus = await this.requestPermissions();
      if (!permissionStatus.granted) {
        throw new Error('Location permissions not granted');
      }

      // Remove existing subscription if any
      if (this.locationSubscription) {
        this.locationSubscription.remove();
      }

      // Watch position with 2-second updates
      this.locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: this.updateInterval, // 2 seconds
          distanceInterval: 0 // Update on any change
        },
        (location: Location.LocationObject) => {
          const now = Date.now();
          // Only trigger callback if 2 seconds have passed
          if (now - this.lastUpdateTime >= this.updateInterval) {
            this.lastUpdateTime = now;
            const normalizedLocation = this.normalizeLocationData(location);
            callback(normalizedLocation);
          }
        }
      );

      this.isTracking = true;
      console.log('Location tracking started (updating every 2 seconds)');
    } catch (error) {
      console.error('Error starting location tracking:', error);
      this.isTracking = false;
      throw error;
    }
  }

  /**
   * Stop tracking location
   */
  stopTracking(): void {
    if (this.locationSubscription) {
      this.locationSubscription.remove();
      this.locationSubscription = null;
      this.isTracking = false;
      console.log('Location tracking stopped');
    }
  }

  /**
   * Check if currently tracking location
   */
  isCurrentlyTracking(): boolean {
    return this.isTracking;
  }

  /**
   * Normalize location data to GPS coordinates format
   * @param location Raw location object from expo-location
   * @returns Normalized GPS coordinates
   */
  private normalizeLocationData(location: Location.LocationObject): GPSCoordinates {
    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      accuracy: location.coords.accuracy || 0,
      altitude: location.coords.altitude || undefined,
      altitudeAccuracy: location.coords.altitudeAccuracy || undefined,
      heading: location.coords.heading || undefined,
      speed: location.coords.speed || undefined,
      timestamp: location.timestamp
    };
  }

  /**
   * Calculate distance between two coordinates using Haversine formula
   * @param lat1 First latitude
   * @param lon1 First longitude
   * @param lat2 Second latitude
   * @param lon2 Second longitude
   * @returns Distance in meters
   */
  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371000; // Earth's radius in meters
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Get address from coordinates (reverse geocoding)
   */
  async getAddressFromCoordinates(
    latitude: number,
    longitude: number
  ): Promise<any[] | null> {
    try {
      const addresses = await Location.reverseGeocodeAsync({ latitude, longitude });
      return addresses;
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      return null;
    }
  }
}

export const locationTrackingService = new LocationTrackingService();
