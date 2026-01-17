/**
 * Campus Building Interface
 */

export interface Building {
  /**
   * Unique identifier for the building
   */
  buildingId: string;

  /**
   * Name of the building
   */
  name: string;

  /**
   * Category/type of building (e.g., "Academic", "Library", "Dormitory", "Administrative")
   */
  category: string;

  /**
   * Latitude coordinate of the building
   */
  latitude: number;

  /**
   * Longitude coordinate of the building
   */
  longitude: number;

  /**
   * Number of floors in the building
   */
  floors: number;
}
