import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

export default function CustomCursor() {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [interactive, setInteractive] = useState(false);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  const ringX = useSpring(cursorX, { stiffness: 320, damping: 28, mass: 0.45 });
  const ringY = useSpring(cursorY, { stiffness: 320, damping: 28, mass: 0.45 });

  useEffect(() => {
    if (prefersReduced) return;
    const finePointer = window.matchMedia('(pointer: fine)');
    const updateCapability = () => setEnabled(finePointer.matches);
    updateCapability();
    finePointer.addEventListener('change', updateCapability);
    return () => finePointer.removeEventListener('change', updateCapability);
  }, [prefersReduced]);

  useEffect(() => {
    if (!enabled) return;

    const handleMove = (e) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      if (!visible) setVisible(true);

      const target = e.target?.closest?.('a, button, [role="button"], input, textarea, [data-cursor="interactive"]');
      setInteractive(Boolean(target));
    };

    const handleLeave = () => setVisible(false);
    const handleEnter = () => setVisible(true);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
    };
  }, [cursorX, cursorY, enabled, visible]);

  if (!enabled || !visible || prefersReduced) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] hidden md:block" aria-hidden="true">
      <motion.div
        style={{ x: ringX, y: ringY, translateX: '-50%', translateY: '-50%' }}
        animate={{
          width: interactive ? 42 : 28,
          height: interactive ? 42 : 28,
          borderColor: interactive ? 'rgba(99, 45, 59, 0.55)' : 'rgba(216, 188, 145, 0.72)',
          backgroundColor: interactive ? 'rgba(217, 165, 165, 0.12)' : 'rgba(255, 248, 240, 0)',
        }}
        transition={{ duration: 0.2 }}
        className="fixed top-0 left-0 rounded-full border backdrop-blur-[1px]"
      />
      <motion.div
        style={{ x: cursorX, y: cursorY, translateX: '-50%', translateY: '-50%' }}
        animate={{
          scale: interactive ? 0.65 : 1,
          backgroundColor: interactive ? '#632D3B' : '#29252A',
        }}
        className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full"
      />
    </div>
  );
}
