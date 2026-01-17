/**
 * App-wide constants
 */

export const APP_NAME = 'Campus Navigator';
export const APP_VERSION = '1.0.0';

// API endpoints
export const API_BASE_URL = 'https://api.campusnavigator.com';
export const API_TIMEOUT = 10000; // 10 seconds

// Location settings
export const DEFAULT_LATITUDE = 40.1105;
export const DEFAULT_LONGITUDE = -88.2073;
export const DEFAULT_ZOOM = 15;
export const MAP_UPDATE_INTERVAL = 1000; // 1 second
export const LOCATION_TRACKING_DISTANCE_INTERVAL = 10; // meters

// Routes
export const ROUTES = {
  HOME: '/',
  EXPLORE: '/explore',
  SEARCH: '/search',
  LOCATION_DETAILS: '/location/:id',
  NAVIGATION: '/navigation',
  FAVORITES: '/favorites',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  AUTH_LOGIN: '/login',
  AUTH_SIGNUP: '/signup'
} as const;

// Storage keys
export const STORAGE_KEYS = {
  USER_ID: '@campusNavigator_userId',
  AUTH_TOKEN: '@campusNavigator_authToken',
  FAVORITES: '@campusNavigator_favorites',
  THEME: '@campusNavigator_theme',
  LANGUAGE: '@campusNavigator_language',
  USER_PREFERENCES: '@campusNavigator_userPreferences'
} as const;

// Distances
export const DISTANCE_UNITS = {
  KILOMETERS: 'km',
  MILES: 'miles'
} as const;

// Speed thresholds
export const TRANSPORT_SPEEDS = {
  WALKING: 1.4, // m/s (5 km/h)
  CYCLING: 5.5, // m/s (20 km/h)
  WHEELCHAIR: 1.0 // m/s (3.6 km/h)
} as const;
