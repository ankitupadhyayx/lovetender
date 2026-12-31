import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { musicEngine } from '../audio/MusicEngine';
import {
  AUDIO_PREFS_STORAGE_KEY,
  DEFAULT_PREFERRED_VOLUME,
  MUSIC_TRACKS,
  ROUTE_MUSIC_MAP,
} from '../audio/musicConfig';

function loadAudioPrefs() {
  try {
    const raw = localStorage.getItem(AUDIO_PREFS_STORAGE_KEY);
    if (!raw) return { preferredVolume: DEFAULT_PREFERRED_VOLUME, isMuted: false };
    const parsed = JSON.parse(raw);
    return {
      preferredVolume:
        typeof parsed.preferredVolume === 'number'
          ? Math.min(1, Math.max(0, parsed.preferredVolume))
          : DEFAULT_PREFERRED_VOLUME,
      isMuted: Boolean(parsed.isMuted),
    };
  } catch {
    return { preferredVolume: DEFAULT_PREFERRED_VOLUME, isMuted: false };
  }
}

const AudioContext = createContext(null);

export function AudioProvider({ children }) {
  const [snapshot, setSnapshot] = useState(() => musicEngine.getSnapshot());
  const [playerExpanded, setPlayerExpanded] = useState(false);

  // Hydrate persisted user volume & mute preferences once into singleton engine
  useEffect(() => {
    const prefs = loadAudioPrefs();
    musicEngine.setPreferences(prefs);
    const unsubscribe = musicEngine.subscribe(setSnapshot);
    return () => {
      unsubscribe();
    };
  }, []);

  // Persist user volume & mute preferences across navigation and sessions
  useEffect(() => {
    try {
      localStorage.setItem(
        AUDIO_PREFS_STORAGE_KEY,
        JSON.stringify({
          preferredVolume: snapshot.preferredVolume,
          isMuted: snapshot.isMuted,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [snapshot.preferredVolume, snapshot.isMuted]);

  const syncRouteMusic = useCallback((pathname) => {
    const mapping = ROUTE_MUSIC_MAP[pathname] || ROUTE_MUSIC_MAP['/'];
    const trackIdx = MUSIC_TRACKS.findIndex((t) => t.id === mapping.trackId);
    const resolvedIdx = trackIdx >= 0 ? trackIdx : 0;
    musicEngine.crossfadeToTrack(resolvedIdx, mapping.defaultMode);
  }, []);

  const triggerWelcomeStart = useCallback(() => {
    if (!musicEngine.hasUnlocked && !musicEngine.userPausedManually) {
      musicEngine.unlockAndPlay(0, 'ambience');
    }
  }, []);

  const setMusicMode = useCallback((mode, overrideDurationMs) => {
    musicEngine.setMode(mode, overrideDurationMs);
  }, []);

  const togglePlay = useCallback(() => musicEngine.togglePlay(), []);
  const selectTrack = useCallback((idx) => musicEngine.selectTrack(idx), []);
  const nextTrack = useCallback(() => musicEngine.nextTrack(), []);
  const prevTrack = useCallback(() => musicEngine.prevTrack(), []);
  const seekTo = useCallback((sec) => musicEngine.seekTo(sec), []);
  const setVolume = useCallback((vol) => musicEngine.setVolume(vol), []);
  const toggleMute = useCallback(() => musicEngine.toggleMute(), []);

  return (
    <AudioContext.Provider
      value={{
        ...snapshot,
        playerExpanded,
        setPlayerExpanded,
        syncRouteMusic,
        triggerWelcomeStart,
        setMusicMode,
        togglePlay,
        selectTrack,
        nextTrack,
        prevTrack,
        seekTo,
        setVolume,
        toggleMute,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const ctx = useContext(AudioContext);
  if (!ctx) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return ctx;
}
