import { useEffect, useState } from 'react';
import { RouteNode, GPSCoordinate, getPolylinePath } from '../services/RouteService';

interface UseRoutePathOptions {
  /**
   * Firestore route ID (optional)
   */
  routeId?: string;
  /**
   * Number of intermediate points for straight-line fallback
   */
  intermediatePoints?: number;
}

interface UseRoutePathState {
  /**
   * Array of polyline path nodes
   */
  pathNodes: RouteNode[];
  /**
   * Loading state
   */
  loading: boolean;
  /**
   * Error message if any
   */
  error: string | null;
  /**
   * Whether using fallback straight-line path
   */
  isUsingFallback: boolean;
}

/**
 * Hook to fetch and manage route polyline path
 * Attempts to fetch from Firestore, falls back to straight line
 */
export const useRoutePath = (
  from: GPSCoordinate | null,
  to: GPSCoordinate | null,
  options: UseRoutePathOptions = {}
): UseRoutePathState => {
  const { routeId, intermediatePoints = 10 } = options;

  const [state, setState] = useState<UseRoutePathState>({
    pathNodes: [],
    loading: true,
    error: null,
    isUsingFallback: false,
  });

  useEffect(() => {
    if (!from || !to) {
      setState({
        pathNodes: [],
        loading: false,
        error: 'Missing from or to location',
        isUsingFallback: false,
      });
      return;
    }

    const fetchPath = async () => {
      try {
        setState((prev) => ({ ...prev, loading: true, error: null }));

        const nodes = await getPolylinePath(from, to, routeId);
        const isUsingFallback = !routeId || nodes.length <= intermediatePoints + 2;

        setState({
          pathNodes: nodes,
          loading: false,
          error: null,
          isUsingFallback,
        });
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to fetch route path';
        console.error('Error fetching route path:', errorMessage);

        // Even on error, provide fallback
        const fallbackNodes = await getPolylinePath(from, to);
        setState({
          pathNodes: fallbackNodes,
          loading: false,
          error: errorMessage,
          isUsingFallback: true,
        });
      }
    };

    fetchPath();
  }, [from, to, routeId, intermediatePoints]);

  return state;
};

export default useRoutePath;
