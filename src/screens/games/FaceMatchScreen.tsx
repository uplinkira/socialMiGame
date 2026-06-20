import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { PixelGameShell } from '@/components/common/PixelGameShell';
import { OutputOverlay } from '@/components/feedback/OutputOverlay';
import { StartCard } from '@/components/common/StartCard';
import { CatResult } from '@/components/common/CatResult';
import { CatScreen, CatFull } from '@/components/cat/CatScreen';
import { PixelText } from '@/components/pixel/PixelText';
import { palette } from '@/theme/palette';
import { useGesture } from '@/input/useInput';
import type { Gesture } from '@/input/types';
import { EXPR_CN, isExpr, randomExpr, type Expr } from '@/games/faceMatch/logic';
import { useOutput } from '@/output/useOutput';
import { useStore } from '@/state/store';

const ROUNDS = 8;
const ROUND_MS = 2600;

export function FaceMatchScreen() {
  const out = useOutput();
  const goBack = useStore((s) => s.goBack);
  const addScore = useStore((s) => s.addScore);

  const [status, setStatus] = useState<'idle' | 'play' | 'over'>('idle');
  const [target, setTarget] = useState<Expr>('happy');
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [last, setLast] = useState<Expr | null>(null);

  const targetRef = useRef<Expr>('happy');
  const roundRef = useRef(0);
  const scoreRef = useRef(0);
  const answeredRef = useRef(false);
  const statusRef = useRef<'idle' | 'play' | 'over'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  statusRef.current = status;

  useEffect(() => () => clearTimeout(timer.current), []);

  const nextRound = useCallback(() => {
    clearTimeout(timer.current);
    if (roundRef.current >= ROUNDS) {
      statusRef.current = 'over';
      addScore({ game: 'faceMatch', name: '玩家', score: scoreRef.current });
      out.reward('合影留念!', `匹配 ${scoreRef.current}`);
      out.bubble(8);
      setStatus('over');
      return;
    }
    roundRef.current += 1;
    setRound(roundRef.current);
    const t = randomExpr(targetRef.current);
    targetRef.current = t; setTarget(t);
    setLast(null);
    answeredRef.current = false;
    timer.current = setTimeout(() => { if (!answeredRef.current) { setLast(null); nextRound(); } }, ROUND_MS);
  }, [addScore, out]);

  const onGesture = useCallback((g: Gesture) => {
    if (statusRef.current !== 'play' || answeredRef.current || !isExpr(g)) return;
    answeredRef.current = true;
    setLast(g);
    if (g === targetRef.current) {
      scoreRef.current += 1; setScore(scoreRef.current);
      out.scent('citrus'); out.servo('wave');
    }
    timer.current = setTimeout(nextRound, 800);
  }, [nextRound, out]);
  useGesture(onGesture);

  const start = () => {
    roundRef.current = 0; scoreRef.current = 0;
    setScore(0); setRound(0);
    statusRef.current = 'play'; setStatus('play');
    nextRound();
  };

  return (
    <PixelGameShell title="做个鬼脸" tracks={['expression']} playing={status === 'play'} hint="照着会客咪做表情：开心/惊讶/嘟嘴/生气（摄像头/按钮）">
      <View style={[StyleSheet.absoluteFill, { backgroundColor: palette.bg }]}>
        {/* 会客咪 demonstrates the target expression full-screen */}
        <CatFull mood={target} dim={0.18} />
        <View style={{ position: 'absolute', top: 42, left: 0, right: 0, alignItems: 'center' }}>
          <PixelText bold color={palette.cream} size={28}>学我做：{EXPR_CN[target]}</PixelText>
        </View>
        {/* recognized feedback (what the camera reads) */}
        <View style={{ position: 'absolute', bottom: 22, left: 0, right: 0, alignItems: 'center', gap: 6 }}>
          {last ? <CatScreen width={120} mood={EXPR_MOOD[last]} /> : null}
          <PixelText bold color={last ? (last === target ? palette.green : palette.gold) : palette.muted} size={22}>
            {last ? `识别到：${EXPR_CN[last]}${last === target ? ' · 像！' : ''}` : '对着摄像头做表情'}
          </PixelText>
        </View>
      </View>
      <View style={fm.hud} pointerEvents="none">
        <PixelText bold color={palette.gold} size={15}>匹配 {score}</PixelText>
        <PixelText color={palette.muted} size={14}>{round}/{ROUNDS}</PixelText>
      </View>
      <OutputOverlay />
      {status === 'idle' ? (
        <View style={fm.center} pointerEvents="box-none"><StartCard title="做个鬼脸" desc="招财猫做表情，你照着做，越像分越高，结束生成招财合影！" onStart={start} /></View>
      ) : status === 'over' ? (
        <View style={fm.center} pointerEvents="box-none"><CatResult title="合影留念" score={score} detail={`${ROUNDS} 轮`} onReplay={start} onExit={goBack} mood="happy" /></View>
      ) : null}
    </PixelGameShell>
  );
}

const fm = StyleSheet.create({
  hud: { position: 'absolute', top: 8, left: 10, right: 10, flexDirection: 'row', justifyContent: 'space-between' },
  center: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});
