import { useCallback, useEffect, useRef, useState } from 'react';

interface HoverSoundApi {
  enabled: boolean;
  toggle: () => void;
  playHover: () => void;
  playClick: () => void;
}

export function useHoverSound(reducedMotion: boolean): HoverSoundApi {
  const [enabled, setEnabled] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastTriggerRef = useRef<number>(0);

  const ensureContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const playTone = useCallback(
    (frequency: number, durationSec: number, gainPeak: number) => {
      if (!enabled || reducedMotion) return;
      const nowMs = performance.now();
      if (nowMs - lastTriggerRef.current < 75) return;
      lastTriggerRef.current = nowMs;

      const ctx = audioCtxRef.current;
      if (!ctx || ctx.state !== 'running') return;

      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = ctx.currentTime;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(frequency, t);

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(gainPeak, t + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + durationSec);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t);
        osc.stop(t + durationSec + 0.01);
        osc.onended = () => {
          osc.disconnect();
          gain.disconnect();
        };
      } catch {
        // Ignore audio node errors
      }
    },
    [enabled, reducedMotion],
  );

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      if (next && !reducedMotion) {
        const ctx = ensureContext();
        if (ctx) {
          // Subtle confirmation blip on explicit user enable
          setTimeout(() => {
            try {
              const osc = ctx.createOscillator();
              const gain = ctx.createGain();
              const t = ctx.currentTime;
              osc.type = 'sine';
              osc.frequency.setValueAtTime(520, t);
              gain.gain.setValueAtTime(0.0001, t);
              gain.gain.exponentialRampToValueAtTime(0.02, t + 0.01);
              gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
              osc.connect(gain);
              gain.connect(ctx.destination);
              osc.start(t);
              osc.stop(t + 0.07);
            } catch {
              // Ignore
            }
          }, 0);
        }
      }
      return next;
    });
  }, [ensureContext, reducedMotion]);

  const playHover = useCallback(() => {
    playTone(480, 0.045, 0.012);
  }, [playTone]);

  const playClick = useCallback(() => {
    playTone(620, 0.055, 0.018);
  }, [playTone]);

  useEffect(() => {
    return () => {
      const ctx = audioCtxRef.current;
      audioCtxRef.current = null;
      if (ctx) {
        void ctx.close().catch(() => {});
      }
    };
  }, []);

  return { enabled, toggle, playHover, playClick };
}
