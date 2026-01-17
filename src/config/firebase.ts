/**
 * Firebase Configuration and Initialization
 * Uses environment variables for secure credential management
 */

import { initializeApp } from '@react-native-firebase/app';
import firestore, { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

// Firebase configuration object from environment variables
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
};

/**
 * Validate Firebase configuration
 */
const validateFirebaseConfig = () => {
  const requiredFields = [
    'projectId',
    'appId',
    'apiKey',
    'authDomain'
  ];

  for (const field of requiredFields) {
    if (!firebaseConfig[field as keyof typeof firebaseConfig]) {
      console.warn(
        `Warning: Firebase config missing ${field}. ` +
        `Please add EXPO_PUBLIC_FIREBASE_${field.toUpperCase()} to your .env file`
      );
    }
  }
};

// Validate configuration on import
validateFirebaseConfig();

/**
 * Initialize Firebase App
 * Note: @react-native-firebase/app handles initialization automatically
 * for Expo apps if google-services.json is configured
 */
let app: any = null;

try {
  app = initializeApp(firebaseConfig);
} catch (error) {
  console.log('Firebase already initialized or using auto-initialization');
}

/**
 * Get Firestore instance
 */
export const db: FirebaseFirestoreTypes.Module = firestore();

/**
 * Firebase App instance export
 */
export { app };

/**
 * Export firestore for direct use if needed
 */
export default db;
