/**
 * User model for app users
 */

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  preferences: UserPreferences;
  createdAt: Date;
  updatedAt: Date;
}

export enum UserRole {
  STUDENT = 'student',
  FACULTY = 'faculty',
  STAFF = 'staff',
  VISITOR = 'visitor'
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  notifications: boolean;
  language: string;
  transportMode: string;
  accessibility: AccessibilitySettings;
}

export interface AccessibilitySettings {
  wheelchairAccessible: boolean;
  textToSpeech: boolean;
  highContrast: boolean;
}
