/**
 * Location Card Component
 */

import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image } from 'react-native';
import { Location } from '../models';

interface LocationCardProps {
  location: Location;
  onPress: (location: Location) => void;
  isFavorite?: boolean;
  onFavoritePress?: () => void;
}

export const LocationCard: React.FC<LocationCardProps> = ({
  location,
  onPress,
  isFavorite = false,
  onFavoritePress
}) => {
  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(location)}>
      {location.imageUrl && (
        <Image source={{ uri: location.imageUrl }} style={styles.image} />
      )}
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={2}>
            {location.name}
          </Text>
          {onFavoritePress && (
            <TouchableOpacity
              style={styles.favoriteButton}
              onPress={onFavoritePress}
              hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
            >
              <Text style={styles.favoriteIcon}>{isFavorite ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.description} numberOfLines={2}>
          {location.description}
        </Text>
        <View style={styles.footer}>
          <Text style={styles.category}>{location.category.toUpperCase()}</Text>
          <Text style={styles.address} numberOfLines={1}>
            {location.address}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  image: {
    width: '100%',
    height: 150,
    backgroundColor: '#f0f0f0'
  },
  content: {
    padding: 12
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6
  },
  name: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8
  },
  favoriteButton: {
    padding: 4
  },
  favoriteIcon: {
    fontSize: 18
  },
  description: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  category: {
    fontSize: 11,
    fontWeight: '600',
    color: '#007AFF',
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4
  },
  address: {
    flex: 1,
    fontSize: 11,
    color: '#999',
    marginLeft: 8,
    textAlign: 'right'
  }
});
