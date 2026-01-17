# AR Navigation Testing Guide

## 1. Setup Test Environment

### 1.1 Install Test Data to Firestore

Add sample routes to your Firestore `routes` collection:

```javascript
// Route 1: Main Library to Student Center
{
  id: "route-1",
  name: "Main Library → Student Center",
  startLocation: { latitude: 40.7258, longitude: -74.0086 },
  endLocation: { latitude: 40.7265, longitude: -74.0050 },
  distance: 420,
  estimatedTime: "5 mins",
  nodes: [
    { latitude: 40.7258, longitude: -74.0086, sequence: 0 },
    { latitude: 40.7259, longitude: -74.0080, sequence: 1 },
    { latitude: 40.7261, longitude: -74.0068, sequence: 2 },
    { latitude: 40.7263, longitude: -74.0055, sequence: 3 },
    { latitude: 40.7265, longitude: -74.0050, sequence: 4 }
  ]
}

// Route 2: Admin Building to Cafeteria
{
  id: "route-2",
  name: "Admin Building → Cafeteria",
  startLocation: { latitude: 40.7250, longitude: -74.0070 },
  endLocation: { latitude: 40.7240, longitude: -74.0100 },
  distance: 580,
  estimatedTime: "7 mins",
  nodes: [
    { latitude: 40.7250, longitude: -74.0070, sequence: 0 },
    { latitude: 40.7248, longitude: -74.0080, sequence: 1 },
    { latitude: 40.7244, longitude: -74.0090, sequence: 2 },
    { latitude: 40.7240, longitude: -74.0100, sequence: 3 }
  ]
}
```

### 1.2 Create Test App Component

Create a debug panel to simulate different scenarios:

```bash
touch src/screens/TestScreen.tsx
```

## 2. Feature-Specific Testing

### 2.1 Test Magnetometer Heading Detection

**File:** `src/hooks/useDeviceHeading.ts`

**Manual Testing:**
1. Run app on physical device
2. Rotate device 360° slowly
3. Verify heading updates smoothly from 0-360°
4. Check that heading updates at ~100ms intervals

**Debug Code:** Add to OutdoorNavigationScreen temporarily:
```typescript
console.log(`Device Heading: ${deviceHeading}°`);
console.log(`Relative Bearing: ${relativeBearing}°`);
```

**Expected Results:**
- ✓ Heading changes smoothly (no jumps)
- ✓ Heading accuracy ±5° on most devices
- ✓ Updates responsive (no lag > 500ms)

---

### 2.2 Test GPS Distance Calculation

**File:** `src/utils/gpsUtils.ts` - `calculateDistance()`

**Unit Test (Jest):**
```typescript
import { calculateDistance } from '../utils/gpsUtils';

describe('calculateDistance', () => {
  it('calculates distance between two coordinates', () => {
    const coord1 = { latitude: 40.7258, longitude: -74.0086 };
    const coord2 = { latitude: 40.7265, longitude: -74.0050 };
    
    const distance = calculateDistance(coord1, coord2);
    // Expected ~420 meters
    expect(distance).toBeGreaterThan(400);
    expect(distance).toBeLessThan(450);
  });
});
```

**Manual Testing:**
1. Open Google Maps
2. Measure distance between two known campus points
3. Log actual distance from app
4. Compare (should match within ±5%)

---

### 2.3 Test Arrow Rotation Animation

**File:** `src/components/AnimatedArrow.tsx`

**Manual Testing:**
1. Open OutdoorNavigationScreen
2. Walk in different directions slowly
3. Observe arrow rotates smoothly to point ahead
4. Check rotation speed (should complete in ~300ms)

