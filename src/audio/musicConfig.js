import { UNSPLASH_MEDIA } from '../data/unsplashMedia';

export const MUSIC_TRACKS = [
  {
    id: 'tum-ho-toh',
    title: 'Tum Ho Toh',
    artist: 'Safar · Soft Ambience',
    mood: 'Warm & Quiet',
    src: '/audio/tum-ho-toh.mp3',
    coverMedia: UNSPLASH_MEDIA.page1Hero,
    coverFallback: '/images/metro-platform.jpg',
    accent: '#D8BC91',
  },
  {
    id: 'arz-kiya-hai',
    title: 'Arz Kiya Hai',
    artist: 'Anuv Jain',
    mood: 'Poetic & Intimate',
    src: '/audio/arz-kiya-hai.m4a',
    coverMedia: UNSPLASH_MEDIA.lettersFlowers,
    coverFallback: '/images/flowers-paper.jpg',
    accent: '#D9A5A5',
  },
  {
    id: 'apna-bana-le',
    title: 'Apna Bana Le',
    artist: 'Arijit Singh · Sachin-Jigar',
    mood: 'Sunset & Emotion',
    src: '/audio/apna-bana-le.m4a',
    coverMedia: UNSPLASH_MEDIA.page5SunsetHero,
    coverFallback: '/images/sunset-park.jpg',
    accent: '#C98E8E',
  },
];

// Page-based music mapping (exact order matching the journey specification)
export const ROUTE_MUSIC_MAP = {
  '/': { trackId: 'tum-ho-toh', defaultMode: 'ambience', label: 'Welcome' },
  '/little-things': { trackId: 'tum-ho-toh', defaultMode: 'ambience', label: 'Chhoti Baatein' },
  '/kuch-alfaaz': { trackId: 'apna-bana-le', defaultMode: 'poetry', label: 'Aashi & Alfaaz' },
  '/jo-keh-nahi-paaya': { trackId: 'arz-kiya-hai', defaultMode: 'reading', label: 'Mera Khat' },
  '/just-one-question': { trackId: 'apna-bana-le', defaultMode: 'confession', label: 'Aakhiri Surprise' },
};

// Adaptive target levels (relative to standard 0.45 ceiling, capped strictly at user preferredVolume)
export const MODE_PROFILES = {
  ambience: {
    id: 'ambience',
    label: 'Ambience',
    displayPct: '25%',
    targetGain: 0.25,
    fadeDurationMs: 1200,
  },
  reading: {
    id: 'reading',
    label: 'Reading Mode',
    displayPct: '12%',
    targetGain: 0.12,
    fadeDurationMs: 1400,
  },
  poetry: {
    id: 'poetry',
    label: 'Poetry Mode',
    displayPct: '13%',
    targetGain: 0.13,
    fadeDurationMs: 1300,
  },
  transition: {
    id: 'transition',
    label: 'Transition',
    displayPct: 'Fade',
    targetGain: 0.09,
    fadeDurationMs: 900,
  },
  confession: {
    id: 'confession',
    label: 'Final Confession',
    displayPct: 'Cinematic',
    targetGain: 0.34,
    fadeDurationMs: 4500,
  },
};

export const CROSSFADE_DURATION_MS = 2600;
export const DEFAULT_PREFERRED_VOLUME = 0.45;
export const AUDIO_PREFS_STORAGE_KEY = 'a_little_journey_audio_prefs_v1';
