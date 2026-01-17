#!/bin/bash
# Quick Testing Commands for AR Navigation

echo "🧪 AR Navigation Testing Quick Start"
echo "===================================="
echo ""

# 1. Check dependencies
echo "1️⃣ Checking project dependencies..."
npm list expo-sensors expo-location expo-camera expo-haptics react-native-firebase

echo ""
echo "2️⃣ To run the debug screen:"
echo "   - Add to RootNavigator.tsx:"
echo "     <Stack.Screen name='TestDebug' component={TestDebugScreen} />"
echo ""

# 2. Run TypeScript check
echo "3️⃣ Checking TypeScript compilation..."
npx tsc --noEmit

echo ""
echo "4️⃣ Running on device:"
echo "   iOS:     npx expo run:ios"
echo "   Android: npx expo run:android"
echo ""

echo "5️⃣ Test Features (in order):"
echo "   ✓ Launch app"
echo "   ✓ Grant location & camera permissions"
echo "   ✓ Open TestDebugScreen (if added to navigation)"
echo "   ✓ Click each test button sequentially"
echo "   ✓ Verify outputs in console logs"
echo ""

echo "6️⃣ GPS Simulation (Android Emulator):"
echo "   1. Open Android Emulator"
echo "   2. Click Extended Controls (...)"
echo "   3. Select 'Location'"
echo "   4. Enter coordinates:"
echo "      Latitude:  40.7258"
echo "      Longitude: -74.0086"
echo "   5. Set speed: 1.0 m/s"
echo ""

echo "7️⃣ GPS Simulation (iOS Simulator):"
echo "   1. Xcode → Product → Scheme → Edit Scheme"
echo "   2. Run → Pre-actions"
echo "   3. Select 'Provide build settings from target'"
echo "   4. Add script to inject GPX file"
echo ""

echo "8️⃣ Real Device Testing:"
echo "   • Go to actual campus location"
echo "   • Select destination from destination list"
echo "   • Walk towards destination"
echo "   • Verify:"
echo "     - Arrow points forward"
echo "     - Distance decreases"
echo "     - Progress bar fills"
echo "     - Arrival fires at <10m"
echo ""

echo "Complete! Check TESTING_GUIDE.md for detailed test cases."
