import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Stamp } from 'lucide-react';
import { AudioProvider, useAudio } from './context/AudioContext';
import { JourneyProvider, useJourney } from './context/JourneyContext';
import useAdaptiveMusicMode from './hooks/useAdaptiveMusicMode';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import CustomCursor from './components/layout/CustomCursor';
import FloatingMusicPlayer from './components/layout/FloatingMusicPlayer';
import MetroTransitionOverlay from './components/ui/MetroTransitionOverlay';
import PocketPassportModal from './components/ui/PocketPassportModal';

const Page1Beginning = lazy(() => import('./pages/Page1Beginning'));
const Page2LittleThings = lazy(() => import('./pages/Page2LittleThings'));
const Page3Shayari = lazy(() => import('./pages/Page3Shayari'));
const Page4Letter = lazy(() => import('./pages/Page4Letter'));
const Page5Question = lazy(() => import('./pages/Page5Question'));

function RouteSuspense({ children }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FFF8F0] font-serif text-lg italic text-[#632D3B]">
          Agle stop par pahunch rahe hain…
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/**
 * Decoupled route-level music orchestrator:
 * auto-switches tracks with 2.6s crossfades and attaches debounced reading-mode detection.
 */
function RouteMusicSync() {
  const { pathname } = useLocation();
  const { syncRouteMusic } = useAudio();
  useAdaptiveMusicMode();

  useEffect(() => {
    syncRouteMusic(pathname);
  }, [pathname, syncRouteMusic]);

  return null;
}

function StampToast() {
  const { recentStamp, dismissStamp, setPassportOpen } = useJourney();

  return (
    <AnimatePresence>
      {recentStamp && (
        <motion.div
          initial={{ opacity: 0, y: -14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.97 }}
          transition={{ duration: 0.28 }}
          className="fixed top-20 right-4 z-[65] sm:right-6"
          role="status"
          aria-live="polite"
        >
          <button
            type="button"
            onClick={() => {
              dismissStamp();
              setPassportOpen(true);
            }}
            className="flex items-center gap-3 rounded-2xl border border-[#D8BC91]/80 bg-[#FFFDF9]/95 px-4 py-2.5 text-left shadow-xl backdrop-blur-md transition-transform hover:-translate-y-0.5"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#632D3B]/12 text-[#632D3B]">
              <Stamp className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <div className="text-[10px] font-semibold tracking-[0.18em] text-[#B59564] uppercase">
                Naya Stamp Mila
              </div>
              <div className="font-serif text-sm font-semibold text-[#29252A]">
                {recentStamp.code} · {recentStamp.shortLabel}
              </div>
            </div>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function JourneyRoutes() {
  const location = useLocation();
  const navigate = useNavigate();
  const { triggerWelcomeStart, setMusicMode } = useAudio();
  const [metroPhase, setMetroPhase] = useState('idle');
  const [transitionActive, setTransitionActive] = useState(false);
  const timersRef = useRef([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  const handleStartJourney = () => {
    if (transitionActive) return;

    // Unlock audio engine on the visitor's first explicit welcome-screen interaction
    triggerWelcomeStart();
    setMusicMode('transition', 700);

    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setTransitionActive(true);
      timersRef.current.push(
        setTimeout(() => {
          navigate('/little-things');
          setTransitionActive(false);
        }, 280)
      );
      return;
    }

    setTransitionActive(true);
    setMetroPhase('closing');

    timersRef.current.push(
      setTimeout(() => {
        setMetroPhase('arrived');
      }, 680),
      setTimeout(() => {
        navigate('/little-things');
        setMetroPhase('opening');
      }, 1350),
      setTimeout(() => {
        setTransitionActive(false);
        setMetroPhase('idle');
      }, 2100)
    );
  };

  return (
    <>
      <ScrollToTop />
      <RouteMusicSync />
      <CustomCursor />
      <Navbar />
      <MetroTransitionOverlay active={transitionActive} phase={metroPhase} />
      <PocketPassportModal />
      <StampToast />
      <FloatingMusicPlayer />

      <main id="main-content">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route
              path="/"
              element={
                <RouteSuspense>
                  <Page1Beginning onStartJourney={handleStartJourney} />
                </RouteSuspense>
              }
            />
            <Route
              path="/little-things"
              element={
                <RouteSuspense>
                  <Page2LittleThings />
                </RouteSuspense>
              }
            />
            <Route
              path="/kuch-alfaaz"
              element={
                <RouteSuspense>
                  <Page3Shayari />
                </RouteSuspense>
              }
            />
            <Route
              path="/jo-keh-nahi-paaya"
              element={
                <RouteSuspense>
                  <Page4Letter />
                </RouteSuspense>
              }
            />
            <Route
              path="/just-one-question"
              element={
                <RouteSuspense>
                  <Page5Question />
                </RouteSuspense>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </main>

      <Footer />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AudioProvider>
        <JourneyProvider>
          <BrowserRouter>
            <JourneyRoutes />
          </BrowserRouter>
        </JourneyProvider>
      </AudioProvider>
    </MotionConfig>
  );
}