**Test Cases:**
- [ ] Arrow points forward when facing destination
- [ ] Arrow points right when destination is 90° right
- [ ] Arrow points backward when destination is behind
- [ ] Rotation is smooth (no jumpy transitions)
- [ ] Uses shortest path (doesn't rotate 270° when 90° exists)

**Debug:** Add visual angle display (already in code as angleDisplay)

---

### 2.4 Test Arrival Detection

**File:** `src/hooks/useArrivalDetection.ts`

**Manual Testing:**
1. Start navigation to destination
2. Walk towards destination marker (use GPS simulator)
3. When distance < 10m, verify:
   - [ ] `arrived` state becomes `true`
   - [ ] Haptic vibration sequence triggers (Light → Medium → Heavy)
   - [ ] UI shows "✓ Arrived" badge
   - [ ] Progress bar reaches 100%
   - [ ] "Enter Building" button appears

**Haptic Testing:**
```typescript
// Check console logs in useArrivalDetection
console.log('Haptic: Light impact');
console.log('Haptic: Medium impact');
console.log('Haptic: Heavy impact');
```

---

### 2.5 Test Camera & AR Overlay

**File:** `src/screens/OutdoorNavigationScreen.tsx`

**Manual Testing:**
1. Grant camera permission when prompted
2. Verify live camera feed displays
3. Check overlay elements visible:
   - [ ] Center crosshair visible
   - [ ] Animated arrow displays
   - [ ] Distance badge shows correct distance
   - [ ] Angle display shows bearing
   - [ ] Progress bar updates smoothly
   - [ ] Status badge shows "🧭 Navigating"

**Overlay Performance:**
- [ ] Camera maintains 30fps+ (not dropping frames)
- [ ] Arrow animation smooth (no stuttering)
- [ ] No lag when turning phone

---

### 2.6 Test Firestore Route Fetching

**File:** `src/services/RouteService.ts`

**Setup:**
1. Ensure Firestore routes collection has test data (see 1.1)
2. Verify Firebase is configured in `src/config/firebase.ts`

**Manual Testing:**
1. Select a destination with route data
2. Verify route polyline is fetched from Firestore
3. Check that intermediate waypoints load correctly
4. Observe arrow updates as you "walk" along route

**Fallback Testing:**
1. Create destination without Firestore route
2. Verify app generates fallback straight-line path
3. Arrow should still point toward destination

**Debug Console Output:**
```typescript
// Add to RouteService
console.log('Fetching route:', routeId);
console.log('Route nodes loaded:', polyline.length);
console.log('Using fallback:', isUsingFallback);
```

---

### 2.7 Test Navigation Flow Orchestration

**File:** `src/hooks/useNavigationFlow.ts`

**State Transitions:**
```
idle → (startNavigation) → navigating → (distance < 10m) → arrived → (transitionToIndoor) → stopped
```

**Manual Test Steps:**

**Step 1: Initialization**
- [ ] App requests location permission
- [ ] Location tracking starts
- [ ] Initial heading calculated
- [ ] Arrow appears on screen

**Step 2: Active Navigation**
- [ ] Arrow updates as device heading changes
- [ ] Distance decreases as you walk forward
- [ ] Progress bar fills up smoothly
- [ ] Relative bearing updates correctly

**Step 3: Arrival**
- [ ] Arrival modal appears when distance < 10m
- [ ] Haptic feedback triggers
- [ ] "Enter Building" button available
- [ ] Progress shows 100%

**Step 4: Transition**
- [ ] Clicking "Enter Building" closes modals
- [ ] Navigation stops
- [ ] Screen transitions back to destination select

---

## 3. GPS Simulator Testing (Android/iOS)

### Android Emulator GPS Simulation:
```bash
# Open Android emulator
# Go to: Extended Controls → Location
# Set coordinates to test destination
# Speed: 1-2 m/s (walking speed)
# Altitude: 100m
```

### iOS Simulator GPS Simulation:
```bash
# Xcode → Schemes → Edit Scheme → Run → Pre-actions
# Add GPX file with test coordinates
# Or use: Xcode → Debug → Simulate Location
```

---

## 4. Network Connectivity Testing

### Offline Mode:
1. Disable internet on device
2. Start navigation (should use cached routes or fallback)
3. Verify app doesn't crash
4. Check error message is user-friendly

### Slow Network:
1. Enable network throttling (2G/3G)
2. Start navigation
3. Verify route still loads (with slight delay)
4. Check loading spinner displays

---

## 5. Recommended Testing Tools

### Unit Testing Framework:
```bash
npm install --save-dev @testing-library/react-native @testing-library/jest-native jest
```

### Create Test File:
```bash
touch src/utils/__tests__/gpsUtils.test.ts
```

### Mock Location Testing:
```bash
npm install --save-dev react-native-geolocation-mock
```

---

## 6. Test Checklist

### Sensor Features:
- [ ] Magnetometer heading accurate within ±5°
- [ ] Heading updates responsive (< 500ms lag)
- [ ] GPS coordinates tracked continuously
- [ ] Distance calculations match Google Maps ±5%

### UI Components:
- [ ] Camera feed displays smoothly
- [ ] Arrow rotates without jumps
- [ ] All overlays visible and readable
- [ ] Status badges update correctly

### Navigation Logic:
- [ ] Arrival detected at < 10m threshold
- [ ] Haptic feedback pattern triggers
- [ ] Progress percentage calculates correctly
- [ ] Completion percentage reaches 100%

### Route Management:
- [ ] Firestore routes load correctly
- [ ] Fallback path generates for missing routes
- [ ] Polyline nodes interpolate smoothly
- [ ] Distance along path calculates correctly

### Edge Cases:
- [ ] App handles permission denials gracefully
- [ ] Offline mode doesn't crash
- [ ] Rapid heading changes don't break arrow
- [ ] Lost GPS signal shows appropriate error

### Performance:
- [ ] Frame rate stays above 30fps
- [ ] No memory leaks during 10+ min navigation
- [ ] Camera doesn't drain battery excessively
- [ ] Navigation completes in reasonable time

---

## 7. Quick Test Script

Create `src/hooks/useTestSimulation.ts`:

```typescript
import { useState } from 'react';
import { LocationObject } from 'expo-location';

interface TestSimulation {
  currentLocation: LocationObject | null;
  targetLocation: { latitude: number; longitude: number };
  isRunning: boolean;
}

export const useTestSimulation = () => {
  const [simulation, setSimulation] = useState<TestSimulation>({
    currentLocation: {
      coords: {
        latitude: 40.7258,
        longitude: -74.0086,
        accuracy: 5,
        altitude: 100,
        heading: 0,
        speed: 0,
      },
      timestamp: Date.now(),
    },
    targetLocation: { latitude: 40.7265, longitude: -74.0050 },
    isRunning: false,
  });

  const simulateWalkingToDestination = () => {
    // Gradually move location toward destination
    const interval = setInterval(() => {
      setSimulation((prev) => {
        if (!prev.currentLocation) return prev;

        const lat = prev.currentLocation.coords.latitude + 0.0001;
        const lng = prev.currentLocation.coords.longitude - 0.00005;

        return {
          ...prev,
          currentLocation: {
            ...prev.currentLocation,
            coords: {
              ...prev.currentLocation.coords,
              latitude: lat,
              longitude: lng,
            },
          },
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  };

  return {
    ...simulation,
    simulateWalkingToDestination,
  };
};
```

---

## 8. Expected Performance Metrics

| Metric | Target | Threshold |
|--------|--------|-----------|
| Heading Update Frequency | 100ms | < 500ms |
| Arrow Rotation Speed | 300ms | < 500ms |
| Distance Calculation Accuracy | ±0.5% | ±5% |
| Arrival Detection Threshold | 10m | 5-15m |
| Camera FPS | 30+ | > 24 |
| Route Load Time | < 2s | < 5s |
| GPS Fix Time | < 10s | < 30s |

---

## 9. Troubleshooting Guide

### Arrow doesn't rotate:
- [ ] Check if `relativeBearing` is null
- [ ] Verify Magnetometer permission granted
- [ ] Check device has Magnetometer sensor

### Distance not updating:
- [ ] Verify GPS permission granted
- [ ] Ensure location permission "Allow Always"
- [ ] Check GPS signal (move to open area)
- [ ] Verify Firebase coordinates are correct

### Arrival not triggering:
- [ ] Check threshold value (default 10m)
- [ ] Verify GPS accuracy is high enough
- [ ] Ensure distance is actually < 10m
- [ ] Check Haptics are enabled on device

### Firestore route not loading:
- [ ] Verify Firebase config is correct
- [ ] Check route document exists in Firestore
- [ ] Verify route data structure matches expected schema
- [ ] Check network connectivity

### Camera not showing:
- [ ] Grant camera permission
- [ ] Verify `expo-camera` is installed
- [ ] Check device has working camera
- [ ] Try restarting app

