import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  DestinationSelect: undefined;
  OutdoorNavigation: {
    destination: { latitude: number; longitude: number };
    routeId?: string;
    destinationName?: string;
  };
};

export type DestinationSelectScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'DestinationSelect'
>;

interface Destination {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  distance?: string;
}

// Sample destinations (in production, these would come from Firestore)
const SAMPLE_DESTINATIONS: Destination[] = [
  {
    id: '1',
    name: 'Main Library',
    latitude: 40.7258,
    longitude: -74.0086,
    distance: '1.2 km',
  },
  {
    id: '2',
    name: 'Student Center',
    latitude: 40.7268,
    longitude: -74.0096,
    distance: '0.8 km',
  },
  {
    id: '3',
    name: 'Engineering Building',
    latitude: 40.7248,
    longitude: -74.0076,
    distance: '0.5 km',
  },
  {
    id: '4',
    name: 'Science Lab',
    latitude: 40.7278,
    longitude: -74.0106,
    distance: '1.5 km',
  },
  {
    id: '5',
    name: 'Dining Hall',
    latitude: 40.7238,
    longitude: -74.0066,
    distance: '0.3 km',
  },
];

/**
 * Screen for selecting navigation destination
 * Displays list of popular locations and allows custom coordinates entry
 */
export const DestinationSelectScreen: React.FC<DestinationSelectScreenProps> = ({
  navigation,
}) => {
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(false);
  const [customLat, setCustomLat] = useState('');
  const [customLng, setCustomLng] = useState('');

  const filteredDestinations = SAMPLE_DESTINATIONS.filter((dest) =>
    dest.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleSelectDestination = (destination: Destination) => {
    navigation.navigate('OutdoorNavigation', {
      destination: {
        latitude: destination.latitude,
        longitude: destination.longitude,
      },
      destinationName: destination.name,
    });
  };

  const handleCustomCoordinates = () => {
    const lat = parseFloat(customLat);
    const lng = parseFloat(customLng);

    if (isNaN(lat) || isNaN(lng)) {
      alert('Please enter valid coordinates');
      return;
    }

    navigation.navigate('OutdoorNavigation', {
      destination: {
        latitude: lat,
        longitude: lng,
      },
      destinationName: 'Custom Location',
    });
  };

  const renderDestinationItem = ({ item }: { item: Destination }) => (
    <TouchableOpacity
      style={styles.destinationItem}
      onPress={() => handleSelectDestination(item)}
    >
      <View style={styles.destinationContent}>
        <Text style={styles.destinationName}>{item.name}</Text>
        {item.distance && (
          <Text style={styles.destinationDistance}>{item.distance}</Text>
        )}
      </View>
      <Text style={styles.arrowIcon}>→</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Select Destination</Text>
        <Text style={styles.subtitle}>Choose a location to navigate to</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search destinations..."
          placeholderTextColor="rgba(255, 255, 255, 0.5)"
          value={searchText}
          onChangeText={setSearchText}
        />
        {searchText.length > 0 && (
          <TouchableOpacity onPress={() => setSearchText('')}>
            <Text style={styles.clearIcon}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Destinations List */}
      {filteredDestinations.length > 0 ? (
        <FlatList
          data={filteredDestinations}
          renderItem={renderDestinationItem}
          keyExtractor={(item) => item.id}
          scrollEnabled
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No destinations found</Text>
        </View>
      )}

      {/* Custom Coordinates Section */}
      <View style={styles.customSection}>
        <Text style={styles.customTitle}>📍 Custom Coordinates</Text>
        <View style={styles.coordinatesRow}>
          <TextInput
            style={styles.coordinateInput}
            placeholder="Latitude"
            placeholderTextColor="rgba(255, 255, 255, 0.5)"
            keyboardType="decimal-pad"
            value={customLat}
            onChangeText={setCustomLat}
          />
          <TextInput
            style={styles.coordinateInput}
            placeholder="Longitude"
            placeholderTextColor="rgba(255, 255, 255, 0.5)"
            keyboardType="decimal-pad"
            value={customLng}
            onChangeText={setCustomLng}
          />
        </View>
        <TouchableOpacity
          style={styles.customButton}
          onPress={handleCustomCoordinates}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.customButtonText}>Navigate to Coordinates</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1419',
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 16,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    color: '#FFF',
    fontSize: 16,
  },
  clearIcon: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.5)',
    padding: 4,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  destinationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 0, 0.2)',
  },
  destinationContent: {
    flex: 1,
  },
  destinationName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 4,
  },
  destinationDistance: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.5)',
  },
  arrowIcon: {
    fontSize: 20,
    color: '#00FF00',
    marginLeft: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.5)',
  },
  customSection: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  customTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#00FF00',
    marginBottom: 12,
  },
  coordinatesRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  coordinateInput: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    color: '#FFF',
    fontSize: 14,
  },
  customButton: {
    backgroundColor: '#00FF00',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  customButtonText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default DestinationSelectScreen;
