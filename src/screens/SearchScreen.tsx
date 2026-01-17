/**
 * Search Screen - Search for locations
 */

import React, { useState, useCallback } from 'react';
import { StyleSheet, View, TextInput, FlatList, TouchableOpacity, Text } from 'react-native';
import { LocationService } from '../services';
import { Location } from '../models';
import { debounce } from '../utils';

export const SearchScreen: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<Location[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const performSearch = useCallback(
    debounce(async (query: string) => {
      if (query.length < 2) {
        setResults([]);
        return;
      }

      try {
        setIsSearching(true);
        // const data = await locationService.searchLocations(query);
        // setResults(data);
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setIsSearching(false);
      }
    }, 300),
    []
  );

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    performSearch(text);
  };

  const renderLocationItem = ({ item }: { item: Location }) => (
    <TouchableOpacity style={styles.resultItem}>
      <Text style={styles.resultName}>{item.name}</Text>
      <Text style={styles.resultCategory}>{item.category}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search locations..."
          value={searchQuery}
          onChangeText={handleSearchChange}
          placeholderTextColor="#999"
        />
      </View>

      <FlatList
        data={results}
        renderItem={renderLocationItem}
        keyExtractor={item => item.id}
        ListEmptyComponent={
          searchQuery.length >= 2 && !isSearching ? (
            <Text style={styles.noResults}>No locations found</Text>
          ) : null
        }
        style={styles.resultsList}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  searchContainer: {
    padding: 16,
    backgroundColor: '#f5f5f5',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0'
  },
  searchInput: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  resultsList: {
    flex: 1,
    padding: 16
  },
  resultItem: {
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
    padding: 12,
    marginBottom: 8
  },
  resultName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4
  },
  resultCategory: {
    fontSize: 12,
    color: '#007AFF',
    textTransform: 'capitalize'
  },
  noResults: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
    color: '#999'
  }
});
