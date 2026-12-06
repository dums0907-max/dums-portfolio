import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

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
  const feedbackRef = useRef({
    visible: false,
    interactive: false,
    pressed: false,
    cursorLabel: null as 'VIEW' | 'COPY' | null,
    externalLink: false,
  });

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
      if (!feedbackRef.current.visible) {
        feedbackRef.current.visible = true;
        setVisible(true);
      }

      const target = event.target as HTMLElement | null;
      const nextInteractive = Boolean(target?.closest(INTERACTIVE_SELECTOR));
      const nextCursorLabel =
        target?.closest('[data-cursor="project"]')
          ? 'VIEW'
          : target?.closest('[data-cursor="copy"]')
            ? 'COPY'
            : null;
      const nextExternalLink = Boolean(
        target?.closest('a[target="_blank"], [data-cursor="external"]'),
      );

      if (feedbackRef.current.interactive !== nextInteractive) {
        feedbackRef.current.interactive = nextInteractive;
        setInteractive(nextInteractive);
      }
      if (feedbackRef.current.cursorLabel !== nextCursorLabel) {
        feedbackRef.current.cursorLabel = nextCursorLabel;
        setCursorLabel(nextCursorLabel);
      }
      if (feedbackRef.current.externalLink !== nextExternalLink) {
        feedbackRef.current.externalLink = nextExternalLink;
        setExternalLink(nextExternalLink);
      }
    };

    const handleDown = () => {
      if (feedbackRef.current.pressed) return;
      feedbackRef.current.pressed = true;
      setPressed(true);
    };
    const handleUp = () => {
      if (!feedbackRef.current.pressed) return;
      feedbackRef.current.pressed = false;
      setPressed(false);
    };
    const handleLeave = () => {
      const feedback = feedbackRef.current;
      if (feedback.visible) {
        feedback.visible = false;
        setVisible(false);
      }
      if (feedback.interactive) {
        feedback.interactive = false;
        setInteractive(false);
      }
      if (feedback.pressed) {
        feedback.pressed = false;
        setPressed(false);
      }
      if (feedback.cursorLabel !== null) {
        feedback.cursorLabel = null;
        setCursorLabel(null);
      }
      if (feedback.externalLink) {
        feedback.externalLink = false;
        setExternalLink(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab' && feedbackRef.current.visible) {
        feedbackRef.current.visible = false;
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
