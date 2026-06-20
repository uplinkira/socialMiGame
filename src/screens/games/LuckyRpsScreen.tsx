import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { PixelGameShell } from '@/components/common/PixelGameShell';
import { OutputOverlay } from '@/components/feedback/OutputOverlay';
import { StartCard } from '@/components/common/StartCard';
import { CatFull, type Mood } from '@/components/cat/CatScreen';
import { PixelText } from '@/components/pixel/PixelText';
import { PixelIcon } from '@/components/pixel/PixelIcon';
import { HAND_PAPER, HAND_ROCK, HAND_SCISSORS, type Sprite } from '@/pixel/sprites';
import { palette } from '@/theme/palette';
import { useKeyboardSource } from '@/input/sources/KeyboardSource';
import { useGesture } from '@/input/useInput';
import type { Gesture } from '@/input/types';
import { catPick, HAND_CN, judge, type Hand, type RpsOutcome } from '@/games/luckyRps/logic';
import { useOutput } from '@/output/useOutput';
import { useStore } from '@/state/store';

type Phase = 'idle' | 'count' | 'capture' | 'reveal' | 'result';
const SPRITE: Record<Hand, Sprite> = { rock: HAND_ROCK, paper: HAND_PAPER, scissors: HAND_SCISSORS };

export function LuckyRpsScreen() {
  useKeyboardSource(true);
  const out = useOutput();
  const addScore = useStore((s) => s.addScore);

  const [phase, setPhase] = useState<Phase>('idle');
  const [n, setN] = useState(3);
  const [cat, setCat] = useState<Hand | null>(null);
  const [player, setPlayer] = useState<Hand | null>(null);
  const [outcome, setOutcome] = useState<RpsOutcome | null>(null);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [live, setLive] = useState<Hand | null>(null);

  const phaseRef = useRef<Phase>('idle');
  phaseRef.current = phase;
  const catRef = useRef<Hand | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const streakRef = useRef(0);

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => () => clearTimers(), []);

  const runRound = useCallback(() => {
    clearTimers();
    setPlayer(null); setOutcome(null); setLive(null);
    const c = catPick();
    catRef.current = c; setCat(c);
    setPhase('count'); setN(3);
    const tick = (k: number) => {
      if (k <= 0) { setPhase('capture'); timers.current.push(setTimeout(() => resolve(null), 2200)); return; }
      setN(k);
      timers.current.push(setTimeout(() => tick(k - 1), 680));
    };
    tick(3);
  }, []);

  const resolve = useCallback((hand: Hand | null) => {
    if (phaseRef.current !== 'capture') return;
    clearTimers();
    const c = catRef.current!;
    setPlayer(hand);
    const o: RpsOutcome = hand ? judge(hand, c) : 'lose';
    setOutcome(o);
    setPhase('reveal'); // split-screen: 你的 vs 猫的
    if (o === 'win') {
      const ns = streakRef.current + 1; streakRef.current = ns; setStreak(ns);
      setBest((b) => Math.max(b, ns));
      out.servo('wave'); out.scent('citrus');
      if (ns === 3 || ns === 5 || ns % 5 === 0) { out.bubble(8, 'rose'); out.reward(`${ns} 连胜！`, '猫被你打服了'); }
    } else if (o === 'lose') {
      if (streakRef.current >= 3) addScore({ game: 'luckyRps', name: '玩家', score: streakRef.current });
      streakRef.current = 0; setStreak(0);
    }
    // after split, hold a full-screen cat expression, then next round
    timers.current.push(setTimeout(() => {
      setPhase('result');
      timers.current.push(setTimeout(runRound, 1700));
    }, 1500));
  }, [out, runRound, addScore]);

  const onGesture = useCallback((g: Gesture) => {
    if (g === 'rock' || g === 'paper' || g === 'scissors') {
      setLive(g);
      if (phaseRef.current === 'capture') resolve(g);
    }
  }, [resolve]);
  useGesture(onGesture);

  const start = () => { streakRef.current = 0; setStreak(0); setBest(0); runRound(); };

  const resultMood: Mood = outcome === 'lose' ? 'cool' : outcome === 'win' ? 'hmm' : 'calm';
  const outcomeText = outcome === 'win' ? '你赢了' : outcome === 'lose' ? '喵赢了' : '平局';
  const outcomeColor = outcome === 'win' ? palette.green : outcome === 'lose' ? palette.red : palette.gold;

  return (
    <PixelGameShell title="猜拳招财" tracks={['gesture']} playing={phase !== 'idle'} hint="倒数后比出手势(摄像头/语音说石头布剪刀/按 J K L)">
      <View style={[StyleSheet.absoluteFill, { backgroundColor: palette.bg }]}>

        {(phase === 'count' || phase === 'capture') && (
          <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', gap: 16 }]}>
            {phase === 'count'
              ? <PixelText bold color={palette.gold} size={150}>{n}</PixelText>
              : <PixelText bold color={palette.red} size={70}>请出手！</PixelText>}
            {/* live recognition feedback */}
            <View style={{ alignItems: 'center', gap: 8, height: 130, justifyContent: 'flex-end' }}>
              {live ? <PixelIcon sprite={SPRITE[live]} size={120} /> : null}
              <PixelText bold color={live ? palette.green : palette.muted} size={22}>
                {live ? `识别到：${HAND_CN[live]}` : '把手对准摄像头'}
              </PixelText>
            </View>
          </View>
        )}

        {phase === 'reveal' && (
          <View style={[StyleSheet.absoluteFill, { flexDirection: 'row' }]}>
            <Half label="喵 出" color={palette.red} hand={cat} />
            <View style={{ width: 90, alignItems: 'center', justifyContent: 'center', gap: 10 }}>
              <PixelText bold color={palette.muted} size={26}>VS</PixelText>
              <PixelText bold color={outcomeColor} size={30}>{outcomeText}</PixelText>
            </View>
            <Half label="你 出" color={palette.gold} hand={player} mirror />
          </View>
        )}

        {phase === 'result' && (
          <View style={StyleSheet.absoluteFill}>
            <CatFull mood={resultMood} dim={0.4} />
            <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', gap: 12 }]}>
              <PixelText bold color={outcomeColor} size={90}>{outcomeText}</PixelText>
              <PixelText color={palette.cream} size={20}>喵 {cat ? HAND_CN[cat] : '?'} · 你 {player ? HAND_CN[player] : '没出手'}</PixelText>
            </View>
          </View>
        )}
      </View>

      <View style={st.hud} pointerEvents="none">
        <PixelText bold color={palette.gold} size={16}>连胜 {streak}</PixelText>
        <PixelText color={palette.muted} size={14}>最高 {best}</PixelText>
      </View>
      <OutputOverlay />
      {phase === 'idle' ? (
        <View style={st.center} pointerEvents="box-none">
          <StartCard title="猜拳招财" desc="和会客咪石头剪刀布！倒数后比出手势，连胜越多奖励越香。" onStart={start} />
        </View>
      ) : null}
    </PixelGameShell>
  );
}

function Half({ label, color, hand, mirror }: { label: string; color: string; hand: Hand | null; mirror?: boolean }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, backgroundColor: mirror ? 'rgba(245,197,66,0.06)' : 'rgba(226,59,46,0.06)' }}>
      <PixelText bold color={color} size={26}>{label}</PixelText>
      {hand ? <PixelIcon sprite={SPRITE[hand]} size={150} /> : <PixelText color={palette.muted} size={40}>?</PixelText>}
      <PixelText bold color={palette.cream} size={28}>{hand ? HAND_CN[hand] : '没出手'}</PixelText>
    </View>
  );
}

const st = StyleSheet.create({
  hud: { position: 'absolute', top: 8, left: 10, right: 10, flexDirection: 'row', justifyContent: 'space-between' },
  center: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});
