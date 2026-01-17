/**
 * Building Service for Firestore operations
 * Handles fetching and managing campus building data
 */

import { db } from '../config/firebase';
import { Building } from '../models';

interface FetchBuildingsResponse {
  buildings: Building[];
  loading: boolean;
  error: Error | null;
}

class BuildingService {
  /**
   * Fetch all campus buildings from Firestore
   * @returns Promise with buildings data, loading, and error states
   */
  async fetchAllBuildings(): Promise<FetchBuildingsResponse> {
    const response: FetchBuildingsResponse = {
      buildings: [],
      loading: true,
      error: null
    };

    try {
      const snapshot = await db.collection('buildings').get();

      response.buildings = snapshot.docs.map(doc => {
        const data = doc.data();
        if (!data) {
          return null;
        }
        return {
          buildingId: doc.id,
          name: data.name || '',
          category: data.category || '',
          latitude: data.latitude || 0,
          longitude: data.longitude || 0,
          floors: data.floors || 0
        } as Building;
      }).filter((building): building is Building => building !== null);

      response.loading = false;
      return response;
    } catch (error) {
      response.loading = false;
      response.error = error instanceof Error ? error : new Error(String(error));
      console.error('Error fetching buildings from Firestore:', error);
      return response;
    }
  }

  /**
   * Fetch building by ID
   * @param buildingId - The building ID to fetch
   * @returns Promise with building data or null
   */
  async fetchBuildingById(buildingId: string): Promise<Building | null> {
    try {
      const doc = await db.collection('buildings').doc(buildingId).get();

      if (!doc.exists) {
        return null;
      }

      const data = doc.data();
      if (!data) {
        return null;
      }
      return {
        buildingId: doc.id,
        name: data.name || '',
        category: data.category || '',
        latitude: data.latitude || 0,
        longitude: data.longitude || 0,
        floors: data.floors || 0
      } as Building;
    } catch (error) {
      console.error(`Error fetching building ${buildingId}:`, error);
      throw error;
    }
  }

  /**
   * Fetch buildings by category
   * @param category - The building category to filter by
   * @returns Promise with buildings array and error state
   */
  async fetchBuildingsByCategory(category: string): Promise<{ buildings: Building[]; error: Error | null }> {
    try {
      const snapshot = await db
        .collection('buildings')
        .where('category', '==', category)
        .get();

      const buildings = snapshot.docs.map(doc => {
        const data = doc.data();
        if (!data) {
          return null;
        }
        return {
          buildingId: doc.id,
          name: data.name || '',
          category: data.category || '',
          latitude: data.latitude || 0,
          longitude: data.longitude || 0,
          floors: data.floors || 0
        } as Building;
      }).filter((building): building is Building => building !== null);

      return { buildings, error: null };
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      console.error(`Error fetching buildings in category ${category}:`, error);
      return { buildings: [], error: err };
    }
  }

  /**
   * Subscribe to real-time updates of all buildings
   * @param callback - Function to call when buildings data changes
   * @returns Unsubscribe function
   */
  subscribeToBuildings(callback: (response: FetchBuildingsResponse) => void): () => void {
    const unsubscribe = db.collection('buildings').onSnapshot(
      snapshot => {
        const buildings = snapshot.docs.map(doc => {
          const data = doc.data();
          if (!data) {
            return null;
          }
          return {
            buildingId: doc.id,
            name: data.name || '',
            category: data.category || '',
            latitude: data.latitude || 0,
            longitude: data.longitude || 0,
            floors: data.floors || 0
          } as Building;
        }).filter((building): building is Building => building !== null);

        callback({
          buildings,
          loading: false,
          error: null
        });
      },
      error => {
        callback({
          buildings: [],
          loading: false,
          error: error instanceof Error ? error : new Error(String(error))
        });
      }
    );

    return unsubscribe;
  }

  /**
   * Save a new building to Firestore
   * @param building - Building object to save
   * @returns Promise with building ID
   */
  async saveBuilding(building: Building): Promise<string> {
    try {
      const docRef = await db.collection('buildings').add({
        name: building.name,
        category: building.category,
        latitude: building.latitude,
        longitude: building.longitude,
        floors: building.floors,
        createdAt: new Date()
      });

      return docRef.id;
    } catch (error) {
      console.error('Error saving building:', error);
      throw error;
    }
  }

  /**
   * Update an existing building
   * @param buildingId - ID of building to update
   * @param updates - Partial building data to update
   * @returns Promise that resolves when update is complete
   */
  async updateBuilding(buildingId: string, updates: Partial<Building>): Promise<void> {
    try {
      await db.collection('buildings').doc(buildingId).update({
        ...updates,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error(`Error updating building ${buildingId}:`, error);
      throw error;
    }
  }
}

export const buildingService = new BuildingService();
