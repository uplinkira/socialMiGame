import React, { useEffect, useRef } from 'react';

type Props = {
  width: number; // logical (low-res) pixels
  height: number;
  onFrame: (ctx: CanvasRenderingContext2D, dt: number) => void;
};

// WEB pixel renderer: a low-res <canvas> (backing store = logical px) stretched
// to fill its container with image-rendering:pixelated → crisp nearest-neighbor
// scaling = authentic pixel-game look. Drawing happens in logical coordinates.
export function PixelCanvas({ width, height, onFrame }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const cb = useRef(onFrame);
  cb.current = onFrame;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.imageSmoothingEnabled = false;
      cb.current(ctx, dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={ref}
      width={width}
      height={height}
      style={{ width: '100%', height: '100%', display: 'block', imageRendering: 'pixelated' }}
    />
  );
}
