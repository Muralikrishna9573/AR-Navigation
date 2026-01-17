/**
 * Location model for campus locations
 */

export interface Coordinates {
  latitude: number;
  longitude: number;
  altitude?: number;
}

export interface Location {
  id: string;
  name: string;
  description: string;
  coordinates: Coordinates;
  category: LocationCategory;
  imageUrl?: string;
  address: string;
  openingHours?: string;
  phone?: string;
  website?: string;
}

export enum LocationCategory {
  BUILDING = 'building',
  CLASSROOM = 'classroom',
  LIBRARY = 'library',
  CAFETERIA = 'cafeteria',
  RESTROOM = 'restroom',
  PARKING = 'parking',
  SPORTS = 'sports',
  MEDICAL = 'medical',
  ADMIN = 'admin',
  OTHER = 'other'
}
