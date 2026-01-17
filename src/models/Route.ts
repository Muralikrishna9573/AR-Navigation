/**
 * Route model for navigation paths
 */

import { Coordinates, Location } from './Location';

export interface RouteStep {
  id: string;
  instruction: string;
  coordinates: Coordinates;
  distance: number; // in meters
  duration: number; // in seconds
}

export interface Route {
  id: string;
  from: Location | string;
  to: Location | string;
  steps: RouteStep[];
  totalDistance: number; // in meters
  totalDuration: number; // in seconds
  transportMode: TransportMode;
  waypoints?: Coordinates[];
}

export enum TransportMode {
  WALKING = 'walking',
  CYCLING = 'cycling',
  WHEELCHAIR = 'wheelchair'
}
