import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View, StyleSheet } from 'react-native';
import { outputBus } from '@/output/bus';
import type { OutputCommand } from '@/output/types';
import { palette } from '@/theme/palette';
import { PixelText } from '@/components/pixel/PixelText';

type Fx =
  | { id: number; type: 'bubble'; x: number; color: string }
  | { id: number; type: 'scent' }
  | { id: number; type: 'reward'; title: string; sub?: string };

let counter = 1;

// Mounted once inside the stage. Renders哈气咪 香氛/泡泡/奖励 反馈 (UiEffectSink).
export function OutputOverlay() {
  const [fx, setFx] = useState<Fx[]>([]);
  const remove = (id: number) => setFx((cur) => cur.filter((f) => f.id !== id));

  useEffect(() => {
    return outputBus.subscribe((cmd: OutputCommand) => {
      if (cmd.kind === 'bubble') {
        const n = Math.min(cmd.count ?? 6, 16);
        const batch: Fx[] = Array.from({ length: n }, () => ({
          id: counter++,
          type: 'bubble' as const,
          x: 8 + Math.random() * 84,
          color: cmd.scent ? palette.purple : palette.blue,
        }));
        setFx((cur) => [...cur, ...batch].slice(-40));
      } else if (cmd.kind === 'scent') {
        setFx((cur) => [...cur, { id: counter++, type: 'scent' }]);
      } else if (cmd.kind === 'reward') {
        setFx((cur) => [...cur, { id: counter++, type: 'reward', title: cmd.title, sub: cmd.sub }]);
      }
      // 'servo' / 'sound' / 'shake' handled elsewhere or no-op in this demo sink
    });
  }, []);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {fx.map((f) => {
        if (f.type === 'bubble') return <Bubble key={f.id} x={f.x} color={f.color} onDone={() => remove(f.id)} />;
        if (f.type === 'scent') return <ScentPuff key={f.id} onDone={() => remove(f.id)} />;
        return <RewardBanner key={f.id} title={f.title} sub={f.sub} onDone={() => remove(f.id)} />;
      })}
    </View>
  );
}

function Bubble({ x, color, onDone }: { x: number; color: string; onDone: () => void }) {
  const t = useRef(new Animated.Value(0)).current;
  const size = 10 + Math.random() * 18;
  useEffect(() => {
    Animated.timing(t, { toValue: 1, duration: 1100 + Math.random() * 600, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(onDone);
  }, []);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: `${x}%`,
        bottom: 0,
        width: size,
        height: size,
        borderRadius: size,
        borderWidth: 2,
        borderColor: palette.white,
        backgroundColor: color,
        opacity: t.interpolate({ inputRange: [0, 0.1, 0.85, 1], outputRange: [0, 0.9, 0.7, 0] }),
        transform: [
          { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -260] }) },
          { translateX: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 12, -8] }) },
          { scale: t.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.3, 1, 1.1] }) },
        ],
      }}
    />
  );
}

function ScentPuff({ onDone }: { onDone: () => void }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(t, { toValue: 1, duration: 1600, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(onDone);
  }, []);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        alignSelf: 'center',
        bottom: 16,
        width: 120,
        height: 70,
        borderRadius: 60,
        backgroundColor: palette.cream,
        opacity: t.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.4, 0] }),
        transform: [
          { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -120] }) },
          { scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.8] }) },
        ],
      }}
    />
  );
}

function RewardBanner({ title, sub, onDone }: { title: string; sub?: string; onDone: () => void }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.spring(t, { toValue: 1, useNativeDriver: true, friction: 6 }),
      Animated.delay(1100),
      Animated.timing(t, { toValue: 0, duration: 350, useNativeDriver: true }),
    ]).start(onDone);
  }, []);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        alignSelf: 'center',
        top: '38%',
        paddingVertical: 14,
        paddingHorizontal: 26,
        backgroundColor: palette.red,
        borderColor: palette.gold,
        borderWidth: 3,
        borderRadius: 12,
        alignItems: 'center',
        opacity: t,
        transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
      }}
    >
      <PixelText bold color={palette.white} size={22}>{title}</PixelText>
      {sub ? <PixelText color={palette.goldLight} size={13} style={{ marginTop: 4 }}>{sub}</PixelText> : null}
    </Animated.View>
  );
}
