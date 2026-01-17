import { useEffect, useState, useCallback, useRef } from 'react';
import * as Location from 'expo-location';
import { useDeviceHeading } from './useDeviceHeading';
import { useArrivalDetection } from './useArrivalDetection';
import { useRoutePath } from './useRoutePath';
import {
  calculateDistance,
  calculateBearing,
  normalizeBearingToHeading,
} from '../utils/gpsUtils';

export type NavigationState = 'idle' | 'navigating' | 'arrived' | 'stopped';

export interface NavigationFlowData {
  /**
   * Current navigation state
   */
  state: NavigationState;
  /**
   * Current user location
   */
  currentLocation: Location.LocationObject | null;
  /**
   * Destination location
   */
  destination: { latitude: number; longitude: number } | null;
  /**
   * Distance to destination in meters
   */
  distance: number | null;
  /**
   * Compass bearing to destination
   */
  bearing: number | null;
  /**
   * Relative bearing (adjusted for device heading)
   */
  relativeBearing: number | null;
  /**
   * Device compass heading
   */
  deviceHeading: number | null;
  /**
   * Has user arrived at destination
   */
  arrived: boolean;
  /**
   * Journey completion percentage
   */
  completionPercentage: number;
  /**
   * Polyline path nodes
   */
  pathNodes: any[];
  /**
   * Error message if any
   */
  error: string | null;
  /**
   * Loading state
   */
  loading: boolean;
}

export interface UseNavigationFlowOptions {
  /**
   * Initial destination coordinates
   */
  destination?: { latitude: number; longitude: number };
  /**
   * Firestore route ID (optional)
   */
  routeId?: string;
  /**
   * Arrival threshold in meters (default: 10)
   */
  arrivalThreshold?: number;
  /**
   * Callback when navigation starts
   */
  onNavigationStart?: () => void;
  /**
   * Callback when arrival is detected
   */
  onArrival?: () => void;
  /**
   * Callback when transitioning to indoor navigation
   */
  onIndoorTransition?: () => void;
  /**
   * Callback when navigation stops
   */
  onNavigationStop?: () => void;
}

/**
 * Main hook for managing complete outdoor navigation flow
 * Handles: start, real-time updates, arrival detection, stop, transition to indoor
 */
export const useNavigationFlow = (
  options: UseNavigationFlowOptions = {}
): NavigationFlowData & {
  startNavigation: (destination: { latitude: number; longitude: number }) => Promise<void>;
  stopNavigation: () => void;
  transitionToIndoor: () => void;
} => {
  const {
    destination: initialDestination,
    routeId,
    arrivalThreshold = 10,
    onNavigationStart,
    onArrival,
    onIndoorTransition,
    onNavigationStop,
  } = options;

  // State management
  const [state, setState] = useState<NavigationState>('idle');
  const [currentLocation, setCurrentLocation] = useState<Location.LocationObject | null>(null);
  const [destination, setDestination] = useState(initialDestination || null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialDistance, setInitialDistance] = useState<number | null>(null);

  const locationSubscription = useRef<Location.LocationSubscription | null>(null);
  const navigationStateRef = useRef<NavigationState>('idle');

  // Get device heading
  const { heading: deviceHeading } = useDeviceHeading(100);

  // Get polyline path
  const { pathNodes } = useRoutePath(
    currentLocation
      ? {
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
        }
      : null,
    destination,
    { routeId, intermediatePoints: 10 }
  );

  // Arrival detection
  const { arrived, distance, completionPercentage } = useArrivalDetection(
    currentLocation
      ? {
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
        }
      : null,
    destination,
    {
      arrivalThreshold,
      initialDistance: initialDistance || undefined,
      enableHaptics: true,
      onArrival: () => {
        setState('arrived');
        navigationStateRef.current = 'arrived';
        onArrival?.();
      },
    }
  );

  // Calculate navigation data
  const [navigationData, setNavigationData] = useState({
    bearing: null as number | null,
    relativeBearing: null as number | null,
  });

  useEffect(() => {
    if (
      currentLocation &&
      destination &&
      deviceHeading !== null &&
      navigationStateRef.current === 'navigating'
    ) {
      const currentCoord = {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      };

      const bearing = calculateBearing(currentCoord, destination);
      const relativeBearing = normalizeBearingToHeading(bearing, deviceHeading);

      setNavigationData({ bearing, relativeBearing });
    }
  }, [currentLocation, destination, deviceHeading]);

  /**
   * Start navigation to destination
   */
  const startNavigation = useCallback(
    async (newDestination: { latitude: number; longitude: number }) => {
      try {
        setLoading(true);
        setError(null);

        // Request location permission
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          throw new Error('Location permission denied');
        }

        // Get initial location
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

        setCurrentLocation(location);
        setDestination(newDestination);

        // Calculate initial distance
        const initialDist = calculateDistance(
          {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          },
          newDestination
        );
        setInitialDistance(initialDist);

        // Subscribe to location updates
        locationSubscription.current = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 1000,
            distanceInterval: 10,
          },
          (updatedLocation) => {
            setCurrentLocation(updatedLocation);
          }
        );

        // Update state
        setState('navigating');
        navigationStateRef.current = 'navigating';
        setLoading(false);

        onNavigationStart?.();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to start navigation';
        setError(errorMessage);
        setState('idle');
        navigationStateRef.current = 'idle';
        setLoading(false);
      }
    },
    [onNavigationStart]
  );

  /**
   * Stop navigation
   */
  const stopNavigation = useCallback(() => {
    if (locationSubscription.current) {
      locationSubscription.current.remove();
      locationSubscription.current = null;
    }

    setState('stopped');
    navigationStateRef.current = 'stopped';
    setDestination(null);
    onNavigationStop?.();
  }, [onNavigationStop]);

  /**
   * Transition to indoor navigation
   */
  const transitionToIndoor = useCallback(() => {
    stopNavigation();
    onIndoorTransition?.();
  }, [stopNavigation, onIndoorTransition]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (locationSubscription.current) {
        locationSubscription.current.remove();
      }
    };
  }, []);

  return {
    state,
    currentLocation,
    destination,
    distance,
    bearing: navigationData.bearing,
    relativeBearing: navigationData.relativeBearing,
    deviceHeading,
    arrived,
    completionPercentage,
    pathNodes,
    error,
    loading,
    startNavigation,
    stopNavigation,
    transitionToIndoor,
  };
};

export default useNavigationFlow;
