export type PoseSegmentId =
  | 'left-to-upleft'
  | 'up'
  | 'upright-to-right'
  | 'downright-to-down'
  | 'lowright-to-right';

export interface CharacterPose {
  /** Zero-based index into naturally sorted 0..143 frames */
  frameIndex: number;
  /** Normalized horizontal gaze/head direction (-1 = screen left, +1 = screen right) */
  x: number;
  /** Normalized vertical gaze/head direction (-1 = screen up, +1 = screen down) */
  y: number;
  /** Contiguous verified segment identifier */
  segmentId: PoseSegmentId;
  /** Short visual description verified from contact sheets */
  label: string;
}

/**
 * Resting idle/pointer-leave frame.
 * Frame 000 (ezgif-frame-001.png): upright head, warm expression, eyes looking
 * gently left toward the hero typography column on the left side of the viewport.
 */
export const NEUTRAL_POSE_FRAME = 0;

/**
 * Visually verified 2D pose map derived from inspecting all 144 frames
 * (ezgif-frame-001.png through ezgif-frame-144.png).
 *
 * Directional coverage notes:
 * - Supported: Left, Up-Left, Up, Up-Right, Right (both profile and 3/4), Down-Right, Down.
 * - Not present in supplied sequence: true straight-ahead (0, 0) and Down-Left (x < 0, y > 0).
 *   Pointers in unsupported regions map to the closest real pose (e.g. Left or Down).
 */
export const CHARACTER_POSE_MAP: readonly CharacterPose[] = [
  // Segment 1: Left -> Up-Left (frames 0..18)
  { frameIndex: 0, x: -0.78, y: 0.02, segmentId: 'left-to-upleft', label: 'Left warm neutral' },
  { frameIndex: 2, x: -0.75, y: -0.06, segmentId: 'left-to-upleft', label: 'Left slight lift' },
  { frameIndex: 4, x: -0.70, y: -0.18, segmentId: 'left-to-upleft', label: 'Left rising gaze' },
  { frameIndex: 6, x: -0.62, y: -0.32, segmentId: 'left-to-upleft', label: 'Gentle up-left' },
  { frameIndex: 9, x: -0.52, y: -0.50, segmentId: 'left-to-upleft', label: 'Mid up-left' },
  { frameIndex: 12, x: -0.42, y: -0.68, segmentId: 'left-to-upleft', label: 'High up-left' },
  { frameIndex: 15, x: -0.30, y: -0.80, segmentId: 'left-to-upleft', label: 'Upper left-center' },
  { frameIndex: 18, x: -0.18, y: -0.88, segmentId: 'left-to-upleft', label: 'High up-left edge' },

  // Segment 2: Straight Up (frames 21..37)
  { frameIndex: 21, x: -0.08, y: -0.94, segmentId: 'up', label: 'Up slightly left' },
  { frameIndex: 24, x: 0.0, y: -0.96, segmentId: 'up', label: 'Looking straight up' },
  { frameIndex: 28, x: 0.03, y: -0.96, segmentId: 'up', label: 'Up center' },
  { frameIndex: 33, x: 0.08, y: -0.94, segmentId: 'up', label: 'Up slightly right' },
  { frameIndex: 37, x: 0.16, y: -0.90, segmentId: 'up', label: 'Up turning right' },

  // Segment 3: Up-Right -> Right (frames 40..57)
  { frameIndex: 40, x: 0.28, y: -0.84, segmentId: 'upright-to-right', label: 'High up-right' },
  { frameIndex: 44, x: 0.48, y: -0.72, segmentId: 'upright-to-right', label: 'Mid up-right' },
  { frameIndex: 47, x: 0.68, y: -0.56, segmentId: 'upright-to-right', label: 'Wide up-right' },
  { frameIndex: 50, x: 0.84, y: -0.34, segmentId: 'upright-to-right', label: 'Right-upper turn' },
  { frameIndex: 52, x: 0.90, y: -0.14, segmentId: 'upright-to-right', label: 'Far right' },
  { frameIndex: 55, x: 0.94, y: 0.0, segmentId: 'upright-to-right', label: 'Full profile right' },
  { frameIndex: 57, x: 0.90, y: 0.14, segmentId: 'upright-to-right', label: 'Right slight lower' },

  // Segment 4: Down-Right -> Down (frames 59..83)
  { frameIndex: 59, x: 0.76, y: 0.34, segmentId: 'downright-to-down', label: 'Wide down-right' },
  { frameIndex: 62, x: 0.56, y: 0.54, segmentId: 'downright-to-down', label: 'Mid down-right' },
  { frameIndex: 65, x: 0.34, y: 0.74, segmentId: 'downright-to-down', label: 'Lower down-right' },
  { frameIndex: 68, x: 0.14, y: 0.88, segmentId: 'downright-to-down', label: 'Down slightly right' },
  { frameIndex: 72, x: 0.0, y: 0.94, segmentId: 'downright-to-down', label: 'Looking down' },
  { frameIndex: 78, x: -0.06, y: 0.94, segmentId: 'downright-to-down', label: 'Looking down steady' },
  { frameIndex: 82, x: 0.04, y: 0.88, segmentId: 'downright-to-down', label: 'Down lifting slightly' },

  // Segment 5: Low-Right -> Gentle Right (frames 84..143)
  { frameIndex: 85, x: 0.28, y: 0.64, segmentId: 'lowright-to-right', label: 'Glancing lower-right' },
  { frameIndex: 87, x: 0.44, y: 0.40, segmentId: 'lowright-to-right', label: 'Rising toward right' },
  { frameIndex: 89, x: 0.60, y: 0.20, segmentId: 'lowright-to-right', label: 'Gentle down-right' },
  { frameIndex: 94, x: 0.78, y: 0.06, segmentId: 'lowright-to-right', label: '3/4 right smile' },
  { frameIndex: 102, x: 0.72, y: 0.02, segmentId: 'lowright-to-right', label: 'Right balanced' },
  { frameIndex: 114, x: 0.62, y: 0.0, segmentId: 'lowright-to-right', label: 'Gentle right' },
  { frameIndex: 130, x: 0.52, y: 0.0, segmentId: 'lowright-to-right', label: 'Soft right resting' },
];

