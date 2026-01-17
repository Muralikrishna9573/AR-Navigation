/**
 * Location Context for managing location state globally
 */

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Location, Route } from '../models';

interface LocationContextType {
  currentLocation: Location | null;
  selectedLocation: Location | null;
  favorites: Location[];
  recentRoutes: Route[];
  setCurrentLocation: (location: Location | null) => void;
  setSelectedLocation: (location: Location | null) => void;
  addFavorite: (location: Location) => void;
  removeFavorite: (locationId: string) => void;
  isFavorite: (locationId: string) => boolean;
  addRecentRoute: (route: Route) => void;
  clearRecentRoutes: () => void;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const LocationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [favorites, setFavorites] = useState<Location[]>([]);
  const [recentRoutes, setRecentRoutes] = useState<Route[]>([]);

  const addFavorite = useCallback((location: Location) => {
    setFavorites(prev => {
      if (prev.find(fav => fav.id === location.id)) return prev;
      return [...prev, location];
    });
  }, []);

  const removeFavorite = useCallback((locationId: string) => {
    setFavorites(prev => prev.filter(fav => fav.id !== locationId));
  }, []);

  const isFavorite = useCallback(
    (locationId: string) => favorites.some(fav => fav.id === locationId),
    [favorites]
  );

  const addRecentRoute = useCallback((route: Route) => {
    setRecentRoutes(prev => [route, ...prev.slice(0, 9)]);
  }, []);

  const clearRecentRoutes = useCallback(() => {
    setRecentRoutes([]);
  }, []);

  return (
    <LocationContext.Provider
      value={{
        currentLocation,
        selectedLocation,
        favorites,
        recentRoutes,
        setCurrentLocation,
        setSelectedLocation,
        addFavorite,
        removeFavorite,
        isFavorite,
        addRecentRoute,
        clearRecentRoutes
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within LocationProvider');
  }
  return context;
};
