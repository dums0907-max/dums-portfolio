export const DEVICE_TILT_EVENT = 'portfolio:device-tilt';

export interface DeviceTiltSample {
  x: number;
  y: number;
}

export type DeviceTiltPermissionStatus = 'prompt' | 'granted' | 'denied';

let permissionStatus: DeviceTiltPermissionStatus = 'prompt';

export function getDeviceTiltPermissionStatus(): DeviceTiltPermissionStatus {
  return permissionStatus;
}

export function setDeviceTiltPermissionStatus(
  status: DeviceTiltPermissionStatus,
): void {
  permissionStatus = status;
}

export function dispatchDeviceTilt(sample: DeviceTiltSample): void {
  window.dispatchEvent(
    new CustomEvent<DeviceTiltSample>(DEVICE_TILT_EVENT, { detail: sample }),
  );
}

export function subscribeToDeviceTilt(
  listener: (sample: DeviceTiltSample) => void,
): () => void {
  const handleEvent = (event: Event) => {
    if (!(event instanceof CustomEvent)) return;
    const detail: unknown = event.detail;
    if (
      typeof detail !== 'object' ||
      detail === null ||
      !('x' in detail) ||
      !('y' in detail) ||
      typeof detail.x !== 'number' ||
      typeof detail.y !== 'number' ||
      !Number.isFinite(detail.x) ||
      !Number.isFinite(detail.y)
    ) {
      return;
    }

    listener({
      x: Math.max(-1, Math.min(1, detail.x)),
      y: Math.max(-1, Math.min(1, detail.y)),
    });
  };

  window.addEventListener(DEVICE_TILT_EVENT, handleEvent);
  return () => window.removeEventListener(DEVICE_TILT_EVENT, handleEvent);
}
