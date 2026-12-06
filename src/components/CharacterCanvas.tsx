import { createPortal } from 'react-dom';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  dispatchDeviceTilt,
  getDeviceTiltPermissionStatus,
  setDeviceTiltPermissionStatus,
} from '../utils/deviceTilt';

const frameModules = import.meta.glob('/src/assets/character-frames-webp/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const SORTED_FRAME_URLS: string[] = Object.keys(frameModules)
  .sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }),
  )
  .map((key) => frameModules[key]);

// Frame count is discovered from the directory at build time. EXPECTED_FRAME_COUNT
// is used only to validate that the correct sequence is installed.
const TOTAL_FRAMES = SORTED_FRAME_URLS.length;
const EXPECTED_FRAME_COUNT = 168;
const FRAME_COUNT_VALID = TOTAL_FRAMES === EXPECTED_FRAME_COUNT;
const NEUTRAL_FRAME_INDEX = 0;
const SOURCE_WIDTH = 1280;
const SOURCE_HEIGHT = 720;
const SUBJECT_CENTER_X_FRAC = 0.49;
// Vertical position of the face within the drawn frame; origin for pointer angle.
const SUBJECT_CENTER_Y_FRAC = 0.4;
// Pointer dead zone, as a fraction of the drawn character's smaller dimension.
const DEAD_ZONE_FRAC = 0.05;
const FALLBACK_BG_HEX = '#F3E1D3';
const SMOOTHING_RATE = 8;
const SENSOR_FRAME_SMOOTHING_RATE = 14;
const SETTLE_EPSILON = 0.001;
const TARGET_FRAME_EPSILON = 0.35;
const MOBILE_LAYOUT_QUERY =
  '(max-width: 767px), (max-height: 500px) and (orientation: landscape)';
const PORTRAIT_SLOT_LAYOUT_QUERY =
  '(max-width: 900px), (max-height: 500px) and (orientation: landscape)';
const MAX_SENSOR_TILT_DEGREES = 24;
const SENSOR_FILTER_RATE = 18;

type MotionStatus =
  | 'idle'
  | 'needs-permission'
  | 'requesting'
  | 'active'
  | 'denied'
  | 'unavailable'
  | 'reduced';

