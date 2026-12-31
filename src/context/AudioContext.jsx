import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { musicEngine } from '../audio/MusicEngine';
import {
  AUDIO_PREFS_STORAGE_KEY,
  DEFAULT_EQ_PRESET_ID,
  DEFAULT_PREFERRED_VOLUME,
  MUSIC_TRACKS,
  ROUTE_MUSIC_MAP,
} from '../audio/musicConfig';

function loadAudioPrefs() {
  try {
    const raw = localStorage.getItem(AUDIO_PREFS_STORAGE_KEY);
    if (!raw) {
      return {
        preferredVolume: DEFAULT_PREFERRED_VOLUME,
        isMuted: false,
        eqPresetId: DEFAULT_EQ_PRESET_ID,
        bassTrimDb: 0,
      };
    }
    const parsed = JSON.parse(raw);
    return {
      preferredVolume:
        typeof parsed.preferredVolume === 'number'
          ? Math.min(1, Math.max(0, parsed.preferredVolume))
          : DEFAULT_PREFERRED_VOLUME,
      isMuted: Boolean(parsed.isMuted),
      eqPresetId: typeof parsed.eqPresetId === 'string' ? parsed.eqPresetId : DEFAULT_EQ_PRESET_ID,
      bassTrimDb:
        typeof parsed.bassTrimDb === 'number'
          ? Math.min(6, Math.max(-3, parsed.bassTrimDb))
          : 0,
    };
  } catch {
    return {
      preferredVolume: DEFAULT_PREFERRED_VOLUME,
      isMuted: false,
      eqPresetId: DEFAULT_EQ_PRESET_ID,
      bassTrimDb: 0,
    };
  }
}

const AudioContext = createContext(null);

export function AudioProvider({ children }) {
  const [snapshot, setSnapshot] = useState(() => musicEngine.getSnapshot());
  const [playerExpanded, setPlayerExpanded] = useState(false);

  // Hydrate preferences, subscribe to singleton engine, and attempt immediate autoplay
  useEffect(() => {
    const prefs = loadAudioPrefs();
    musicEngine.setPreferences(prefs);
    const unsubscribe = musicEngine.subscribe(setSnapshot);
    musicEngine.attemptAutoplay();
    return () => {
      unsubscribe();
    };
  }, []);

  // Persist user preferences across navigation and sessions
  useEffect(() => {
    try {
      localStorage.setItem(
        AUDIO_PREFS_STORAGE_KEY,
        JSON.stringify({
          preferredVolume: snapshot.preferredVolume,
          isMuted: snapshot.isMuted,
          eqPresetId: snapshot.eqPresetId,
          bassTrimDb: snapshot.bassTrimDb,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [snapshot.preferredVolume, snapshot.isMuted, snapshot.eqPresetId, snapshot.bassTrimDb]);

  const syncRouteMusic = useCallback((pathname) => {
    const mapping = ROUTE_MUSIC_MAP[pathname] || ROUTE_MUSIC_MAP['/'];
    const trackIdx = MUSIC_TRACKS.findIndex((t) => t.id === mapping.trackId);
    const resolvedIdx = trackIdx >= 0 ? trackIdx : 0;
    musicEngine.crossfadeToTrack(resolvedIdx, mapping.defaultMode);
  }, []);

  const triggerWelcomeStart = useCallback(() => {
    if (!musicEngine.hasUnlocked && !musicEngine.userPausedManually) {
      musicEngine.unlockAndPlay(musicEngine.activeTrackIndex, musicEngine.mode);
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
  const setEqPreset = useCallback((id) => musicEngine.setEqPreset(id), []);
  const setBassTrimDb = useCallback((db) => musicEngine.setBassTrimDb(db), []);
  const getFrequencyLevels = useCallback((count) => musicEngine.getFrequencyLevels(count), []);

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
        setEqPreset,
        setBassTrimDb,
        getFrequencyLevels,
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
