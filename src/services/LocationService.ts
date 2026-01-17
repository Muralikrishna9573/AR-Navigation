/**
 * Location service for fetching campus locations
 */

import { Location, LocationCategory } from '../models';

class LocationService {
  private mockLocations: Location[] = [
    {
      id: '1',
      name: 'Main Library',
      description: 'Central library with extensive resources',
      coordinates: { latitude: 40.1105, longitude: -88.2073 },
      category: LocationCategory.LIBRARY,
      address: '123 Campus St',
      openingHours: '8:00 AM - 10:00 PM',
      phone: '(555) 123-4567'
    },
    {
      id: '2',
      name: 'Student Center',
      description: 'Hub for student activities and events',
      coordinates: { latitude: 40.1115, longitude: -88.2083 },
      category: LocationCategory.ADMIN,
      address: '456 Campus Ave'
    }
  ];

  /**
   * Fetch all locations
   */
  async getAllLocations(): Promise<Location[]> {
    try {
      // Replace with actual API call
      // const response = await fetch('your-api-endpoint');
      // return response.json();
      return this.mockLocations;
    } catch (error) {
      console.error('Error fetching locations:', error);
      throw error;
    }
  }

  /**
   * Fetch location by ID
   */
  async getLocationById(id: string): Promise<Location | null> {
    try {
      const location = this.mockLocations.find(loc => loc.id === id);
      return location || null;
    } catch (error) {
      console.error('Error fetching location:', error);
      throw error;
    }
  }

  /**
   * Search locations by name or category
   */
  async searchLocations(query: string, category?: LocationCategory): Promise<Location[]> {
    try {
      let results = this.mockLocations.filter(loc =>
        loc.name.toLowerCase().includes(query.toLowerCase()) ||
        loc.description.toLowerCase().includes(query.toLowerCase())
      );

      if (category) {
        results = results.filter(loc => loc.category === category);
      }

      return results;
    } catch (error) {
      console.error('Error searching locations:', error);
      throw error;
    }
  }

  /**
   * Fetch locations by category
   */
  async getLocationsByCategory(category: LocationCategory): Promise<Location[]> {
    try {
      return this.mockLocations.filter(loc => loc.category === category);
    } catch (error) {
      console.error('Error fetching locations by category:', error);
      throw error;
    }
  }
}

export const locationService = new LocationService();
