import { useEffect, useState } from 'react';

// What the always-on camera should interpret on the current screen.
// menu = hand cursor + fist-confirm; position = hand x/y; gesture = 石头/布/剪刀;
// pose = arms (招财舞); face = 表情 (做鬼脸).
export type CameraMode = 'menu' | 'position' | 'gesture' | 'pose' | 'face';

let mode: CameraMode = 'menu';
const subs = new Set<(m: CameraMode) => void>();

export const getCameraMode = (): CameraMode => mode;
export const setCameraMode = (m: CameraMode) => { mode = m; subs.forEach((f) => f(m)); };
export const subscribeCameraMode = (f: (m: CameraMode) => void) => { subs.add(f); return () => { subs.delete(f); }; };

// A screen declares the mode it needs while mounted; resets to 'menu' on exit.
export function useCameraMode(m: CameraMode) {
  useEffect(() => {
    setCameraMode(m);
    return () => setCameraMode('menu');
  }, [m]);
}

// Reactive current mode (for UI that depends on it, e.g. the cursor).
export function useCameraModeValue(): CameraMode {
  const [m, setM] = useState(getCameraMode());
  useEffect(() => subscribeCameraMode(setM), []);
  return m;
}
