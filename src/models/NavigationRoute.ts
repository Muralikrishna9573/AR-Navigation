/**
 * Outdoor Navigation Route Interface
 * Represents a path with waypoints for outdoor campus navigation
 */

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface NavigationRoute {
  /**
   * Unique identifier for the route
   */
  routeId: string;

  /**
   * Starting point with coordinates
   */
  start: Coordinates;

  /**
   * Ending point with coordinates
   */
  end: Coordinates;

  /**
   * Array of waypoints that make up the path
   * Ordered from start to end
   */
  path: Coordinates[];

  /**
   * Total distance of the route in meters
   */
  distance?: number;

  /**
   * Estimated time to complete the route in seconds
   */
  duration?: number;

  /**
   * Name or description of the route
   */
  name?: string;

  /**
   * Difficulty level of the route (e.g., "easy", "medium", "hard")
   */
  difficulty?: 'easy' | 'medium' | 'hard';

  /**
   * Timestamp when the route was created
   */
  createdAt?: Date;
}