type PermissionFlow = 'prompt' | 'requesting' | 'granted' | 'denied';
type OrientationEventConstructor = {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

function getOrientationEventConstructor():
  | OrientationEventConstructor
  | null {
  if (typeof window === 'undefined') return null;
  return (
    window as Window & {
      DeviceOrientationEvent?: OrientationEventConstructor;
    }
  ).DeviceOrientationEvent ?? null;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function normalizeDegrees(value: number): number {
  return ((value + 180) % 360 + 360) % 360 - 180;
}

if (!FRAME_COUNT_VALID && typeof console !== 'undefined') {
  console.error(
    `[CharacterCanvas] Expected ${EXPECTED_FRAME_COUNT} frames in /src/assets/character-frames-webp but found ${TOTAL_FRAMES}. ` +
      'Showing the static fallback. Remove stale images from that folder or update EXPECTED_FRAME_COUNT.',
  );
}

/** Wraps any frame position into [0, count). */
function wrapFrame(value: number, count: number): number {
  return ((value % count) + count) % count;
}

/** Signed shortest distance from `current` to `target` on a circular sequence. */
function shortestCircularDelta(
  current: number,
  target: number,
  count: number,
): number {
  const half = count / 2;
  return ((((target - current + half) % count) + count) % count) - half;
}

interface CanvasGeometry {
  cssWidth: number;
  cssHeight: number;
  dpr: number;
  drawX: number;
  drawY: number;
  drawW: number;
  drawH: number;
}

interface CharacterCanvasProps {
  reducedMotion: boolean;
  displayMode?: 'viewport' | 'screen';
  mobilePortraitTarget?: HTMLDivElement | null;
  isHomeActive?: boolean;
  is3dMode?: boolean;
}

function sampleCornerBackgroundColor(
  source: CanvasImageSource,
  width: number,
  height: number,
): string | null {
  try {
    const probe = document.createElement('canvas');
    probe.width = width;
    probe.height = height;
    const ctx = probe.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(source, 0, 0, width, height);

    const points: Array<[number, number]> = [
      [12, 12],
      [24, 18],
      [width - 14, 12],
      [width - 26, 18],
      [12, height - 14],
      [24, height - 20],
      [width - 14, height - 14],
      [width - 26, height - 20],
    ];

    const rList: number[] = [];
    const gList: number[] = [];
    const bList: number[] = [];

    for (const [x, y] of points) {
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      const data = ctx.getImageData(x, y, 1, 1).data;
      rList.push(data[0]);
      gList.push(data[1]);
      bList.push(data[2]);
    }

    if (rList.length < 4) return null;

    const spread = Math.max(
      Math.max(...rList) - Math.min(...rList),
      Math.max(...gList) - Math.min(...gList),
      Math.max(...bList) - Math.min(...bList),
    );
    if (spread > 24) return null;

    const median = (arr: number[]) => {
      const sorted = [...arr].sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      return sorted.length % 2 !== 0
        ? sorted[mid]
        : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
    };

    const r = median(rList);
    const g = median(gList);
    const b = median(bList);

    const toHex = (n: number) => n.toString(16).padStart(2, '0').toUpperCase();
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  } catch {
    return null;
  }
}

function computeGeometry(
  cssWidth: number,
  cssHeight: number,
  dpr: number,
  portraitSlot = false,
): CanvasGeometry {
  const aspect = SOURCE_WIDTH / SOURCE_HEIGHT;
  const isMobile = cssWidth < 768;
  const isTablet = cssWidth >= 768 && cssWidth < 1080;

  let drawH: number;
  let targetCenterX: number;

  if (portraitSlot) {
    drawH = Math.min(cssHeight * 0.96, cssWidth * 0.92);
    targetCenterX = cssWidth * 0.5;
  } else if (isMobile) {
    drawH = Math.min(cssHeight * 0.48, cssWidth * 0.92);
    targetCenterX = cssWidth * 0.54;
  } else if (isTablet) {
    drawH = Math.min(cssHeight * 0.68, cssWidth * 0.78);
    targetCenterX = cssWidth * 0.72;
  } else {
    drawH = Math.min(cssHeight * 0.86, cssWidth * 0.64);
    targetCenterX = cssWidth * 0.74;
  }

  const drawW = drawH * aspect;
  const drawX = targetCenterX - drawW * SUBJECT_CENTER_X_FRAC;
  const minTop = portraitSlot ? 0 : isMobile ? cssHeight * 0.48 : 60;
  const drawY = portraitSlot
    ? (cssHeight - drawH) / 2
    : Math.max(minTop, cssHeight - drawH);

  return {
    cssWidth,
    cssHeight,
    dpr,
    drawX: Math.round(drawX),
    drawY: Math.round(drawY),
    drawW: Math.round(drawW),
    drawH: Math.round(drawH),
  };
}

function buildPriorityOrder(total: number): number[] {
  const order: number[] = [];
  const seen = new Set<number>();
  const add = (idx: number) => {
    if (idx >= 0 && idx < total && !seen.has(idx)) {
      seen.add(idx);
      order.push(idx);
    }
  };

  add(0);
  add(total - 1);
  for (const stride of [16, 8, 4, 2, 1]) {
    for (let i = 0; i < total; i += stride) {
      add(i);
    }
  }
  return order;
}

export function CharacterCanvas({
  reducedMotion,
  displayMode = 'viewport',
  mobilePortraitTarget = null,
  isHomeActive = false,
  is3dMode = false,
}: CharacterCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isMobileLayout, setIsMobileLayout] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia(MOBILE_LAYOUT_QUERY).matches,
  );
  const [isPortraitSlotLayout, setIsPortraitSlotLayout] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia(PORTRAIT_SLOT_LAYOUT_QUERY).matches,
  );
  const [permissionFlow, setPermissionFlow] = useState<PermissionFlow>(() =>
    getDeviceTiltPermissionStatus(),
  );
  const [sensorUnavailable, setSensorUnavailable] = useState(false);
  const [fallbackVisible, setFallbackVisible] = useState(
    TOTAL_FRAMES === 0 || !FRAME_COUNT_VALID,
  );

  const reducedMotionRef = useRef(reducedMotion);
  const isMobileLayoutRef = useRef(isMobileLayout);
  const isPortraitSlotLayoutRef = useRef(isPortraitSlotLayout);
  const isHomeActiveRef = useRef(isHomeActive);
  const is3dModeRef = useRef(is3dMode);
  const mobilePortraitTargetRef = useRef(mobilePortraitTarget);
  const cacheActiveRef = useRef(true);
  const updateMotionFrameRef = useRef<(x: number, y: number) => void>(() => {});
  const returnToNeutralRef = useRef<() => void>(() => {});
  const startOrientationRef = useRef<(() => void) | null>(null);
  const permissionRequestAttemptedRef = useRef(false);
  const orientationConstructor = getOrientationEventConstructor();
  const requestPermission = orientationConstructor?.requestPermission;

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useLayoutEffect(() => {
    isMobileLayoutRef.current = isMobileLayout;
    isPortraitSlotLayoutRef.current = isPortraitSlotLayout;
    isHomeActiveRef.current = isHomeActive;
    is3dModeRef.current = is3dMode;
    mobilePortraitTargetRef.current = mobilePortraitTarget;
  }, [
    isMobileLayout,
    isPortraitSlotLayout,
    isHomeActive,
    is3dMode,
    mobilePortraitTarget,
  ]);

  const shouldTrackDeviceMotion =
    isMobileLayout && displayMode === 'screen';

  useEffect(() => {
    const query = window.matchMedia(MOBILE_LAYOUT_QUERY);
    const updateLayout = (event: MediaQueryListEvent) => {
      setIsMobileLayout(event.matches);
    };

    query.addEventListener('change', updateLayout);
    return () => query.removeEventListener('change', updateLayout);
  }, []);

  useEffect(() => {
    const query = window.matchMedia(PORTRAIT_SLOT_LAYOUT_QUERY);
    const updateLayout = (event: MediaQueryListEvent) => {
      setIsPortraitSlotLayout(event.matches);
    };

    query.addEventListener('change', updateLayout);
    return () => query.removeEventListener('change', updateLayout);
  }, []);

  const bgHexRef = useRef<string>(FALLBACK_BG_HEX);
  const bgSampledRef = useRef<boolean>(false);

  // Cached decoded HTMLImageElements (no duplicate Image instances or ImageBitmap copies)
  const imagesRef = useRef<Array<HTMLImageElement | null>>(
    new Array<HTMLImageElement | null>(TOTAL_FRAMES).fill(null),
  );
  const decodedFlagsRef = useRef<boolean[]>(
    new Array<boolean>(TOTAL_FRAMES).fill(false),
  );
  const failedFlagsRef = useRef<boolean[]>(
    new Array<boolean>(TOTAL_FRAMES).fill(false),
  );
  const inFlightRef = useRef<Map<number, Promise<HTMLImageElement | null>>>(
    new Map(),
  );
  const loadProgressRef = useRef<{ loaded: number; total: number }>({
    loaded: 0,
    total: TOTAL_FRAMES,
  });

  const geometryRef = useRef<CanvasGeometry>(
    computeGeometry(
      typeof window !== 'undefined' ? window.innerWidth : 1440,
      typeof window !== 'undefined' ? window.innerHeight : 900,
      typeof window !== 'undefined'
        ? Math.min(window.devicePixelRatio || 1, 1.5)
        : 1,
    ),
  );

  // Required animation refs (kept out of React state to prevent re-renders)
  const targetFrame = useRef<number>(NEUTRAL_FRAME_INDEX);
  const currentFrame = useRef<number>(NEUTRAL_FRAME_INDEX);
  const motionSmoothingRateRef = useRef(SMOOTHING_RATE);
  const lastDrawnFrameRef = useRef<number>(-1);
  const rafIdRef = useRef<number | null>(null);
  const lastTickTimeRef = useRef<number>(0);

  useEffect(() => {
    const inFlight = inFlightRef.current;
    const images = imagesRef.current;
    const decodedFlags = decodedFlagsRef.current;
    const failedFlags = failedFlagsRef.current;
    cacheActiveRef.current = true;
    return () => {
      cacheActiveRef.current = false;
      inFlight.clear();
      images.fill(null);
      decodedFlags.fill(false);
      failedFlags.fill(false);
    };
  }, []);

  useEffect(() => {
    if (TOTAL_FRAMES === 0 || !FRAME_COUNT_VALID) {
      return;
    }

    // Per-effect flag so async work from a disposed run (e.g. React StrictMode
    // double-invoke) can never write into the next run's caches.
    let disposed = false;
    let sizeErrorLogged = false;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const images = imagesRef.current;
    const decodedFlags = decodedFlagsRef.current;
    const failedFlags = failedFlagsRef.current;
    const inFlight = inFlightRef.current;

    // Each decoded 1280x720 frame is ~3.5 MiB of RGBA, so keep a small rolling cache.
    const deviceMemory =
      typeof navigator !== 'undefined'
        ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory
        : undefined;
    const coarsePointer =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;
    const isConstrained =
      coarsePointer || (typeof deviceMemory === 'number' && deviceMemory <= 4);
    const maxConcurrentLoads = isConstrained ? 2 : 4;
    const maxCachedFrames = isConstrained
      ? Math.min(20, TOTAL_FRAMES)
      : Math.min(32, TOTAL_FRAMES);

    // With a bounded cache, only queue what fits; the rest streams in around the pointer.
    const priorityQueue = buildPriorityOrder(TOTAL_FRAMES).slice(
      0,
      maxCachedFrames,
    );
    const queuedSet = new Set<number>(priorityQueue);
    let activeLoads = 0;

    const findNearestDecoded = (preferredIndex: number): number | null => {
      if (decodedFlags[preferredIndex] && images[preferredIndex]) {
        return preferredIndex;
      }
      for (let offset = 1; offset <= TOTAL_FRAMES / 2; offset++) {
        const right = wrapFrame(preferredIndex + offset, TOTAL_FRAMES);
        if (decodedFlags[right] && images[right]) {
          return right;
        }
        const left = wrapFrame(preferredIndex - offset, TOTAL_FRAMES);
        if (decodedFlags[left] && images[left]) {
          return left;
        }
      }
      return null;
    };

    const drawBlendedFrames = (framePosition: number, force = false) => {
      const clampedPos = wrapFrame(framePosition, TOTAL_FRAMES);
      if (
        !force &&
        lastDrawnFrameRef.current >= 0 &&
        Math.abs(
          shortestCircularDelta(
            lastDrawnFrameRef.current,
            clampedPos,
            TOTAL_FRAMES,
          ),
        ) < 0.0005
      ) {
        return;
      }

      const frameA = Math.floor(clampedPos) % TOTAL_FRAMES;
      // Wraps from the last frame back to the first so the loop has no hard cut.
      const frameB = (frameA + 1) % TOTAL_FRAMES;
      const blend = clampedPos - Math.floor(clampedPos);

      const resolvedA = findNearestDecoded(frameA);
      if (resolvedA === null) return;
      const imgA = images[resolvedA];
      if (!imgA) return;

      const imgB =
        frameB !== frameA && decodedFlags[frameB] ? images[frameB] : null;

      if (!bgSampledRef.current) {
        bgSampledRef.current = true;
        const sampled = sampleCornerBackgroundColor(
          imgA,
          imgA.naturalWidth || SOURCE_WIDTH,
          imgA.naturalHeight || SOURCE_HEIGHT,
        );
        if (sampled) {
          bgHexRef.current = sampled;
          document.documentElement.style.setProperty('--bg-canvas', sampled);
        }
      }

      const geom = geometryRef.current;

      ctx.save();
      ctx.setTransform(geom.dpr, 0, 0, geom.dpr, 0, 0);
      ctx.globalAlpha = 1;
      ctx.fillStyle = bgHexRef.current;
      ctx.fillRect(0, 0, geom.cssWidth, geom.cssHeight);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      if (imgB && resolvedA === frameA && blend > 0.001) {
        // Composite frameA opaque first then frameB at `blend` for exact linear interpolation without background bleed
        ctx.globalAlpha = 1;
        ctx.drawImage(imgA, geom.drawX, geom.drawY, geom.drawW, geom.drawH);
        ctx.globalAlpha = blend;
        ctx.drawImage(imgB, geom.drawX, geom.drawY, geom.drawW, geom.drawH);
        ctx.globalAlpha = 1;
      } else {
        ctx.globalAlpha = 1;
        ctx.drawImage(imgA, geom.drawX, geom.drawY, geom.drawW, geom.drawH);
      }

      ctx.restore();
      lastDrawnFrameRef.current = clampedPos;
    };

    const decodeFrame = (index: number): Promise<HTMLImageElement | null> => {
      const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, index));
      if (decodedFlags[clamped] && images[clamped]) {
        return Promise.resolve(images[clamped]);
      }
      if (failedFlags[clamped]) {
        return Promise.resolve(null);
      }
      const existing = inFlight.get(clamped);
      if (existing) {
        return existing;
      }

      const frameUrl = SORTED_FRAME_URLS[clamped];
      const promise = (async (): Promise<HTMLImageElement | null> => {
        try {
          let img = images[clamped];
          if (!img) {
            img = new Image();
            img.decoding = 'async';
            img.src = frameUrl;
            images[clamped] = img;
          }
          await img.decode();
          if (!cacheActiveRef.current) return null;

          if (
            img.naturalWidth !== SOURCE_WIDTH ||
            img.naturalHeight !== SOURCE_HEIGHT
          ) {
            if (!sizeErrorLogged) {
              sizeErrorLogged = true;
              console.error(
                `[CharacterCanvas] Frame ${clamped + 1} is ${img.naturalWidth}x${img.naturalHeight}, expected ${SOURCE_WIDTH}x${SOURCE_HEIGHT}. Skipping invalid frames.`,
              );
            }
            failedFlags[clamped] = true;
            images[clamped] = null;
            return null;
          }

          decodedFlags[clamped] = true;
          loadProgressRef.current.loaded += 1;

          if (maxCachedFrames < TOTAL_FRAMES) {
            let cachedCount = 0;
            for (let i = 0; i < TOTAL_FRAMES; i++) {
              if (decodedFlags[i]) cachedCount += 1;
            }
            if (cachedCount > maxCachedFrames) {
              const focus = wrapFrame(targetFrame.current, TOTAL_FRAMES);
              const shownA = Math.floor(
                wrapFrame(currentFrame.current, TOTAL_FRAMES),
              );
              const shownB = (shownA + 1) % TOTAL_FRAMES;
              let farthestIdx = -1;
              let farthestDist = -1;
              for (let i = 0; i < TOTAL_FRAMES; i++) {
                if (
                  !decodedFlags[i] ||
                  i === clamped ||
                  i === NEUTRAL_FRAME_INDEX ||
                  i === shownA ||
                  i === shownB
                ) {
                  continue;
                }
                // Circular distance: frame 167 is adjacent to frame 0.
                const dist = Math.abs(shortestCircularDelta(focus, i, TOTAL_FRAMES));
                if (dist > farthestDist) {
                  farthestDist = dist;
                  farthestIdx = i;
                }
              }
              if (farthestIdx !== -1) {
                decodedFlags[farthestIdx] = false;
                images[farthestIdx] = null;
              }
            }
          }

          return img;
        } catch {
          if (!cacheActiveRef.current) return null;
          failedFlags[clamped] = true;
          images[clamped] = null;
          return null;
        }
      })();

      inFlight.set(clamped, promise);
      void promise.then(() => {
        if (inFlight.get(clamped) === promise) {
          inFlight.delete(clamped);
        }
      });
      return promise;
    };

    const pumpPreloadQueue = () => {
      if (disposed) return;
      while (activeLoads < maxConcurrentLoads && priorityQueue.length > 0) {
        const nextIndex = priorityQueue.shift()!;
        queuedSet.delete(nextIndex);
        if (decodedFlags[nextIndex] || failedFlags[nextIndex]) {
          continue;
        }
        activeLoads += 1;
        void decodeFrame(nextIndex).then((decoded) => {
          activeLoads -= 1;
          if (disposed) return;
          if (decoded) {
            const cur = wrapFrame(currentFrame.current, TOTAL_FRAMES);
            const fA = Math.floor(cur) % TOTAL_FRAMES;
            const fB = (fA + 1) % TOTAL_FRAMES;
            if (nextIndex === fA || nextIndex === fB) {
              drawBlendedFrames(cur, true);
            }
          }
          pumpPreloadQueue();
        });
      }
    };

    const prioritizeAround = (centerFrame: number) => {
      const base = Math.round(wrapFrame(centerFrame, TOTAL_FRAMES));
      const nearby = [base, base - 1, base + 1, base - 2, base + 2].map((n) =>
        wrapFrame(n, TOTAL_FRAMES),
      );
      for (let i = nearby.length - 1; i >= 0; i--) {
        const idx = nearby[i];
        if (
          !decodedFlags[idx] &&
          !failedFlags[idx] &&
          !inFlight.has(idx)
        ) {
          if (queuedSet.has(idx)) {
            const pos = priorityQueue.indexOf(idx);
            if (pos > 0) {
              priorityQueue.splice(pos, 1);
              priorityQueue.unshift(idx);
            }
          } else {
            queuedSet.add(idx);
            priorityQueue.unshift(idx);
          }
        }
      }
      pumpPreloadQueue();
    };

    const syncCanvasSize = () => {
      const container = displayMode === 'screen' ? canvas.parentElement : null;
      const cssWidth = container?.clientWidth || window.innerWidth;
      const cssHeight = container?.clientHeight || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const isPortraitSlot =
        displayMode === 'screen' &&
        isPortraitSlotLayoutRef.current &&
        isHomeActiveRef.current &&
        canvas.parentElement === mobilePortraitTargetRef.current;
      const next = computeGeometry(cssWidth, cssHeight, dpr, isPortraitSlot);
      geometryRef.current = next;

      const pixelWidth = Math.round(cssWidth * dpr);
      const pixelHeight = Math.round(cssHeight * dpr);
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      canvas.style.width = displayMode === 'screen' ? '100%' : `${cssWidth}px`;
      canvas.style.height = displayMode === 'screen' ? '100%' : `${cssHeight}px`;

      drawBlendedFrames(currentFrame.current, true);
    };

    const stopLoop = () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      lastTickTimeRef.current = 0;
    };

    const tick = (now: number) => {
      if (disposed) return;

      const deltaTime = lastTickTimeRef.current
        ? Math.min(0.05, (now - lastTickTimeRef.current) / 1000)
        : 0.016;
      lastTickTimeRef.current = now;

      const isReduced = reducedMotionRef.current;
      const target = wrapFrame(
        isReduced ? Math.round(targetFrame.current) : targetFrame.current,
        TOTAL_FRAMES,
      );

      if (isReduced) {
        currentFrame.current = target;
      } else {
        // Time-based smoothing along the shortest path around the circular sequence.
        const alpha =
          1 - Math.exp(-motionSmoothingRateRef.current * deltaTime);
        const delta = shortestCircularDelta(
          currentFrame.current,
          target,
          TOTAL_FRAMES,
        );
        currentFrame.current = wrapFrame(
          currentFrame.current + delta * alpha,
          TOTAL_FRAMES,
        );
      }

      if (
        Math.abs(
          shortestCircularDelta(currentFrame.current, target, TOTAL_FRAMES),
        ) < SETTLE_EPSILON
      ) {
        currentFrame.current = target;
      }

      drawBlendedFrames(currentFrame.current);

      if (currentFrame.current === target) {
        stopLoop();
        return;
      }

      rafIdRef.current = requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (rafIdRef.current === null) {
        rafIdRef.current = requestAnimationFrame(tick);
      }
    };

    const returnToNeutral = () => {
      motionSmoothingRateRef.current = isMobileLayoutRef.current
        ? SENSOR_FRAME_SMOOTHING_RATE
        : SMOOTHING_RATE;
      if (targetFrame.current === NEUTRAL_FRAME_INDEX) return;
      targetFrame.current = NEUTRAL_FRAME_INDEX;
      ensureLoop();
    };
    returnToNeutralRef.current = returnToNeutral;

    updateMotionFrameRef.current = (x, y) => {
      if (reducedMotionRef.current) return;
      motionSmoothingRateRef.current = SENSOR_FRAME_SMOOTHING_RATE;
      const magnitude = Math.hypot(x, y);
      if (magnitude < 0.12) {
        returnToNeutral();
        return;
      }

      let angle = Math.atan2(y, x);
      if (angle < 0) angle += Math.PI * 2;
      const nextTarget = wrapFrame(
        (angle / (Math.PI * 2)) * TOTAL_FRAMES,
        TOTAL_FRAMES,
      );
      if (
        Math.abs(
          shortestCircularDelta(
            targetFrame.current,
            nextTarget,
            TOTAL_FRAMES,
          ),
        ) < TARGET_FRAME_EPSILON
      ) {
        return;
      }
      targetFrame.current = nextTarget;
      prioritizeAround(nextTarget);
      ensureLoop();
    };

    // Angle of the pointer around the character's face selects a position on the
    // circular sequence: right = 0, up = 1/4, left = 1/2, down = 3/4 of the loop.
    const updateTargetFromPointer = (clientX: number, clientY: number) => {
      if (reducedMotionRef.current || isMobileLayoutRef.current) return;
      motionSmoothingRateRef.current = SMOOTHING_RATE;

      const geom = geometryRef.current;
      const rect = canvas.getBoundingClientRect();
      const centerX = rect.left + geom.drawX + geom.drawW * SUBJECT_CENTER_X_FRAC;
      const centerY = rect.top + geom.drawY + geom.drawH * SUBJECT_CENTER_Y_FRAC;
      const dx = clientX - centerX; // positive = right
      const dy = centerY - clientY; // positive = up
      const radius = Math.hypot(dx, dy);
      const deadZone = Math.min(geom.drawW, geom.drawH) * DEAD_ZONE_FRAC;

      // Hold the last direction near the face center to avoid tiny movement flips.
      if (radius < deadZone) return;

      let angle = Math.atan2(dy, dx);
      if (angle < 0) angle += Math.PI * 2;
      const nextTarget = wrapFrame(
        (angle / (Math.PI * 2)) * TOTAL_FRAMES,
        TOTAL_FRAMES,
      );
      if (
        Math.abs(
          shortestCircularDelta(
            targetFrame.current,
            nextTarget,
            TOTAL_FRAMES,
          ),
        ) < TARGET_FRAME_EPSILON
      ) {
        return;
      }
      targetFrame.current = nextTarget;
      prioritizeAround(nextTarget);
      ensureLoop();
    };

    let pointerFrameId: number | null = null;
    let latestPointer: { x: number; y: number } | null = null;

    // Coalesce high-frequency pointer events so layout reads and frame prioritizing
    // happen at most once per display frame.
    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || isMobileLayoutRef.current) return;
      latestPointer = { x: event.clientX, y: event.clientY };
      if (pointerFrameId !== null) return;
      pointerFrameId = window.requestAnimationFrame(() => {
        pointerFrameId = null;
        if (latestPointer) {
          updateTargetFromPointer(latestPointer.x, latestPointer.y);
        }
      });
    };

    const handlePointerReset = returnToNeutral;

    syncCanvasSize();

    // Decode and display frame 0 immediately, then preload remaining frames cleanly
    void decodeFrame(NEUTRAL_FRAME_INDEX).then((firstImg) => {
      if (disposed) return;
      if (!firstImg) {
        console.error(
          '[CharacterCanvas] The first frame failed to load or has the wrong size. Showing the static fallback.',
        );
        stopLoop();
        setFallbackVisible(true);
        return;
      }
      drawBlendedFrames(currentFrame.current, true);
      pumpPreloadQueue();
    });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncCanvasSize())
        : null;
    resizeObserver?.observe(
      displayMode === 'screen' && canvas.parentElement
        ? canvas.parentElement
        : document.documentElement,
    );
    window.addEventListener('resize', syncCanvasSize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerMove, { passive: true });

    let easterEggTimer: number | null = null;
    const handleEasterEgg = () => {
      motionSmoothingRateRef.current = SMOOTHING_RATE;
      targetFrame.current = 94;
      prioritizeAround(94);
      ensureLoop();
      if (easterEggTimer !== null) window.clearTimeout(easterEggTimer);
      easterEggTimer = window.setTimeout(handlePointerReset, 1600);
    };
    window.addEventListener('jd-easter-egg', handleEasterEgg);

    return () => {
      disposed = true;
      stopLoop();
      if (pointerFrameId !== null) {
        window.cancelAnimationFrame(pointerFrameId);
      }
      if (easterEggTimer !== null) window.clearTimeout(easterEggTimer);
      resizeObserver?.disconnect();
      updateMotionFrameRef.current = () => {};
      returnToNeutralRef.current = () => {};
      window.removeEventListener('resize', syncCanvasSize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerMove);
      window.removeEventListener('jd-easter-egg', handleEasterEgg);

      // Release decoded images and bookkeeping so nothing outlives the component.
      priorityQueue.length = 0;
      queuedSet.clear();
    };
  }, [
    displayMode,
    isMobileLayout,
    isPortraitSlotLayout,
    isHomeActive,
    mobilePortraitTarget,
  ]);

  useEffect(() => {
    if (!shouldTrackDeviceMotion) {
      return;
    }
    if (reducedMotion) {
      return;
    }

    if (
      !orientationConstructor ||
      (typeof window !== 'undefined' && !window.isSecureContext)
    ) {
      return;
    }

    let baseline: { beta: number; gamma: number } | null = null;
    let latest: { beta: number; gamma: number } | null = null;
    let sensorFrameId: number | null = null;
    let sensorTimeoutId: number | null = null;
    let sensorEventReceived = false;
    let lastFilterTime = 0;
    let filteredX = 0;
    let filteredY = 0;
    let listening = false;

    const clearSensorTimeout = () => {
      if (sensorTimeoutId !== null) {
        window.clearTimeout(sensorTimeoutId);
        sensorTimeoutId = null;
      }
    };

    const startSensorTimeout = () => {
      clearSensorTimeout();
      if (!listening || document.hidden) return;
      sensorTimeoutId = window.setTimeout(() => {
        sensorTimeoutId = null;
        if (!sensorEventReceived) setSensorUnavailable(true);
      }, 1800);
    };

    const resetCalibration = () => {
      baseline = null;
      latest = null;
      lastFilterTime = 0;
      filteredX = 0;
      filteredY = 0;
      sensorEventReceived = false;
      setSensorUnavailable(false);
      if (sensorFrameId !== null) {
        window.cancelAnimationFrame(sensorFrameId);
        sensorFrameId = null;
      }
      returnToNeutralRef.current();
      if (is3dModeRef.current && displayMode === 'screen') {
        dispatchDeviceTilt({ x: 0, y: 0 });
      }
      startSensorTimeout();
    };

    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (
        document.hidden ||
        !isMobileLayoutRef.current ||
        event.beta === null ||
        event.gamma === null ||
        !Number.isFinite(event.beta) ||
        !Number.isFinite(event.gamma)
      ) {
        return;
      }

      if (!sensorEventReceived) {
        sensorEventReceived = true;
        setSensorUnavailable(false);
        clearSensorTimeout();
      }
      latest = { beta: event.beta, gamma: event.gamma };
      if (sensorFrameId !== null) return;
      sensorFrameId = window.requestAnimationFrame((timestamp) => {
        sensorFrameId = null;
        if (!latest || document.hidden) return;

        if (!baseline) {
          baseline = latest;
          return;
        }

        const betaDelta = normalizeDegrees(latest.beta - baseline.beta);
        const gammaDelta = normalizeDegrees(latest.gamma - baseline.gamma);
        const legacyScreenAngle = (
          window as Window & { orientation?: number }
        ).orientation;
        const screenAngle =
          window.screen.orientation?.angle ??
          legacyScreenAngle ??
          (window.innerWidth > window.innerHeight ? 90 : 0);
        const angle = (normalizeDegrees(screenAngle) * Math.PI) / 180;
        const portraitX = gammaDelta;
        const portraitY = -betaDelta;
        const screenX =
          portraitX * Math.cos(angle) - portraitY * Math.sin(angle);
        const screenY =
          portraitX * Math.sin(angle) + portraitY * Math.cos(angle);
        const deadZone = 1.5;
        const normalizedX =
          Math.abs(screenX) < deadZone
            ? 0
            : clamp(screenX / MAX_SENSOR_TILT_DEGREES, -1, 1);
        const normalizedY =
          Math.abs(screenY) < deadZone
            ? 0
            : clamp(screenY / MAX_SENSOR_TILT_DEGREES, -1, 1);

        const deltaTime = lastFilterTime
          ? Math.min(0.1, (timestamp - lastFilterTime) / 1000)
          : 1 / 60;
        lastFilterTime = timestamp;
        const alpha = 1 - Math.exp(-SENSOR_FILTER_RATE * deltaTime);
        filteredX += (normalizedX - filteredX) * alpha;
        filteredY += (normalizedY - filteredY) * alpha;
        updateMotionFrameRef.current(filteredX, filteredY);
        if (is3dModeRef.current && displayMode === 'screen') {
          dispatchDeviceTilt({ x: filteredX, y: filteredY });
        }
      });
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        clearSensorTimeout();
        baseline = null;
        latest = null;
        sensorEventReceived = false;
        if (sensorFrameId !== null) {
          window.cancelAnimationFrame(sensorFrameId);
          sensorFrameId = null;
        }
      } else {
        resetCalibration();
      }
    };

    const handleOrientationChange = () => {
      resetCalibration();
    };

    const startListening = () => {
      if (listening) return;
      listening = true;
      resetCalibration();
      window.addEventListener('deviceorientation', handleOrientation, {
        passive: true,
      });
      document.addEventListener('visibilitychange', handleVisibilityChange);
      window.addEventListener('orientationchange', handleOrientationChange, {
        passive: true,
      });
      window.screen.orientation?.addEventListener(
        'change',
        handleOrientationChange,
      );
    };

    const stopListening = () => {
      clearSensorTimeout();
      if (sensorFrameId !== null) {
        window.cancelAnimationFrame(sensorFrameId);
        sensorFrameId = null;
      }
      if (listening) {
        listening = false;
        window.removeEventListener('deviceorientation', handleOrientation);
        document.removeEventListener(
          'visibilitychange',
          handleVisibilityChange,
        );
        window.removeEventListener(
          'orientationchange',
          handleOrientationChange,
        );
        window.screen.orientation?.removeEventListener(
          'change',
          handleOrientationChange,
        );
      }
      baseline = null;
      latest = null;
      returnToNeutralRef.current();
    };

    startOrientationRef.current = startListening;
    if (requestPermission && permissionFlow !== 'granted') return stopListening;
    startListening();

    return () => {
      stopListening();
      startOrientationRef.current = null;
    };
  }, [
    shouldTrackDeviceMotion,
    displayMode,
    orientationConstructor,
    permissionFlow,
    reducedMotion,
    requestPermission,
  ]);

  const requestMotionPermission = useCallback(async () => {
    if (
      !requestPermission ||
      !orientationConstructor ||
      permissionFlow !== 'prompt' ||
      permissionRequestAttemptedRef.current
    ) {
      return;
    }

    permissionRequestAttemptedRef.current = true;
    setPermissionFlow('requesting');
    let permission: 'granted' | 'denied';
    try {
      permission = await requestPermission.call(
        orientationConstructor,
      );
    } catch (error) {
      console.warn(
        '[CharacterCanvas] Device orientation permission request failed.',
        error,
      );
      setDeviceTiltPermissionStatus('denied');
      setPermissionFlow('denied');
      return;
    }

    if (permission !== 'granted') {
      setDeviceTiltPermissionStatus('denied');
      setPermissionFlow('denied');
      return;
    }

    setDeviceTiltPermissionStatus('granted');
    setPermissionFlow('granted');
    startOrientationRef.current?.();
  }, [orientationConstructor, permissionFlow, requestPermission]);

  useEffect(() => {
    if (
      !shouldTrackDeviceMotion ||
      reducedMotion ||
      !requestPermission ||
      permissionFlow !== 'prompt'
    ) {
      return;
    }

    const requestFromGesture = (event: Event) => {
      if (!event.isTrusted) return;
      if (
        event instanceof KeyboardEvent &&
        event.key !== 'Enter' &&
        event.key !== ' '
      ) {
        return;
      }
      void requestMotionPermission();
    };

    window.addEventListener('click', requestFromGesture, true);
    window.addEventListener('keydown', requestFromGesture, true);
    return () => {
      window.removeEventListener('click', requestFromGesture, true);
      window.removeEventListener('keydown', requestFromGesture, true);
    };
  }, [
    shouldTrackDeviceMotion,
    reducedMotion,
    requestPermission,
    permissionFlow,
    requestMotionPermission,
  ]);

  const effectiveMotionStatus: MotionStatus =
    !shouldTrackDeviceMotion
      ? 'idle'
      : reducedMotion
        ? 'reduced'
        : !orientationConstructor ||
            (typeof window !== 'undefined' && !window.isSecureContext)
          ? 'unavailable'
          : requestPermission && permissionFlow !== 'granted'
            ? permissionFlow === 'prompt'
              ? 'needs-permission'
              : permissionFlow
            : sensorUnavailable
              ? 'unavailable'
              : 'active';

  const canvasContent = fallbackVisible ? (
    <div
      className={`character-canvas-fallback${displayMode === 'screen' ? ' character-canvas--screen' : ''}`}
      aria-hidden="true"
      style={{ backgroundColor: FALLBACK_BG_HEX }}
    />
  ) : (
    <canvas
      ref={canvasRef}
      className={`character-canvas${displayMode === 'screen' ? ' character-canvas--screen' : ''}`}
      aria-hidden="true"
    />
  );

  const screenMotionStatus =
    is3dMode &&
    displayMode === 'screen' &&
    isMobileLayout &&
    (effectiveMotionStatus === 'requesting' ||
      effectiveMotionStatus === 'denied' ||
      effectiveMotionStatus === 'unavailable') ? (
      <div className="character-motion-status--screen">
        {effectiveMotionStatus === 'requesting' && (
          <span role="status">Requesting motion access…</span>
        )}
        {(effectiveMotionStatus === 'denied' ||
          effectiveMotionStatus === 'unavailable') && (
          <span role="status">Motion tracking unavailable</span>
        )}
      </div>
    ) : null;

  if (
    isPortraitSlotLayout &&
    isHomeActive &&
    mobilePortraitTarget &&
    displayMode === 'screen'
  ) {
    return (
      <>
        {createPortal(
          <>
            {canvasContent}
            {!is3dMode &&
              effectiveMotionStatus === 'requesting' && (
                <span className="home-motion-status" role="status">
                  Requesting motion access…
                </span>
              )}
            {!is3dMode &&
              effectiveMotionStatus === 'denied' && (
                <span className="home-motion-status" role="status">
                  Motion access unavailable
                </span>
              )}
          </>,
          mobilePortraitTarget,
        )}
        {screenMotionStatus}
      </>
    );
  }

  return (
    <>
      {canvasContent}
      {screenMotionStatus}
    </>
  );
}
