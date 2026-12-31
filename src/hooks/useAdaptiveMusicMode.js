import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAudio } from '../context/AudioContext';
import { ROUTE_MUSIC_MAP } from '../audio/musicConfig';

/**
 * Stable, debounced scroll/section observer that adjusts adaptive volume mode
 * strictly when an active `[data-music-mode]` section settles in the viewport.
 * Includes a MutationObserver so dynamically revealed sections (e.g. unfolding letter)
 * are observed automatically without coupling page components to the audio engine.
 */
export default function useAdaptiveMusicMode() {
  const { pathname } = useLocation();
  const { setMusicMode } = useAudio();
  const debounceTimerRef = useRef(null);
  const lastCommittedModeRef = useRef(null);

  useEffect(() => {
    const routeDefault = (ROUTE_MUSIC_MAP[pathname] || ROUTE_MUSIC_MAP['/']).defaultMode;
    lastCommittedModeRef.current = routeDefault;

    const ratios = new Map();
    const observedEls = new Set();

    const scheduleMode = (mode) => {
      if (!mode || mode === lastCommittedModeRef.current) return;
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = setTimeout(() => {
        lastCommittedModeRef.current = mode;
        setMusicMode(mode);
      }, 750);
    };

    const pickActiveMode = () => {
      let bestEl = null;
      let bestRatio = 0;
      ratios.forEach((ratio, el) => {
        if (!el.isConnected) {
          ratios.delete(el);
          return;
        }
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestEl = el;
        }
      });

      if (bestEl && bestRatio >= 0.25) {
        scheduleMode(bestEl.getAttribute('data-music-mode'));
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(entry.target, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        pickActiveMode();
      },
      {
        rootMargin: '-18% 0px -22% 0px',
        threshold: [0, 0.25, 0.45, 0.65, 0.85],
      }
    );

    const scanAndObserve = () => {
      const nodes = document.querySelectorAll('[data-music-mode]');
      nodes.forEach((el) => {
        if (!observedEls.has(el)) {
          observedEls.add(el);
          io.observe(el);
        }
      });
    };

    const initTimer = setTimeout(scanAndObserve, 300);

    const mo = new MutationObserver(() => {
      scanAndObserve();
      pickActiveMode();
    });
    const rootTarget = document.getElementById('main-content') || document.body;
    mo.observe(rootTarget, { childList: true, subtree: true });

    return () => {
      clearTimeout(initTimer);
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      mo.disconnect();
      io.disconnect();
    };
  }, [pathname, setMusicMode]);
}
