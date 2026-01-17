import firestore from '@react-native-firebase/firestore';
import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export interface GPSCoordinate {
  latitude: number;
  longitude: number;
}

export interface RouteNode extends GPSCoordinate {
  id?: string;
  sequence?: number;
}

export interface RouteData {
  id: string;
  name: string;
  description?: string;
  startLocation: GPSCoordinate;
  endLocation: GPSCoordinate;
  nodes: RouteNode[];
  distance?: number;
  estimatedTime?: number;
  createdAt?: Date;
}

/**
 * Fetch outdoor route from Firestore by ID
 * Returns polyline coordinates or straight-line fallback
 */
export const fetchRouteFromFirestore = async (
  routeId: string
): Promise<RouteData | null> => {
  try {
    const routeSnap = await firestore()
      .collection('routes')
      .doc(routeId)
      .get();

    if (!routeSnap.exists) {
      console.warn(`Route with ID ${routeId} not found`);
      return null;
    }

    const data = routeSnap.data();
    return {
      id: routeSnap.id,
      name: data?.name || 'Untitled Route',
      description: data?.description,
      startLocation: data?.startLocation,
      endLocation: data?.endLocation,
      nodes: data?.nodes || [],
      distance: data?.distance,
      estimatedTime: data?.estimatedTime,
      createdAt: data?.createdAt?.toDate?.(),
    };
  } catch (error) {
    console.error('Error fetching route from Firestore:', error);
    throw error;
  }
};

/**
 * Fetch all routes from Firestore
 */
export const fetchAllRoutes = async (): Promise<RouteData[]> => {
  try {
    const querySnapshot = await firestore()
      .collection('routes')
      .get();

    const routes: RouteData[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      routes.push({
        id: doc.id,
        name: data.name || 'Untitled Route',
        description: data.description,
        startLocation: data.startLocation,
        endLocation: data.endLocation,
        nodes: data.nodes || [],
        distance: data.distance,
        estimatedTime: data.estimatedTime,
        createdAt: data.createdAt?.toDate?.(),
      });
    });

    return routes;
  } catch (error) {
    console.error('Error fetching all routes:', error);
    throw error;
  }
};

/**
 * Get polyline path nodes between two locations
 * Fetches from Firestore or returns straight-line fallback
 */
export const getPolylinePath = async (
  fromLocation: GPSCoordinate,
  toLocation: GPSCoordinate,
  routeId?: string
): Promise<RouteNode[]> => {
  // Try to fetch route from Firestore if ID provided
  if (routeId) {
    try {
      const route = await fetchRouteFromFirestore(routeId);
      if (route && route.nodes && route.nodes.length > 0) {
        // Sort nodes by sequence if available
        const sortedNodes = [...route.nodes].sort(
          (a, b) => (a.sequence || 0) - (b.sequence || 0)
        );
        return sortedNodes;
      }
    } catch (error) {
      console.warn('Failed to fetch route, using fallback:', error);
    }
  }

  // Fallback: Return straight-line path with interpolated points
  return createStraightLinePath(fromLocation, toLocation, 10);
};

/**
 * Create a straight-line polyline path between two points
 * Interpolates intermediate points for smooth visualization
 */
export const createStraightLinePath = (
  from: GPSCoordinate,
  to: GPSCoordinate,
  intermediatePoints: number = 10
): RouteNode[] => {
  const nodes: RouteNode[] = [];

  // Add start point
  nodes.push({
    latitude: from.latitude,
    longitude: from.longitude,
    sequence: 0,
  });

  // Interpolate intermediate points
  for (let i = 1; i <= intermediatePoints; i++) {
    const ratio = i / (intermediatePoints + 1);
    nodes.push({
      latitude: from.latitude + (to.latitude - from.latitude) * ratio,
      longitude: from.longitude + (to.longitude - from.longitude) * ratio,
      sequence: i,
    });
  }

  // Add end point
  nodes.push({
    latitude: to.latitude,
    longitude: to.longitude,
    sequence: intermediatePoints + 1,
  });

  return nodes;
};

/**
 * Calculate total distance of a polyline path
 */
export const calculatePolylineDistance = (nodes: RouteNode[]): number => {
  if (nodes.length < 2) return 0;

  let totalDistance = 0;
  for (let i = 0; i < nodes.length - 1; i++) {
    const R = 6371000; // Earth's radius in meters
    const φ1 = (nodes[i].latitude * Math.PI) / 180;
    const φ2 = (nodes[i + 1].latitude * Math.PI) / 180;
    const Δφ = ((nodes[i + 1].latitude - nodes[i].latitude) * Math.PI) / 180;
    const Δλ = ((nodes[i + 1].longitude - nodes[i].longitude) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    totalDistance += R * c;
  }

  return totalDistance;
};

/**
 * Find closest point on polyline path to current location
 */
export const findClosestPointOnPath = (
  currentLocation: GPSCoordinate,
  pathNodes: RouteNode[]
): { index: number; distance: number } => {
  let closestIndex = 0;
  let closestDistance = Infinity;

  pathNodes.forEach((node, index) => {
    const distance = calculateHaversineDistance(currentLocation, node);
    if (distance < closestDistance) {
      closestDistance = distance;
      closestIndex = index;
    }
  });

  return { index: closestIndex, distance: closestDistance };
};

/**
 * Calculate distance between two coordinates using Haversine formula
 */
const calculateHaversineDistance = (
  coord1: GPSCoordinate,
  coord2: GPSCoordinate
): number => {
  const R = 6371000; // Earth's radius in meters
  const φ1 = (coord1.latitude * Math.PI) / 180;
  const φ2 = (coord2.latitude * Math.PI) / 180;
  const Δφ = ((coord2.latitude - coord1.latitude) * Math.PI) / 180;
  const Δλ = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export default {
  fetchRouteFromFirestore,
  fetchAllRoutes,
  getPolylinePath,
  createStraightLinePath,
  calculatePolylineDistance,
  findClosestPointOnPath,
};
