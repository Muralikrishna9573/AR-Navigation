/**
 * Home Screen - Main entry point
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { LocationService } from '../services';
import { Location } from '../models';

export const HomeScreen: React.FC = () => {
  const [locations, setLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadLocations();
  }, []);

  const loadLocations = async () => {
    try {
      setIsLoading(true);
      // Replace with actual service call
      // const data = await locationService.getAllLocations();
      // setLocations(data);
    } catch (error) {
      console.error('Error loading locations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Campus Navigator</Text>
        <Text style={styles.subtitle}>Find your way around campus</Text>
      </View>

      {isLoading ? (
        <Text style={styles.loading}>Loading locations...</Text>
      ) : (
        <View style={styles.locationsContainer}>
          {locations.map(location => (
            <TouchableOpacity key={location.id} style={styles.locationCard}>
              <Text style={styles.locationName}>{location.name}</Text>
              <Text style={styles.locationDesc}>{location.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  header: {
    padding: 20,
    paddingTop: 40,
    backgroundColor: '#007AFF'
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)'
  },
  loading: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
    color: '#666'
  },
  locationsContainer: {
    padding: 16
  },
  locationCard: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12
  },
  locationName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4
  },
  locationDesc: {
    fontSize: 14,
    color: '#666'
  }
});
