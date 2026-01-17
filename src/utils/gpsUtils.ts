/**
 * GPS Coordinate type
 */
export interface GPSCoordinate {
  latitude: number;
  longitude: number;
}

/**
 * Calculate distance between two GPS coordinates using Haversine formula
 * @param coord1 - Starting coordinate
 * @param coord2 - Destination coordinate
 * @returns Distance in meters
 */
export const calculateDistance = (
  coord1: GPSCoordinate,
  coord2: GPSCoordinate
): number => {
  const R = 6371000; // Earth's radius in meters
  const φ1 = (coord1.latitude * Math.PI) / 180;
  const φ2 = (coord2.latitude * Math.PI) / 180;
  const Δφ = ((coord2.latitude - coord1.latitude) * Math.PI) / 180;
  const Δλ = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

/**
 * Calculate bearing from current location to destination
 * @param from - Current location
 * @param to - Destination location
 * @returns Bearing in degrees (0-360, where 0 is North)
 */
export const calculateBearing = (from: GPSCoordinate, to: GPSCoordinate): number => {
  const φ1 = (from.latitude * Math.PI) / 180;
  const φ2 = (to.latitude * Math.PI) / 180;
  const Δλ = ((to.longitude - from.longitude) * Math.PI) / 180;

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) -
    Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);

  let bearing = Math.atan2(y, x);
  bearing = (bearing * 180) / Math.PI;
  bearing = (bearing + 360) % 360; // Normalize to 0-360

  return Math.round(bearing * 100) / 100; // Round to 2 decimals
};

/**
 * Normalize bearing relative to device heading
 * Converts absolute bearing to relative direction based on current device heading
 * @param absoluteBearing - True bearing to destination (0-360)
 * @param deviceHeading - Current device heading from magnetometer (0-360)
 * @returns Relative bearing (-180 to 180, where negative is left, positive is right)
 */
export const normalizeBearingToHeading = (
  absoluteBearing: number,
  deviceHeading: number
): number => {
  let relativeBearing = absoluteBearing - deviceHeading;

  // Normalize to -180 to 180 range
  if (relativeBearing > 180) {
    relativeBearing -= 360;
  } else if (relativeBearing < -180) {
    relativeBearing += 360;
  }

  return Math.round(relativeBearing * 100) / 100;
};

/**
 * Get direction string from relative bearing
 * @param relativeBearing - Relative bearing from normalizeBearingToHeading (-180 to 180)
 * @returns Direction string (Forward, Right, Behind, Left)
 */
export const getDirectionString = (relativeBearing: number): string => {
  const normalizedBearing = Math.round(relativeBearing);

  if (normalizedBearing > -22.5 && normalizedBearing <= 22.5) {
    return "Forward";
  } else if (normalizedBearing > 22.5 && normalizedBearing <= 90) {
    return "Right";
  } else if (normalizedBearing > 90 || normalizedBearing <= -90) {
    return "Behind";
  } else {
    return "Left";
  }
};

/**
 * Format distance for display
 * @param meters - Distance in meters
 * @returns Formatted distance string (e.g., "150m" or "1.2km")
 */
export const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
};
