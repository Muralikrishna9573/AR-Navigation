import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useNavigationFlow } from '../hooks/useNavigationFlow';
import { AnimatedArrow } from '../components/AnimatedArrow';
import { formatDistance } from '../utils/gpsUtils';
import { RootStackParamList } from './DestinationSelectScreen';

const { width, height } = Dimensions.get('window');

type OutdoorNavigationScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'OutdoorNavigation'
>;

/**
 * Outdoor navigation screen with camera-based AR guidance
 * Displays live camera feed with navigation overlay
 */
export const OutdoorNavigationScreen: React.FC<OutdoorNavigationScreenProps> = ({
  navigation,
  route,
}) => {
  const { destination, routeId, destinationName } = route.params;
  const [permission, requestPermission] = useCameraPermissions();
  const [showTransitionModal, setShowTransitionModal] = useState(false);

  // Main navigation flow
  const {
    state,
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
      console.log('Navigation started');
    },
    onArrival: () => {
      console.log('Arrived at destination');
    },
    onIndoorTransition: () => {
      setShowTransitionModal(false);
      // Navigate to indoor screen (to be implemented)
      navigation.goBack();
    },
    onNavigationStop: () => {
      console.log('Navigation stopped');
      navigation.goBack();
    },
  });

  // Request camera permission
  React.useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  // Auto-start navigation when screen loads
  React.useEffect(() => {
    if (state === 'idle' && !loading) {
      startNavigation(destination);
    }
  }, []);

  if (!permission?.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Camera permission required</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Loading state
  if (loading && state === 'idle') {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#00FF00" />
        <Text style={styles.loadingText}>Initializing navigation...</Text>
      </View>
    );
  }

  // Error state
  if (error && state === 'idle') {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Navigation active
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
            destinationName={destinationName}
          />

          {/* Top Status Bar */}
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.backIconButton}
              onPress={stopNavigation}
            >
              <Text style={styles.backIconText}>←</Text>
            </TouchableOpacity>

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

          {/* Destination Info */}
          {destinationName && (
            <View style={styles.destinationInfo}>
              <Text style={styles.destinationNameText}>{destinationName}</Text>
            </View>
          )}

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

            {/* Progress Bar */}
            <View style={styles.progressContainer}>
              <View
                style={[
                  styles.progressBar,
                  { width: `${completionPercentage}%` },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {Math.round(completionPercentage)}%
            </Text>

            {/* Stop Button */}
            <TouchableOpacity
              style={styles.stopButton}
              onPress={stopNavigation}
            >
              <Text style={styles.stopButtonText}>Stop Navigation</Text>
            </TouchableOpacity>
          </View>
        </CameraView>

        {/* Arrival Modal */}
        <Modal transparent visible={arrived} animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.arrivalModal}>
              <Text style={styles.arrivalTitle}>🎉 Destination Reached!</Text>
              <Text style={styles.arrivalMessage}>
                You have arrived at {destinationName}
              </Text>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => setShowTransitionModal(true)}
              >
                <Text style={styles.primaryButtonText}>Continue to Indoor</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Transition Modal */}
        <Modal transparent visible={showTransitionModal} animationType="fade">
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
                  onPress={() => {
                    setShowTransitionModal(false);
                    stopNavigation();
                  }}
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

  return null;
};

interface NavigationOverlayProps {
  relativeBearing: number | null;
  distance: number | null;
  deviceHeading: number | null;
  completionPercentage: number;
  arrived: boolean;
  destinationName?: string;
}

const NavigationOverlay: React.FC<NavigationOverlayProps> = ({
  relativeBearing,
  distance,
  completionPercentage,
  arrived,
}) => {
  if (relativeBearing === null || distance === null) {
    return null;
  }

  const getArrowColor = () => {
    const normalizedBearing = Math.abs(relativeBearing);
    if (normalizedBearing < 15) return '#00FF00';
    if (normalizedBearing < 90) return '#FFFF00';
    return '#FF6B6B';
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

      {/* Status Badge */}
      <View style={styles.statusBadge2}>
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
    justifyContent: 'center',
    alignItems: 'center',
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
  statusBadge2: {
    position: 'absolute',
    bottom: 220,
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
    alignItems: 'center',
    paddingTop: 12,
  },
  backIconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  backIconText: {
    fontSize: 24,
    color: '#FFF',
    fontWeight: '600',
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
  destinationInfo: {
    position: 'absolute',
    top: 80,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingVertical: 8,
  },
  destinationNameText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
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
    fontSize: 18,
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
  backButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    marginTop: 16,
  },
  backButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 16,
    marginBottom: 16,
  },
  loadingText: {
    color: '#FFF',
    fontSize: 16,
    marginTop: 16,
  },
});

export default OutdoorNavigationScreen;
