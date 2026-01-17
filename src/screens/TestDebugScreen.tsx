import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as Location from 'expo-location';
import { useDeviceHeading } from '../hooks/useDeviceHeading';
import { calculateDistance, calculateBearing, formatDistance } from '../utils/gpsUtils';

interface DebugLog {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

/**
 * Debug screen for testing all AR Navigation features
 * Use for verifying sensors, GPS, calculations, and UI components
 */
export const TestDebugScreen: React.FC = () => {
  const [logs, setLogs] = useState<DebugLog[]>([]);
  const [currentLocation, setCurrentLocation] = useState<Location.LocationObject | null>(null);
  const [locationWatcher, setLocationWatcher] = useState<Location.LocationSubscription | null>(null);
  const { heading, accuracy } = useDeviceHeading();
  const [testRunning, setTestRunning] = useState(false);

  // Test destination (Main Library)
  const TEST_DESTINATION = { latitude: 40.7258, longitude: -74.0086 };
  const TEST_WAYPOINT = { latitude: 40.7265, longitude: -74.0050 };

  const addLog = (message: string, type: DebugLog['type'] = 'info') => {
    const now = new Date().toLocaleTimeString();
    const log: DebugLog = {
      id: `${Date.now()}-${Math.random()}`,
      timestamp: now,
      message,
      type,
    };
    setLogs((prev) => [log, ...prev].slice(0, 100)); // Keep last 100 logs
  };

  const clearLogs = () => {
    setLogs([]);
    addLog('Logs cleared', 'info');
  };

  // 🧪 Test 1: GPS Location Tracking
  const startGPSTracking = async () => {
    try {
      addLog('Starting GPS tracking...', 'info');
      setTestRunning(true);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Location permission denied');
      }

      // Get initial location
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setCurrentLocation(loc);
      addLog(
        `📍 Current Location: ${loc.coords.latitude.toFixed(6)}, ${loc.coords.longitude.toFixed(6)}`,
        'success'
      );

      // Watch location updates
      const watcher = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 1000,
          distanceInterval: 5, // Update every 5 meters
        },
        (location) => {
          setCurrentLocation(location);
          const distance = calculateDistance(
            { latitude: location.coords.latitude, longitude: location.coords.longitude },
            TEST_DESTINATION
          );
          addLog(
            `📍 ${location.coords.latitude.toFixed(6)}, ${location.coords.longitude.toFixed(6)} | Distance: ${formatDistance(distance)}`,
            'info'
          );
        }
      );

