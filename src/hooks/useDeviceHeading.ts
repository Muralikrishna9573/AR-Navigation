import { useEffect, useState, useRef, useCallback } from 'react';
import { Magnetometer } from 'expo-sensors';

interface MagnetometerData {
  x: number;
  y: number;
  z: number;
}

export interface HeadingData {
  heading: number; // 0-360 degrees
  accuracy: number; // Estimated accuracy
  timestamp: number;
}

/**
 * Hook to subscribe to device heading changes using the Magnetometer sensor
 * Converts raw magnetometer values to compass heading in degrees
 * 0° = North, 90° = East, 180° = South, 270° = West
 */
export const useDeviceHeading = (updateInterval: number = 100) => {
  const [heading, setHeading] = useState<HeadingData>({
    heading: 0,
    accuracy: 0,
    timestamp: Date.now(),
  });
  const [isAvailable, setIsAvailable] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const magnetometerDataRef = useRef<MagnetometerData>({ x: 0, y: 0, z: 0 });
  const lastUpdateRef = useRef<number>(0);

  /**
   * Convert magnetometer values to compass heading in degrees
   * Uses atan2 to calculate the angle from X and Y components
   * The heading is relative to the device's natural orientation
   */
  const calculateHeading = useCallback((data: MagnetometerData): number => {
    const { x, y } = data;

    // Calculate the angle in radians using atan2
    let headingRad = Math.atan2(y, x);

    // Convert from radians to degrees
    let headingDeg = (headingRad * 180) / Math.PI;

    // Normalize to 0-360 range
    // Add 90 to align with compass (0° = North)
    headingDeg = (headingDeg + 90) % 360;

    // Ensure positive value
    if (headingDeg < 0) {
      headingDeg += 360;
    }

    return Math.round(headingDeg * 10) / 10; // Round to 1 decimal place
  }, []);

  useEffect(() => {
    let subscription: any = null;

    const initializeSensor = async () => {
      try {
        // Check if magnetometer is available
        const magnetometerAvailable =
          await Magnetometer.isAvailableAsync();

        if (!magnetometerAvailable) {
          setIsAvailable(false);
          setError('Magnetometer is not available on this device');
          return;
        }

        setIsAvailable(true);
        setError(null);

        // Set the update interval for the sensor
        await Magnetometer.setUpdateInterval(updateInterval);

        // Subscribe to magnetometer updates
        subscription = Magnetometer.addListener((data: MagnetometerData) => {
          magnetometerDataRef.current = data;

          const now = Date.now();
          // Only update heading at the specified interval to avoid excessive updates
          if (now - lastUpdateRef.current >= updateInterval) {
            const newHeading = calculateHeading(data);
            setHeading({
              heading: newHeading,
              accuracy: 5, // Magnetometer accuracy is typically 5-10 degrees
              timestamp: now,
            });
            lastUpdateRef.current = now;
          }
        });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to initialize magnetometer'
        );
        setIsAvailable(false);
      }
    };

    initializeSensor();

    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, [updateInterval, calculateHeading]);

  return {
    ...heading,
    isAvailable,
    error,
  };
};

export default useDeviceHeading;
