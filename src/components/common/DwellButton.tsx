import React, { useEffect, useRef, useState } from 'react';
import { Pressable, useWindowDimensions, View, type ViewStyle } from 'react-native';
import { palette } from '@/theme/palette';
import { inputBus } from '@/input/bus';
import { useGesture } from '@/input/useInput';
import type { Gesture } from '@/input/types';

// A button selectable by the gesture cursor: hover with the hand to fill a dwell
// ring (1.2s) → select; or make a fist (confirm) while hovered. Mouse click works too.
export function DwellButton({
  onSelect,
  children,
  style,
  focusStyle,
  dwellMs = 1100,
}: {
  onSelect: () => void;
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  focusStyle?: ViewStyle;
  dwellMs?: number;
}) {
  const ref = useRef<View>(null);
  const { width, height } = useWindowDimensions();
  const onSel = useRef(onSelect); onSel.current = onSelect;
  const hoverRef = useRef(false);
  const [hover, setHover] = useState(false);
  const [prog, setProg] = useState(0);
  const progRef = useRef(0);
  const uiProg = useRef(0);

  useEffect(() => {
    let raf = 0; let last = performance.now(); let rect: { x: number; y: number; w: number; h: number } | null = null; let measT = 0;
    const tick = () => {
      const now = performance.now(); const dt = (now - last) / 1000; last = now;
      if (now - measT > 220) { measT = now; ref.current?.measureInWindow?.((x, y, w, h) => { rect = { x, y, w, h }; }); }
      const s = inputBus.getSnapshot();
      const cx = s.x * width; const cy = s.y * height;
      const inside = s.present && !!rect && cx >= rect.x && cx <= rect.x + rect.w && cy >= rect.y && cy <= rect.y + rect.h;
      if (inside) {
        progRef.current = Math.min(1, progRef.current + (dt * 1000) / dwellMs);
        if (!hoverRef.current) { hoverRef.current = true; setHover(true); }
      } else {
        progRef.current = 0;
        if (hoverRef.current) { hoverRef.current = false; setHover(false); }
      }
      if (Math.abs(progRef.current - uiProg.current) > 0.06 || (progRef.current === 0 && uiProg.current !== 0)) {
        uiProg.current = progRef.current; setProg(progRef.current);
      }
      if (progRef.current >= 1) { progRef.current = -3; uiProg.current = 0; setProg(0); onSel.current(); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [width, height, dwellMs]);

  useGesture((g: Gesture) => { if (g === 'confirm' && hoverRef.current) onSel.current(); });

  return (
    <Pressable ref={ref} onPress={onSelect} style={[style as ViewStyle, hover ? focusStyle : null]}>
      {children}
      {prog > 0 ? (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 4, backgroundColor: 'rgba(0,0,0,0.3)' }}>
          <View style={{ width: `${Math.round(prog * 100)}%`, height: '100%', backgroundColor: palette.gold }} />
        </View>
      ) : null}
    </Pressable>
  );
}