      setLocationWatcher(watcher);
    } catch (error) {
      addLog(`❌ GPS Error: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
      setTestRunning(false);
    }
  };

  const stopGPSTracking = () => {
    if (locationWatcher) {
      locationWatcher.remove();
      setLocationWatcher(null);
      addLog('GPS tracking stopped', 'info');
      setTestRunning(false);
    }
  };

  // 🧪 Test 2: Magnetometer Heading
  const testHeading = () => {
    if (heading !== null) {
      addLog(`🧭 Device Heading: ${heading.toFixed(1)}° (Accuracy: ${accuracy?.toFixed(1)}°)`, 'success');
    } else {
      addLog('🧭 Heading unavailable - check Magnetometer sensor', 'warning');
    }
  };

  // 🧪 Test 3: Distance Calculation
  const testDistanceCalculation = () => {
    try {
      if (!currentLocation) {
        throw new Error('Current location not available');
      }

      const userCoords = {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      };

      const distance1 = calculateDistance(userCoords, TEST_DESTINATION);
      const distance2 = calculateDistance(userCoords, TEST_WAYPOINT);
      const bearing = calculateBearing(userCoords, TEST_DESTINATION);

      addLog(`📏 Distance to Main Library: ${formatDistance(distance1)}`, 'success');
      addLog(`📏 Distance to Student Center: ${formatDistance(distance2)}`, 'success');
      addLog(`🎯 Bearing to Main Library: ${bearing.toFixed(1)}°`, 'success');
    } catch (error) {
      addLog(`❌ Calculation Error: ${error instanceof Error ? error.message : 'Unknown'}`, 'error');
    }
  };

  // 🧪 Test 4: Arrival Detection Simulation
  const testArrivalSimulation = async () => {
    try {
      addLog('Starting arrival simulation (10 iterations)...', 'info');

      if (!currentLocation) {
        throw new Error('Current location not available');
      }

      let simulatedLat = currentLocation.coords.latitude;
      let simulatedLng = currentLocation.coords.longitude;

      for (let i = 0; i < 10; i++) {
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // Move closer to destination (1/10th of distance per iteration)
        const deltaLat = (TEST_DESTINATION.latitude - simulatedLat) / 10;
        const deltaLng = (TEST_DESTINATION.longitude - simulatedLng) / 10;
        simulatedLat += deltaLat;
        simulatedLng += deltaLng;

        const distance = calculateDistance(
          { latitude: simulatedLat, longitude: simulatedLng },
          TEST_DESTINATION
        );

        const percentage = ((10 - i) / 10) * 100;

        if (distance < 10) {
          addLog(`✅ ARRIVAL DETECTED! Distance: ${formatDistance(distance)}`, 'success');
          // Simulate haptic feedback
          addLog('📳 Haptic: Light impact', 'info');
          addLog('📳 Haptic: Medium impact', 'info');
          addLog('📳 Haptic: Heavy impact', 'info');
          break;
        }

        addLog(
          `🚶 Iteration ${i + 1}: Distance: ${formatDistance(distance)} (${percentage.toFixed(0)}%)`,
          'info'
        );
      }
    } catch (error) {
      addLog(
        `❌ Simulation Error: ${error instanceof Error ? error.message : 'Unknown'}`,
        'error'
      );
    }
  };

  // 🧪 Test 5: Bearing Calculation
  const testBearingCalculation = () => {
    try {
      if (!currentLocation) {
        throw new Error('Current location not available');
      }

      const userCoords = {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      };

      const bearing = calculateBearing(userCoords, TEST_DESTINATION);
      const bearingToWaypoint = calculateBearing(userCoords, TEST_WAYPOINT);

      addLog(`🎯 Bearing (absolute): ${bearing.toFixed(1)}°`, 'success');
      addLog(`🎯 Bearing to waypoint: ${bearingToWaypoint.toFixed(1)}°`, 'success');

      if (heading !== null) {
        const relativeBearing = bearing - heading;
        const normalizedBearing = relativeBearing > 180 ? relativeBearing - 360 : relativeBearing < -180 ? relativeBearing + 360 : relativeBearing;
        addLog(`➡️ Relative bearing: ${normalizedBearing.toFixed(1)}°`, 'success');

        const direction =
          Math.abs(normalizedBearing) < 22.5
            ? 'Forward'
            : normalizedBearing > 0
              ? 'Right'
              : Math.abs(normalizedBearing) > 157.5
                ? 'Behind'
                : 'Left';
        addLog(`Direction: ${direction}`, 'success');
      }
    } catch (error) {
      addLog(`❌ Bearing Error: ${error instanceof Error ? error.message : 'Unknown'}`, 'error');
    }
  };

  // 🧪 Test 6: System Health Check
  const runHealthCheck = async () => {
    try {
      addLog('🏥 Running system health check...', 'info');

      // Check permissions
      const locationPerm = await Location.getForegroundPermissionsAsync();
      addLog(
        `📍 Location Permission: ${locationPerm.granted ? '✅ Granted' : '❌ Denied'}`,
        locationPerm.granted ? 'success' : 'warning'
      );

      // Check GPS
      if (currentLocation) {
        const accuracy = currentLocation.coords.accuracy || 0;
        const isGoodAccuracy = accuracy < 20;
        addLog(
          `🎯 GPS Accuracy: ${accuracy.toFixed(1)}m ${isGoodAccuracy ? '✅' : '⚠️'}`,
          isGoodAccuracy ? 'success' : 'warning'
        );
      } else {
        addLog('🎯 GPS: No location acquired yet', 'warning');
      }

      // Check Magnetometer
      if (heading !== null) {
        addLog(`🧭 Magnetometer: ✅ Available (${heading.toFixed(1)}°)`, 'success');
      } else {
        addLog('🧭 Magnetometer: ❌ Not available or initializing', 'warning');
      }

      addLog('🏥 Health check complete', 'success');
    } catch (error) {
      addLog(`❌ Health Check Error: ${error instanceof Error ? error.message : 'Unknown'}`, 'error');
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (locationWatcher) {
        locationWatcher.remove();
      }
    };
  }, [locationWatcher]);

  const TestButton: React.FC<{
    label: string;
    onPress: () => void;
    type?: 'default' | 'danger' | 'success';
    loading?: boolean;
  }> = ({ label, onPress, type = 'default', loading = false }) => {
    const bgColor =
      type === 'danger' ? '#FF6B6B' : type === 'success' ? '#00FF00' : '#007AFF';
    const textColor = type === 'success' ? '#000' : '#FFF';

    return (
      <TouchableOpacity
        style={[styles.button, { backgroundColor: bgColor }]}
        onPress={onPress}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={textColor} />
        ) : (
          <Text style={[styles.buttonText, { color: textColor }]}>{label}</Text>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🧪 AR Navigation Debug Panel</Text>
        <Text style={styles.subtitle}>Test all features and sensor data</Text>
      </View>

      {/* Status Bar */}
      <View style={styles.statusBar}>
        <View style={styles.statusItem}>
          <Text style={styles.statusLabel}>Heading</Text>
          <Text style={styles.statusValue}>
            {heading !== null ? `${heading.toFixed(1)}°` : 'N/A'}
          </Text>
        </View>
        <View style={styles.statusItem}>
          <Text style={styles.statusLabel}>GPS</Text>
          <Text style={styles.statusValue}>
            {currentLocation
              ? `${currentLocation.coords.accuracy?.toFixed(0)}m`
              : 'Searching...'}
          </Text>
        </View>
        <View style={styles.statusItem}>
          <Text style={styles.statusLabel}>Status</Text>
          <Text style={[styles.statusValue, { color: testRunning ? '#00FF00' : '#FFF' }]}>
            {testRunning ? 'Active' : 'Idle'}
          </Text>
        </View>
      </View>

      {/* Test Buttons */}
      <ScrollView style={styles.buttonContainer} horizontal showsHorizontalScrollIndicator={false}>
        <TestButton label="📍 Start GPS" onPress={startGPSTracking} type="success" />
        <TestButton
          label="⏹ Stop GPS"
          onPress={stopGPSTracking}
          type="danger"
        />
        <TestButton label="🧭 Test Heading" onPress={testHeading} />
        <TestButton label="📏 Distance" onPress={testDistanceCalculation} />
        <TestButton label="🎯 Bearing" onPress={testBearingCalculation} />
        <TestButton label="🎬 Arrival Sim" onPress={testArrivalSimulation} />
        <TestButton label="🏥 Health Check" onPress={runHealthCheck} />
        <TestButton label="🗑 Clear Logs" onPress={clearLogs} type="danger" />
      </ScrollView>

      {/* Logs Display */}
      <FlatList
        style={styles.logList}
        data={logs}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={[styles.logItem, { borderLeftColor: getLogColor(item.type) }]}>
            <View style={styles.logHeader}>
              <Text style={styles.logTime}>{item.timestamp}</Text>
              <Text style={[styles.logType, { color: getLogColor(item.type) }]}>
                {item.type.toUpperCase()}
              </Text>
            </View>
            <Text style={styles.logMessage}>{item.message}</Text>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyLog}>
            <Text style={styles.emptyText}>No logs yet. Run a test!</Text>
          </View>
        }
      />
    </View>
  );
};

const getLogColor = (type: DebugLog['type']) => {
  switch (type) {
    case 'success':
      return '#00FF00';
    case 'warning':
      return '#FFFF00';
    case 'error':
      return '#FF6B6B';
    default:
      return '#FFF';
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1419',
  },
  header: {
    padding: 16,
    backgroundColor: 'rgba(0, 255, 0, 0.1)',
    borderBottomWidth: 2,
    borderBottomColor: '#00FF00',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#00FF00',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  statusBar: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  statusItem: {
    flex: 1,
    paddingHorizontal: 8,
  },
  statusLabel: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.5)',
    marginBottom: 4,
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
  buttonContainer: {
    padding: 12,
    maxHeight: 80,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  button: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8,
    minWidth: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  logList: {
    flex: 1,
    paddingHorizontal: 8,
  },
  logItem: {
    padding: 12,
    marginVertical: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderLeftWidth: 4,
    borderRadius: 8,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  logTime: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.5)',
    fontFamily: 'monospace',
  },
  logType: {
    fontSize: 10,
    fontWeight: '700',
  },
  logMessage: {
    fontSize: 13,
    color: '#FFF',
    fontFamily: 'monospace',
  },
  emptyLog: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: 'rgba(255, 255, 255, 0.3)',
    fontSize: 14,
  },
});

export default TestDebugScreen;
