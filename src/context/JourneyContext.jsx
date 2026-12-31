import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { STATIONS } from '../data/journeyData';

const STORAGE_KEY = 'a_little_journey_keepsake_v1';

const defaultState = {
  visitedIds: [1],
  favouriteShayariIds: [],
};

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw);
    return {
      visitedIds: Array.isArray(parsed.visitedIds) && parsed.visitedIds.length > 0 ? parsed.visitedIds : [1],
      favouriteShayariIds: Array.isArray(parsed.favouriteShayariIds) ? parsed.favouriteShayariIds : [],
    };
  } catch {
    return defaultState;
  }
}

const JourneyContext = createContext(null);

export function JourneyProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [passportOpen, setPassportOpen] = useState(false);
  const [recentStamp, setRecentStamp] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  const markStationVisited = useCallback((stationId) => {
    setState((prev) => {
      if (prev.visitedIds.includes(stationId)) return prev;
      const station = STATIONS.find((s) => s.id === stationId);
      if (station && stationId > 1) {
        setRecentStamp(station);
      }
      return {
        ...prev,
        visitedIds: [...prev.visitedIds, stationId].sort((a, b) => a - b),
      };
    });
  }, []);

  useEffect(() => {
    if (!recentStamp) return;
    const t = setTimeout(() => setRecentStamp(null), 3200);
    return () => clearTimeout(t);
  }, [recentStamp]);

  const toggleFavouriteShayari = useCallback((shayariId) => {
    setState((prev) => {
      const exists = prev.favouriteShayariIds.includes(shayariId);
      return {
        ...prev,
        favouriteShayariIds: exists
          ? prev.favouriteShayariIds.filter((id) => id !== shayariId)
          : [...prev.favouriteShayariIds, shayariId],
      };
    });
  }, []);

  return (
    <JourneyContext.Provider
      value={{
        visitedIds: state.visitedIds,
        favouriteShayariIds: state.favouriteShayariIds,
        passportOpen,
        setPassportOpen,
        recentStamp,
        dismissStamp: () => setRecentStamp(null),
        markStationVisited,
        toggleFavouriteShayari,
      }}
    >
      {children}
    </JourneyContext.Provider>
  );
}

export function useJourney() {
  const ctx = useContext(JourneyContext);
  if (!ctx) throw new Error('useJourney must be used within JourneyProvider');
  return ctx;
}
