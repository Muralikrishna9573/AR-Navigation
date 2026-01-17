/**
 * Root Navigation Setup
 * Configure your app navigation structure here
 */

import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { HomeScreen, SearchScreen, NavigationScreen } from '../screens';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

/**
 * Home Stack Navigator
 */
const HomeStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: '#007AFF'
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold'
        }
      }}
    >
      <Stack.Screen
        name="HomeList"
        component={HomeScreen}
        options={{ title: 'Campus Navigator' }}
      />
    </Stack.Navigator>
  );
};

/**
 * Search Stack Navigator
 */
const SearchStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: '#007AFF'
        },
        headerTintColor: '#fff'
      }}
    >
      <Stack.Screen
        name="SearchList"
        component={SearchScreen}
        options={{ title: 'Search Locations' }}
      />
    </Stack.Navigator>
  );
};

/**
 * Navigation Stack Navigator
 */
const NavigationStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: '#007AFF'
        },
        headerTintColor: '#fff'
      }}
    >
      <Stack.Screen
        name="NavigationList"
        component={NavigationScreen}
        options={{ title: 'Navigate' }}
      />
    </Stack.Navigator>
  );
};

/**
 * Root Navigator - Bottom Tab Navigation
 */
export const RootNavigator = () => {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#fff',
            borderTopColor: '#f0f0f0',
            borderTopWidth: 1,
            paddingBottom: 5,
            paddingTop: 5
          },
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: '#999'
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeStackNavigator}
          options={{
            tabBarLabel: 'Home',
            tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>🏠</Text>
          }}
        />
        <Tab.Screen
          name="Search"
          component={SearchStackNavigator}
          options={{
            tabBarLabel: 'Search',
            tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>🔍</Text>
          }}
        />
        <Tab.Screen
          name="Navigate"
          component={NavigationStackNavigator}
          options={{
            tabBarLabel: 'Navigate',
            tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>🧭</Text>
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};
