import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useNavigationFlow } from '../hooks/useNavigationFlow';
import { AnimatedArrow } from '../components/AnimatedArrow';
import { formatDistance } from '../utils/gpsUtils';

const { width, height } = Dimensions.get('window');

interface NavigationFlowScreenProps {
  /**
   * Initial destination coordinates
   */
  destination?: { latitude: number; longitude: number };
  /**
   * Firestore route ID
   */
  routeId?: string;
  /**
   * Callback when transitioning to indoor navigation
   */
  onIndoorNavigationStart?: () => void;
}

/**
 * Complete outdoor to indoor navigation flow screen
 * Demonstrates: start, real-time updates, arrival, transition
 */
export const NavigationFlowScreen: React.FC<NavigationFlowScreenProps> = ({
  destination = { latitude: 40.7258, longitude: -74.0086 },
  routeId,
  onIndoorNavigationStart,
}) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [showDestinationModal, setShowDestinationModal] = useState(true);
  const [showTransitionModal, setShowTransitionModal] = useState(false);

  // Main navigation flow hook
  const {
    state,
    currentLocation,
    distance,
    relativeBearing,
    deviceHeading,
    arrived,
    completionPercentage,
    error,
    loading,
    startNavigation,
    stopNavigation,
    transitionToIndoor,
  } = useNavigationFlow({
    destination,
    routeId,
    arrivalThreshold: 10,
    onNavigationStart: () => {
      setShowDestinationModal(false);
      console.log('Navigation started');
    },
    onArrival: () => {
      console.log('Arrived at destination');
    },
    onIndoorTransition: () => {
      setShowTransitionModal(false);
      onIndoorNavigationStart?.();
    },
    onNavigationStop: () => {
      console.log('Navigation stopped');
    },
  });

  // Request permissions
  React.useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  if (!permission?.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Camera permission required</Text>
      </View>
    );
  }

  // Destination selection modal
  if (showDestinationModal && state === 'idle') {
    return (
      <View style={styles.container}>
        <Modal transparent visible={true} animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.destinationModal}>
              <Text style={styles.modalTitle}>Start Navigation</Text>
              <Text style={styles.modalSubtitle}>
                Ready to navigate to destination?
              </Text>

              {error && <Text style={styles.errorMessage}>{error}</Text>}

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={() => startNavigation(destination)}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#000" />
                  ) : (
                    <Text style={styles.primaryButtonText}>Start Navigation</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  // Main navigation view
  if (state === 'navigating' || state === 'arrived') {
    return (
      <View style={styles.container}>
        <CameraView style={styles.camera} facing="back">
          {/* Navigation Overlay */}
          <NavigationOverlay
            relativeBearing={relativeBearing}
            distance={distance}
            deviceHeading={deviceHeading}
            completionPercentage={completionPercentage}
            arrived={arrived}
            state={state}
          />

          {/* Top Status Bar */}
          <View style={styles.topBar}>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>
                {state === 'arrived' ? '✓ Arrived' : '🧭 Navigating'}
              </Text>
            </View>
            <View style={styles.distanceBox}>
              <Text style={styles.distanceLabel}>Distance</Text>
              <Text style={styles.distanceValue}>
                {distance ? formatDistance(distance) : '--'}
              </Text>
            </View>
          </View>

          {/* Bottom Control Bar */}
          <View style={styles.bottomBar}>
            {state === 'arrived' && (
              <TouchableOpacity
                style={styles.indoorButton}
                onPress={() => setShowTransitionModal(true)}
              >
                <Text style={styles.indoorButtonText}>Enter Building →</Text>
              </TouchableOpacity>
            )}

            <View style={styles.progressContainer}>
              <View
                style={[
                  styles.progressBar,
                  { width: `${completionPercentage}%` },
                ]}
              />
            </View>
            <Text style={styles.progressText}>{Math.round(completionPercentage)}%</Text>

            <TouchableOpacity
              style={styles.stopButton}
              onPress={stopNavigation}
            >
              <Text style={styles.stopButtonText}>Stop Navigation</Text>
            </TouchableOpacity>
          </View>
        </CameraView>

        {/* Arrival Confirmation Modal */}
        <Modal transparent visible={arrived} animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.arrivalModal}>
              <Text style={styles.arrivalTitle}>🎉 Destination Reached!</Text>
              <Text style={styles.arrivalMessage}>
                You have arrived at your destination
              </Text>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => setShowTransitionModal(true)}
              >
                <Text style={styles.primaryButtonText}>
                  Continue to Indoor Nav
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  // Indoor transition modal
  if (showTransitionModal) {
    return (
      <View style={styles.container}>
        <Modal transparent visible={true} animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.transitionModal}>
              <Text style={styles.modalTitle}>🏢 Indoor Navigation</Text>
              <Text style={styles.modalSubtitle}>
                You have arrived. Switch to indoor navigation mode?
              </Text>
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={transitionToIndoor}
                >
                  <Text style={styles.primaryButtonText}>Start Indoor Nav</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={() => setShowTransitionModal(false)}
                >
                  <Text style={styles.secondaryButtonText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  // Stopped state
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.stoppedContainer}>
        <Text style={styles.stoppedTitle}>Navigation Stopped</Text>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => setShowDestinationModal(true)}
        >
          <Text style={styles.primaryButtonText}>Start New Navigation</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

interface NavigationOverlayProps {
  relativeBearing: number | null;
  distance: number | null;
  deviceHeading: number | null;
  completionPercentage: number;
  arrived: boolean;
  state: string;
}

const NavigationOverlay: React.FC<NavigationOverlayProps> = ({
  relativeBearing,
  distance,
  deviceHeading,
  completionPercentage,
  arrived,
  state,
}) => {
  if (relativeBearing === null || distance === null) {
    return null;
  }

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

      {/* Direction Arrow */}
      <View style={styles.arrowContainer}>
        <AnimatedArrow
          angle={relativeBearing}
          size={80}
          color={getArrowColor()}
          duration={300}
        />
      </View>

      {/* Status Indicator */}
      <View style={styles.statusIndicator}>
        <Text style={styles.statusIndicatorText}>
          {arrived ? '✓ At Destination' : `${formatDistance(distance)}`}
        </Text>
      </View>

      {/* Angle Display */}
      <View style={styles.angleDisplay}>
        <Text style={styles.angleText}>
          {Math.round(Math.abs(relativeBearing))}°
        </Text>
      </View>
    </View>
  );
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
  },
  statusIndicator: {
    position: 'absolute',
    bottom: 200,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#00FF00',
  },
  statusIndicatorText: {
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
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(0, 255, 0, 0.2)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#00FF00',
  },
  statusText: {
    color: '#00FF00',
    fontSize: 14,
    fontWeight: '600',
  },
  distanceBox: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
  },
  distanceLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    marginBottom: 4,
  },
  distanceValue: {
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
  indoorButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  indoorButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  progressContainer: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#00FF00',
  },
  progressText: {
    color: '#FFF',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 8,
  },
  stopButton: {
    backgroundColor: 'rgba(255, 107, 107, 0.3)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },
  stopButtonText: {
    color: '#FF6B6B',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  destinationModal: {
    backgroundColor: '#1A1A2E',
    borderRadius: 20,
    padding: 24,
    width: '85%',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#00FF00',
  },
  arrivalModal: {
    backgroundColor: '#1A1A2E',
    borderRadius: 20,
    padding: 30,
    width: '85%',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#00FF00',
  },
  arrivalTitle: {
    fontSize: 48,
    marginBottom: 16,
  },
  arrivalMessage: {
    fontSize: 20,
    color: '#00FF00',
    fontWeight: '600',
    marginBottom: 24,
    textAlign: 'center',
  },
  transitionModal: {
    backgroundColor: '#1A1A2E',
    borderRadius: 20,
    padding: 24,
    width: '85%',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 12,
  },
  modalSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 24,
    textAlign: 'center',
  },
  modalButtons: {
    width: '100%',
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#00FF00',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  primaryButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  secondaryButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  secondaryButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  errorMessage: {
    color: '#FF6B6B',
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 16,
  },
  stoppedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  stoppedTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 24,
  },
});

export default NavigationFlowScreen;
