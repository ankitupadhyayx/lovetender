import { UNSPLASH_MEDIA } from '../data/unsplashMedia';
import { NAMES } from '../config/names';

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
  {
    id: 'gerua',
    title: 'Gerua',
    artist: 'Arijit Singh · Antara Mitra · Pritam',
    mood: 'Grand & Cinematic',
    src: '/audio/gerua.m4a',
    coverMedia: UNSPLASH_MEDIA.parkPathway,
    coverFallback: '/images/park-pathway.jpg',
    accent: '#D6A47C',
  },
];

// Page-based music mapping
export const ROUTE_MUSIC_MAP = {
  '/': { trackId: 'tum-ho-toh', defaultMode: 'ambience', label: 'Welcome' },
  '/little-things': { trackId: 'tum-ho-toh', defaultMode: 'ambience', label: 'Chhoti Baatein' },
  '/kuch-alfaaz': { trackId: 'apna-bana-le', defaultMode: 'poetry', label: `${NAMES.recipientNick} & Alfaaz` },
  '/jo-keh-nahi-paaya': { trackId: 'arz-kiya-hai', defaultMode: 'reading', label: 'Mera Khat' },
  '/just-one-question': { trackId: 'apna-bana-le', defaultMode: 'poetry', label: 'Aakhiri Surprise' },
};

// Adaptive volume modes (strictly capped at user's preferredVolume)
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

// Real Web Audio API DSP Mastering Presets (dB values fed directly to BiquadFilterNodes)
export const EQ_PRESETS = [
  {
    id: 'cinematic',
    label: 'Cinematic Warm',
    shortLabel: 'Cinema',
    subDb: 2.8,      // 55 Hz LowShelf
    bassDb: 2.2,     // 110 Hz Peaking
    mudDb: -2.0,     // 280 Hz Peaking (removes boxiness)
    vocalDb: 1.6,    // 2.8 kHz Peaking (vocal clarity)
    airDb: 1.4,      // 10.5 kHz HighShelf (gentle sheen)
    stereoWidth: 1.22,
    reverbWet: 0.07,
    preTrim: 0.78,
  },
  {
    id: 'deep-bass',
    label: 'Deep Velvet Bass',
    shortLabel: 'Bass+',
    subDb: 4.5,
    bassDb: 3.4,
    mudDb: -2.6,
    vocalDb: 1.2,
    airDb: 1.0,
    stereoWidth: 1.18,
    reverbWet: 0.05,
    preTrim: 0.72,
  },
  {
    id: 'vocal-intimate',
    label: 'Vocal Intimate',
    shortLabel: 'Vocal',
    subDb: 1.2,
    bassDb: 0.8,
    mudDb: -2.2,
    vocalDb: 3.0,
    airDb: 2.2,
    stereoWidth: 1.15,
    reverbWet: 0.09,
    preTrim: 0.80,
  },
  {
    id: 'night-headphones',
    label: 'Midnight Stereo',
    shortLabel: 'Wide',
    subDb: 3.2,
    bassDb: 2.0,
    mudDb: -1.8,
    vocalDb: 1.4,
    airDb: 2.0,
    stereoWidth: 1.32,
    reverbWet: 0.11,
    preTrim: 0.76,
  },
  {
    id: 'original',
    label: 'Pure Original',
    shortLabel: 'Flat',
    subDb: 0,
    bassDb: 0,
    mudDb: 0,
    vocalDb: 0,
    airDb: 0,
    stereoWidth: 1.0,
    reverbWet: 0,
    preTrim: 0.92,
  },
];

export const DEFAULT_EQ_PRESET_ID = 'cinematic';
export const CROSSFADE_DURATION_MS = 2600;
export const DEFAULT_PREFERRED_VOLUME = 0.50;
export const AUDIO_PREFS_STORAGE_KEY = 'a_little_journey_audio_prefs_v2';
