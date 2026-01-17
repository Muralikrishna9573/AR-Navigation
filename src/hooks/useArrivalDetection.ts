import { useEffect, useState, useCallback, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { calculateDistance } from '../utils/gpsUtils';

interface GPSCoordinate {
  latitude: number;
  longitude: number;
}

interface ArrivalDetectionState {
  /**
   * Whether user has arrived at destination
   */
  arrived: boolean;
  /**
   * Distance to destination in meters
   */
  distance: number | null;
  /**
   * Percentage of journey completed (0-100)
   */
  completionPercentage: number;
}

interface UseArrivalDetectionOptions {
  /**
   * Distance threshold in meters to trigger arrival (default: 10)
   */
  arrivalThreshold?: number;
  /**
   * Initial total distance for completion percentage calculation
   */
  initialDistance?: number;
  /**
   * Enable haptic feedback on arrival (default: true)
   */
  enableHaptics?: boolean;
  /**
   * Callback when arrival is detected
   */
  onArrival?: () => void;
}

/**
 * Hook to detect arrival at destination
 * Monitors distance and triggers arrival when within threshold
 * Returns arrival status and distance information
 */
export const useArrivalDetection = (
  currentLocation: GPSCoordinate | null,
  destination: GPSCoordinate | null,
  options: UseArrivalDetectionOptions = {}
): ArrivalDetectionState => {
  const {
    arrivalThreshold = 10,
    initialDistance,
    enableHaptics = true,
    onArrival,
  } = options;

  const [state, setState] = useState<ArrivalDetectionState>({
    arrived: false,
    distance: null,
    completionPercentage: 0,
  });

  const arrivedRef = useRef(false);

  useEffect(() => {
    if (!currentLocation || !destination) {
      return;
    }

    // Calculate current distance
    const distance = calculateDistance(currentLocation, destination);
    let completionPercentage = 0;

    // Calculate completion percentage if initial distance is known
    if (initialDistance && initialDistance > 0) {
      completionPercentage = Math.max(
        0,
        Math.min(100, ((initialDistance - distance) / initialDistance) * 100)
      );
    }

    // Check if arrived
    const hasArrived = distance < arrivalThreshold;

    setState({
      arrived: hasArrived,
      distance,
      completionPercentage,
    });

    // Trigger arrival callback and haptics only once
    if (hasArrived && !arrivedRef.current) {
      arrivedRef.current = true;

      // Haptic feedback
      if (enableHaptics) {
        triggerArrivalHaptics();
      }

      // Callback
      if (onArrival) {
        onArrival();
      }
    }

    // Reset arrival state if distance increases again
    if (!hasArrived && arrivedRef.current) {
      arrivedRef.current = false;
    }
  }, [currentLocation, destination, arrivalThreshold, initialDistance, enableHaptics, onArrival]);

  return state;
};

/**
 * Trigger haptic feedback pattern for arrival
 */
const triggerArrivalHaptics = async () => {
  try {
    // Pattern: light, medium, heavy
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await new Promise((resolve) => setTimeout(resolve, 100));
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await new Promise((resolve) => setTimeout(resolve, 100));
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  } catch (error) {
    console.warn('Haptic feedback not available:', error);
  }
};

export default useArrivalDetection;
