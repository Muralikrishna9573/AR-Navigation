/**
 * Firebase service for database operations
 */

import { db } from '../config/firebase';
import { Location, User, Route } from '../models';
import { serverTimestamp } from 'firebase/firestore';

class FirebaseService {
  /**
   * Fetch locations from Firestore
   */
  async fetchLocations(): Promise<Location[]> {
    try {
      const snapshot = await db.collection('locations').get();
      return snapshot.docs.map(doc => doc.data() as Location);
    } catch (error) {
      console.error('Error fetching locations from Firebase:', error);
      throw error;
    }
  }

  /**
   * Save location to Firestore
   */
  async saveLocation(location: Location): Promise<void> {
    try {
      await db.collection('locations').doc(location.id).set(location);
    } catch (error) {
      console.error('Error saving location to Firebase:', error);
      throw error;
    }
  }

  /**
   * Save user to Firestore
   */
  async saveUser(user: User): Promise<void> {
    try {
      await db.collection('users').doc(user.id).set(user);
    } catch (error) {
      console.error('Error saving user to Firebase:', error);
      throw error;
    }
  }

  /**
   * Fetch user from Firestore
   */
  async fetchUser(userId: string): Promise<User | null> {
    try {
      const doc = await db.collection('users').doc(userId).get();
      return doc.exists() ? (doc.data() as User) : null;
    } catch (error) {
      console.error('Error fetching user from Firebase:', error);
      throw error;
    }
  }

  /**
   * Save route history
   */
  async saveRouteHistory(userId: string, route: Route): Promise<void> {
    try {
      await db
        .collection('users')
        .doc(userId)
        .collection('routeHistory')
        .add({
          ...route,
          timestamp: serverTimestamp()
        });
    } catch (error) {
      console.error('Error saving route history:', error);
      throw error;
    }
  }

  /**
   * Subscribe to real-time location updates
   */
  subscribeToLocations(callback: (locations: Location[]) => void): () => void {
    const unsubscribe = db
      .collection('locations')
      .onSnapshot(
        snapshot => {
          const locations = snapshot.docs.map(doc => doc.data() as Location);
          callback(locations);
        },
        error => console.error('Error subscribing to locations:', error)
      );

    return unsubscribe;
  }
}

export const firebaseService = new FirebaseService();