/**
 * Adjacent segments that can safely step numerically through intermediate frames
 * without crossing unrelated gaze directions.
 */
const COMPATIBLE_ADJACENT_SEGMENTS: Record<PoseSegmentId, readonly PoseSegmentId[]> = {
  'left-to-upleft': ['left-to-upleft', 'up'],
  up: ['left-to-upleft', 'up', 'upright-to-right'],
  'upright-to-right': ['up', 'upright-to-right', 'downright-to-down'],
  'downright-to-down': ['upright-to-right', 'downright-to-down', 'lowright-to-right'],
  'lowright-to-right': ['downright-to-down', 'lowright-to-right'],
};

export function findPoseByFrameIndex(frameIndex: number): CharacterPose {
  let closest = CHARACTER_POSE_MAP[0];
  let bestDiff = Math.abs(closest.frameIndex - frameIndex);
  for (const pose of CHARACTER_POSE_MAP) {
    const diff = Math.abs(pose.frameIndex - frameIndex);
    if (diff < bestDiff) {
      bestDiff = diff;
      closest = pose;
    }
  }
  return closest;
}

/**
 * Selects the nearest verified pose for normalized pointer coordinates (x, y in [-1, 1]),
 * applying a center dead zone and hysteresis to prevent rapid pose flicker.
 */
export function selectNearestPose(
  pointerX: number,
  pointerY: number,
  currentPose: CharacterPose,
  isPointerActive: boolean,
): CharacterPose {
  if (!isPointerActive) {
    return CHARACTER_POSE_MAP[0];
  }

  const magnitude = Math.hypot(pointerX, pointerY);
  if (magnitude < 0.14) {
    return currentPose;
  }

  let bestPose = currentPose;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const pose of CHARACTER_POSE_MAP) {
    const dx = pose.x - pointerX;
    const dy = pose.y - pointerY;
    const distance = Math.hypot(dx, dy);
    // Hysteresis bonus for keeping the currently selected pose
    const hysteresisPenalty = pose.frameIndex === currentPose.frameIndex ? -0.08 : 0;
    const score = distance + hysteresisPenalty;
    if (score < bestScore) {
      bestScore = score;
      bestPose = pose;
    }
  }

  return bestPose;
}

/**
 * Determines the next frame index when moving from `currentFrame` toward `targetPose`.
 * Only steps through intermediate frames when the transition remains inside a verified
 * contiguous segment or directly adjacent compatible segments with a short span.
 */
export function stepTowardPose(
  currentFrame: number,
  currentSegment: PoseSegmentId,
  targetPose: CharacterPose,
  reducedMotion: boolean,
): number {
  if (reducedMotion || currentFrame === targetPose.frameIndex) {
    return targetPose.frameIndex;
  }

  const compatible = COMPATIBLE_ADJACENT_SEGMENTS[currentSegment].includes(
    targetPose.segmentId,
  );
  const delta = targetPose.frameIndex - currentFrame;

  // Step through contiguous neighboring frames only along short compatible spans
  if (compatible && Math.abs(delta) <= 28) {
    const stepSize = Math.abs(delta) > 12 ? 2 : 1;
    return currentFrame + Math.sign(delta) * Math.min(stepSize, Math.abs(delta));
  }

  // Non-adjacent directions switch directly to the verified target frame
  return targetPose.frameIndex;
}
