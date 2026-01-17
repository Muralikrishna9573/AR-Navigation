/**
 * Distance and location calculation utilities
 */

export interface Coordinates {
  latitude: number;
  longitude: number;
}

/**
 * Calculate distance between two coordinates using Haversine formula
 */
export const calculateDistance = (from: Coordinates, to: Coordinates): number => {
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
  return R * c; // Return distance in km
};

/**
 * Convert kilometers to miles
 */
export const kmToMiles = (km: number): number => {
  return km * 0.621371;
};

/**
 * Convert miles to kilometers
 */
export const milesToKm = (miles: number): number => {
  return miles / 0.621371;
};

/**
 * Format distance for display
 */
export const formatDistance = (distance: number, unit: 'km' | 'miles' = 'km'): string => {
  const value = unit === 'miles' ? kmToMiles(distance) : distance;
  return `${value.toFixed(2)} ${unit}`;
};

/**
 * Check if coordinates are within a radius
 */
export const isWithinRadius = (
  location: Coordinates,
  center: Coordinates,
  radiusKm: number
): boolean => {
  return calculateDistance(location, center) <= radiusKm;
};

/**
 * Calculate bearing between two coordinates
 */
export const calculateBearing = (from: Coordinates, to: Coordinates): number => {
  const dLon = ((to.longitude - from.longitude) * Math.PI) / 180;
  const y = Math.sin(dLon) * Math.cos((to.latitude * Math.PI) / 180);
  const x =
    Math.cos((from.latitude * Math.PI) / 180) * Math.sin((to.latitude * Math.PI) / 180) -
    Math.sin((from.latitude * Math.PI) / 180) *
      Math.cos((to.latitude * Math.PI) / 180) *
      Math.cos(dLon);
  const bearing = (Math.atan2(y, x) * 180) / Math.PI;
  return (bearing + 360) % 360;
};
