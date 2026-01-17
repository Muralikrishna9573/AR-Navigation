/**
 * Buildings Screen - List and select campus buildings
 */

import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { buildingService } from '../services/BuildingService';
import { Building } from '../models';

type NavigationProp = NativeStackNavigationProp<any>;

interface BuildingWithSearch extends Building {
  matches: boolean;
}

export const BuildingsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [filteredBuildings, setFilteredBuildings] = useState<Building[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch buildings on mount
  useEffect(() => {
    loadBuildings();
  }, []);

  // Filter buildings when search query changes
  useEffect(() => {
    filterBuildings(searchQuery);
  }, [searchQuery, buildings]);

  const loadBuildings = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await buildingService.fetchAllBuildings();
      
      if (response.error) {
        setError(response.error.message || 'Failed to fetch buildings');
        setBuildings([]);
      } else {
        setBuildings(response.buildings);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      console.error('Error loading buildings:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const filterBuildings = (query: string) => {
    if (!query.trim()) {
      setFilteredBuildings(buildings);
      return;
    }

    const lowerQuery = query.toLowerCase();
    const filtered = buildings.filter(building =>
      building.name.toLowerCase().includes(lowerQuery) ||
      building.category.toLowerCase().includes(lowerQuery)
    );

    setFilteredBuildings(filtered);
  };

  const handleBuildingSelect = (building: Building) => {
    try {
      // Navigate to OutdoorNavigationScreen with selected building
      navigation.navigate('OutdoorNavigation', {
        destination: building,
        buildingId: building.buildingId,
        buildingName: building.name,
        coordinates: {
          latitude: building.latitude,
          longitude: building.longitude
        }
      });
    } catch (err) {
      Alert.alert('Navigation Error', 'Failed to navigate to selected building');
      console.error('Navigation error:', err);
    }
  };

  const renderBuildingItem = ({ item }: { item: Building }) => (
    <TouchableOpacity
      style={styles.buildingCard}
      onPress={() => handleBuildingSelect(item)}
      activeOpacity={0.7}
    >
      <View style={styles.buildingHeader}>
        <Text style={styles.buildingName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.buildingCategory}>{item.category}</Text>
      </View>

      <View style={styles.buildingInfo}>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Location:</Text>
          <Text style={styles.infoValue}>
            {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
          </Text>
        </View>

        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Floors:</Text>
          <Text style={styles.infoValue}>{item.floors}</Text>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <Text style={styles.selectButtonText}>Select as Destination →</Text>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      {searchQuery && filteredBuildings.length === 0 ? (
        <>
          <Text style={styles.emptyText}>No buildings found</Text>
          <Text style={styles.emptySubtext}>
            Try searching for different keywords
          </Text>
        </>
      ) : (
        <>
          <Text style={styles.emptyText}>No buildings available</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={loadBuildings}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading buildings...</Text>
      </View>
    );
  }

  if (error && buildings.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>⚠ {error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={loadBuildings}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Campus Buildings</Text>
        <Text style={styles.headerSubtitle}>
          {filteredBuildings.length} of {buildings.length} buildings
        </Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search buildings by name or category..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
          clearButtonMode="while-editing"
        />
      </View>

      {/* Buildings List */}
      <FlatList
        data={filteredBuildings}
        renderItem={renderBuildingItem}
        keyExtractor={item => item.buildingId}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmptyState}
        scrollEnabled={true}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8'
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20
  },
  header: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 20
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)'
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0'
  },
  searchInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#333'
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexGrow: 1
  },
  buildingCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3
  },
  buildingHeader: {
    marginBottom: 12
  },
  buildingName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4
  },
  buildingCategory: {
    fontSize: 13,
    color: '#007AFF',
    fontWeight: '500'
  },
  buildingInfo: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500'
  },
  infoValue: {
    fontSize: 12,
    color: '#333',
    fontWeight: '600'
  },
  buttonContainer: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center'
  },
  selectButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666'
  },
  errorText: {
    fontSize: 16,
    color: '#d32f2f',
    textAlign: 'center',
    marginBottom: 20
  },
  retryButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 16
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center'
  }
});
