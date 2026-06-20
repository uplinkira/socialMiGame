import { useEffect, useRef } from 'react';

/**
 * requestAnimationFrame game loop. Calls `onTick(dtSeconds)` each frame while
 * `running` is true. dt is clamped to avoid huge jumps after tab blur.
 */
export function useGameLoop(onTick: (dt: number) => void, running: boolean) {
  const cb = useRef(onTick);
  cb.current = onTick;

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      cb.current(dt);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [running]);
}
