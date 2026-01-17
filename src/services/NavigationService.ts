/**
 * Navigation/Route service for calculating routes
 */

import { Route, RouteStep, TransportMode } from '../models';

class NavigationService {
  /**
   * Calculate route between two locations
   */
  async calculateRoute(
    from: { latitude: number; longitude: number },
    to: { latitude: number; longitude: number },
    transportMode: TransportMode = TransportMode.WALKING
  ): Promise<Route> {
    try {
      // Replace with actual routing API (Google Maps, Mapbox, etc.)
      const distance = this.calculateDistance(from, to);
      const duration = this.estimateDuration(distance, transportMode);

      return {
        id: `route_${Date.now()}`,
        from: '',
        to: '',
        steps: this.generateMockSteps(from, to),
        totalDistance: distance,
        totalDuration: duration,
        transportMode
      };
    } catch (error) {
      console.error('Error calculating route:', error);
      throw error;
    }
  }

  /**
   * Calculate straight-line distance between two points (Haversine formula)
   */
  private calculateDistance(
    from: { latitude: number; longitude: number },
    to: { latitude: number; longitude: number }
  ): number {
    const R = 6371; // Earth's radius in km
    const dLat = ((to.latitude - from.latitude) * Math.PI) / 180;
    const dLon = ((to.longitude - from.longitude) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((from.latitude * Math.PI) / 180) *
        Math.cos((to.latitude * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c * 1000; // Convert to meters
  }

  /**
   * Estimate duration based on distance and transport mode
   */
  private estimateDuration(distance: number, transportMode: TransportMode): number {
    const speeds = {
      [TransportMode.WALKING]: 1.4, // m/s (5 km/h)
      [TransportMode.CYCLING]: 5.5, // m/s (20 km/h)
      [TransportMode.WHEELCHAIR]: 1.0 // m/s (3.6 km/h)
    };

    return Math.round(distance / speeds[transportMode]);
  }

  /**
   * Generate mock route steps
   */
  private generateMockSteps(
    from: { latitude: number; longitude: number },
    to: { latitude: number; longitude: number }
  ): RouteStep[] {
    return [
      {
        id: '1',
        instruction: 'Start from current location',
        coordinates: from,
        distance: 0,
        duration: 0
      },
      {
        id: '2',
        instruction: 'Head north on main campus road',
        coordinates: {
          latitude: from.latitude + 0.001,
          longitude: from.longitude
        },
        distance: 100,
        duration: 70
      },
      {
        id: '3',
        instruction: 'Turn right at the library',
        coordinates: to,
        distance: 150,
        duration: 100
      }
    ];
  }
}

export const navigationService = new NavigationService();
