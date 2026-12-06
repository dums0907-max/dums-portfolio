import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';

interface CustomCursorProps {
  reducedMotion: boolean;
}

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, summary, [data-cursor="interactive"]';

export function CustomCursor({ reducedMotion }: CustomCursorProps) {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<'VIEW' | 'COPY' | null>(null);
  const [externalLink, setExternalLink] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const ringX = useSpring(rawX, { stiffness: 360, damping: 32, mass: 0.45 });
  const ringY = useSpring(rawY, { stiffness: 360, damping: 32, mass: 0.45 });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)');
    const sync = () => {
      setEnabled(finePointer.matches && !reducedMotion);
    };
    sync();
    finePointer.addEventListener('change', sync);
    return () => finePointer.removeEventListener('change', sync);
  }, [reducedMotion]);

  useEffect(() => {
    const root = document.documentElement;
    if (!enabled) {
      root.classList.remove('has-custom-cursor');
      return;
    }

    root.classList.add('has-custom-cursor');

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') {
        return;
      }
      rawX.set(event.clientX);
      rawY.set(event.clientY);
      setVisible(true);

      const target = event.target as HTMLElement | null;
      setInteractive(Boolean(target?.closest(INTERACTIVE_SELECTOR)));
      setCursorLabel(
        target?.closest('[data-cursor="project"]')
          ? 'VIEW'
          : target?.closest('[data-cursor="copy"]')
            ? 'COPY'
            : null,
      );
      setExternalLink(Boolean(target?.closest('a[target="_blank"], [data-cursor="external"]')));
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => {
      setVisible(false);
      setInteractive(false);
      setPressed(false);
      setCursorLabel(null);
      setExternalLink(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') {
        setVisible(false);
      }
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave, { passive: true });
    window.addEventListener('blur', handleLeave, { passive: true });
    window.addEventListener('keydown', handleKeyDown, { passive: true });

    return () => {
      root.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('blur', handleLeave);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled || !visible) return null;

  return (
    <div className="custom-cursor-layer" aria-hidden="true">
      <motion.div
        className="custom-cursor-ring"
        style={{ x: ringX, y: ringY }}
        animate={{
          scale: pressed ? 0.84 : interactive ? (cursorLabel ? 1.9 : 1.55) : 1,
          opacity: interactive ? 0.9 : 0.55,
        }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
      >
        {cursorLabel && (
          <span className="custom-cursor-label">{cursorLabel}</span>
        )}
        {externalLink && (
          <span className="custom-cursor-arrow" aria-hidden="true">↗</span>
        )}
      </motion.div>
      <motion.div
        className="custom-cursor-dot"
        style={{ x: rawX, y: rawY }}
        animate={{
          scale: pressed ? 0.75 : interactive ? 0.65 : 1,
        }}
        transition={{ duration: 0.12 }}
      />
    </div>
  );
}
