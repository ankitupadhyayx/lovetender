import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AUDIO_TRACKS } from '../data/journeyData';

const AudioContext = createContext(null);

export function AudioProvider({ children }) {
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [usingAmbientFallback, setUsingAmbientFallback] = useState(false);

  const audioRef = useRef(null);
  const fadeIntervalRef = useRef(null);
  const fallbackCtxRef = useRef(null);
  const fallbackMasterRef = useRef(null);

  const currentTrack = AUDIO_TRACKS[activeTrackIndex];

  const clearFade = useCallback(() => {
    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
  }, []);

  const stopAmbientFallback = useCallback(() => {
    if (fallbackCtxRef.current && fallbackMasterRef.current) {
      const ctx = fallbackCtxRef.current;
      fallbackMasterRef.current.gain.cancelScheduledValues(ctx.currentTime);
      fallbackMasterRef.current.gain.setTargetAtTime(0, ctx.currentTime, 0.35);
    }
  }, []);

  const startAmbientFallback = useCallback(() => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!fallbackCtxRef.current) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);

      [196.0, 246.94, 293.66, 392.0].forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.value = 0.025;
        osc.connect(gain).connect(master);
        osc.start();
      });

      fallbackCtxRef.current = ctx;
      fallbackMasterRef.current = master;
    }

    const ctx = fallbackCtxRef.current;
    ctx.resume();
    fallbackMasterRef.current.gain.cancelScheduledValues(ctx.currentTime);
    fallbackMasterRef.current.gain.setTargetAtTime(0.45, ctx.currentTime, 1.4);
    setUsingAmbientFallback(true);
  }, []);

  const fadeAudioTo = useCallback(
    (audio, targetVolume, onComplete) => {
      clearFade();
      fadeIntervalRef.current = setInterval(() => {
        const diff = targetVolume - audio.volume;
        if (Math.abs(diff) <= 0.03) {
          audio.volume = targetVolume;
          clearFade();
          if (onComplete) onComplete();
        } else {
          audio.volume = Math.min(1, Math.max(0, audio.volume + Math.sign(diff) * 0.03));
        }
      }, 45);
    },
    [clearFade]
  );

  const ensureAudioElement = useCallback((src) => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.loop = true;
      audio.preload = 'none';
      audio.volume = 0;
      audioRef.current = audio;
    }
    if (!audioRef.current.src.endsWith(src)) {
      audioRef.current.src = src;
    }
    return audioRef.current;
  }, []);

  const playTrack = useCallback(
    async (index) => {
      const track = AUDIO_TRACKS[index] ?? AUDIO_TRACKS[0];
      stopAmbientFallback();
      setUsingAmbientFallback(false);

      const audio = ensureAudioElement(track.src);
      audio.volume = 0;

      try {
        await audio.play();
        setIsPlaying(true);
        fadeAudioTo(audio, 0.42);
      } catch {
        // Fallback gently to ambient chord pad if media playback fails
        startAmbientFallback();
        setIsPlaying(true);
      }
    },
    [ensureAudioElement, fadeAudioTo, startAmbientFallback, stopAmbientFallback]
  );

  const pauseAudio = useCallback(() => {
    clearFade();
    if (usingAmbientFallback) {
      stopAmbientFallback();
      setIsPlaying(false);
      return;
    }

    const audio = audioRef.current;
    if (!audio) {
      setIsPlaying(false);
      return;
    }

    setIsPlaying(false);
    fadeAudioTo(audio, 0, () => {
      audio.pause();
    });
  }, [clearFade, fadeAudioTo, stopAmbientFallback, usingAmbientFallback]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pauseAudio();
    } else {
      playTrack(activeTrackIndex);
    }
  }, [activeTrackIndex, isPlaying, pauseAudio, playTrack]);

  const selectTrack = useCallback(
    (index) => {
      setActiveTrackIndex(index);
      playTrack(index);
    },
    [playTrack]
  );

  useEffect(() => {
    return () => {
      clearFade();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
      if (fallbackCtxRef.current) {
        fallbackCtxRef.current.close().catch(() => {});
      }
    };
  }, [clearFade]);

  return (
    <AudioContext.Provider
      value={{
        tracks: AUDIO_TRACKS,
        currentTrack,
        activeTrackIndex,
        isPlaying,
        usingAmbientFallback,
        togglePlay,
        selectTrack,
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
