import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Modal,
  TouchableOpacity,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { useDeviceHeading } from '../hooks/useDeviceHeading';
import { useArrivalDetection } from '../hooks/useArrivalDetection';
import {
  calculateDistance,
  calculateBearing,
  normalizeBearingToHeading,
  formatDistance,
} from '../utils/gpsUtils';
import { AnimatedArrow } from '../components/AnimatedArrow';

const { width, height } = Dimensions.get('window');

interface NavigationState {
  currentLocation: Location.LocationObject | null;
  destination: { latitude: number; longitude: number } | null;
  distance: number | null;
  bearing: number | null;
  relativeBearing: number | null;
  initialDistance: number | null;
}

export const NavigationScreen: React.FC = () => {
  const [permission, requestPermission] = useCameraPermissions();
  const [navigationState, setNavigationState] = useState<NavigationState>({
    currentLocation: null,
    destination: null,
    distance: null,
    bearing: null,
    relativeBearing: null,
    initialDistance: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showArrivalModal, setShowArrivalModal] = useState(false);

  const { heading: deviceHeading } = useDeviceHeading(100);
  const locationSubscription = useRef<Location.LocationSubscription | null>(null);

  // Arrival detection
  const { arrived } = useArrivalDetection(
    navigationState.currentLocation
      ? {
          latitude: navigationState.currentLocation.coords.latitude,
          longitude: navigationState.currentLocation.coords.longitude,
        }
      : null,
    navigationState.destination,
    {
      arrivalThreshold: 10,
      initialDistance: navigationState.initialDistance || undefined,
      enableHaptics: true,
      onArrival: () => {
        setShowArrivalModal(true);
      },
    }
  );

  // Request camera permission
  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  // Initialize location tracking
  useEffect(() => {
    const initializeLocation = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setError('Location permission denied');
          return;
        }

        // Get initial location
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
        setNavigationState((prev) => ({
          ...prev,
          currentLocation: location,
          destination: {
            latitude: 40.7258, // Example destination
            longitude: -74.0086,
          },
        }));

        // Subscribe to location updates
        locationSubscription.current = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 1000,
            distanceInterval: 10,
          },
          (location) => {
            setNavigationState((prev) => ({
              ...prev,
              currentLocation: location,
            }));
          }
        );

        setLoading(false);
      } catch (err) {
        setError('Failed to initialize location');
        console.error(err);
      }
    };

    initializeLocation();

    return () => {
      locationSubscription.current?.remove();
    };
  }, []);

  // Calculate navigation data
  useEffect(() => {
    if (
      navigationState.currentLocation &&
      navigationState.destination &&
      deviceHeading !== null
    ) {
      const currentCoord = {
        latitude: navigationState.currentLocation.coords.latitude,
        longitude: navigationState.currentLocation.coords.longitude,
      };

      const distance = calculateDistance(currentCoord, navigationState.destination);
      const bearing = calculateBearing(currentCoord, navigationState.destination);
      const relativeBearing = normalizeBearingToHeading(bearing, deviceHeading);

      setNavigationState((prev) => ({
        ...prev,
        distance,
        bearing,
        relativeBearing,
        initialDistance: prev.initialDistance || distance,
      }));
    }
  }, [navigationState.currentLocation, navigationState.destination, deviceHeading]);

  if (!permission?.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Camera permission required</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} facing="back">
        {/* Direction Arrow Overlay */}
        <DirectionArrowOverlay
          relativeBearing={navigationState.relativeBearing}
          distance={navigationState.distance}
          deviceHeading={deviceHeading}
        />

        {/* Top Info Bar */}
        <View style={styles.topBar}>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Distance</Text>
            <Text style={styles.infoValue}>
              {navigationState.distance
                ? formatDistance(navigationState.distance)
                : 'Calculating...'}
            </Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Heading</Text>
            <Text style={styles.infoValue}>
              {deviceHeading !== null ? `${Math.round(deviceHeading)}°` : '--°'}
            </Text>
          </View>
        </View>

        {/* Bottom Info Bar */}
        <View style={styles.bottomBar}>
          <View style={styles.statusBox}>
            <Text style={styles.statusText}>
              {navigationState.relativeBearing !== null
                ? getDirectionInstruction(navigationState.relativeBearing)
                : 'Initializing...'}
            </Text>
          </View>
        </View>
      </CameraView>

      {/* Arrival Modal */}
      <Modal
        transparent
        visible={showArrivalModal}
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.arrivalModal}>
            <Text style={styles.arrivalTitle}>🎉 Arrived!</Text>
            <Text style={styles.arrivalMessage}>
              You have reached your destination
            </Text>
            <Text style={styles.arrivalDistance}>
              {navigationState.distance
                ? formatDistance(navigationState.distance)
                : '0m'}
            </Text>
            <TouchableOpacity
              style={styles.arrivalButton}
              onPress={() => setShowArrivalModal(false)}
            >
              <Text style={styles.arrivalButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

interface DirectionArrowProps {
  relativeBearing: number | null;
  distance: number | null;
  deviceHeading: number | null;
}

const DirectionArrowOverlay: React.FC<DirectionArrowProps> = ({
  relativeBearing,
  distance,
  deviceHeading,
}) => {
  if (relativeBearing === null || distance === null) {
    return null;
  }

  // Determine arrow color based on direction
  const getArrowColor = () => {
    const normalizedBearing = Math.abs(relativeBearing);
    if (normalizedBearing < 15) return '#00FF00'; // Forward - Green
    if (normalizedBearing < 90) return '#FFFF00'; // Side - Yellow
    return '#FF6B6B'; // Behind - Red
  };

  return (
    <View style={styles.overlayContainer}>
      {/* Center Target */}
      <View style={styles.centerTarget}>
        <View style={styles.targetDot} />
      </View>

      {/* Direction Arrow with smooth animation */}
      <View style={styles.arrowContainer}>
        <AnimatedArrow
          angle={relativeBearing}
          size={80}
          color={getArrowColor()}
          duration={300}
        />
      </View>

      {/* Distance Badge */}
      <View style={[styles.distanceBadge, { bottom: 100 }]}>
        <Text style={styles.distanceText}>
          {formatDistance(distance)}
        </Text>
      </View>

      {/* Angle Display */}
      {deviceHeading !== null && (
        <View style={styles.angleDisplay}>
          <Text style={styles.angleText}>
            {Math.round(Math.abs(relativeBearing))}°
          </Text>
        </View>
      )}
    </View>
  );
};

const getDirectionInstruction = (relativeBearing: number): string => {
  const normalizedBearing = Math.round(relativeBearing);

  if (normalizedBearing > -15 && normalizedBearing <= 15) {
    return 'Head Forward ↑';
  } else if (normalizedBearing > 15 && normalizedBearing <= 90) {
    return `Turn Right → ${Math.abs(normalizedBearing)}°`;
  } else if (normalizedBearing > 90 || normalizedBearing <= -90) {
    return 'Turn Around ↓';
  } else {
    return `Turn Left ← ${Math.abs(normalizedBearing)}°`;
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  overlayContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerTarget: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  targetDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  arrowContainer: {
    position: 'absolute',
    top: height * 0.15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  distanceBadge: {
    position: 'absolute',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#00FF00',
  },
  distanceText: {
    color: '#00FF00',
    fontSize: 16,
    fontWeight: '600',
  },
  angleDisplay: {
    position: 'absolute',
    top: height * 0.35,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 12,
  },
  angleText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'space-between',
  },
  infoBox: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    minWidth: 80,
  },
  infoLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    marginBottom: 4,
  },
  infoValue: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  statusBox: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#00FF00',
  },
  statusText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrivalModal: {
    backgroundColor: '#1A1A2E',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#00FF00',
    width: '85%',
  },
  arrivalTitle: {
    fontSize: 48,
    marginBottom: 16,
  },
  arrivalMessage: {
    fontSize: 20,
    color: '#00FF00',
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  arrivalDistance: {
    fontSize: 24,
    color: '#FFFF00',
    fontWeight: '700',
    marginBottom: 24,
  },
  arrivalButton: {
    backgroundColor: '#00FF00',
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 10,
    minWidth: 150,
  },
  arrivalButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
