import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DestinationSelectScreen, RootStackParamList } from '../screens/DestinationSelectScreen';
import { OutdoorNavigationScreen } from '../screens/OutdoorNavigationScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Navigation stack for outdoor AR navigation flow
 * Screens:
 * 1. DestinationSelect - Choose destination or enter coordinates
 * 2. OutdoorNavigation - Live camera-based navigation with AR overlay
 */
export const OutdoorNavigationStack: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#000' },
        animationEnabled: true,
      }}
    >
      <Stack.Screen
        name="DestinationSelect"
        component={DestinationSelectScreen}
        options={{
          animationTypeForReplace: 'pop',
        }}
      />
      <Stack.Screen
        name="OutdoorNavigation"
        component={OutdoorNavigationScreen}
        options={{
          animationTypeForReplace: 'fade_from_bottom',
        }}
      />
    </Stack.Navigator>
  );
};

export default OutdoorNavigationStack;
