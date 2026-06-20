import React, { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { PixelGameShell } from '@/components/common/PixelGameShell';
import { PixelCanvas } from '@/pixel/PixelCanvas';
import { CAT, drawCircle, drawSprite, drawStar } from '@/pixel/sprites';
import { PIX_H, PIX_W } from '@/config/constants';
import { palette } from '@/theme/palette';
import { PixelText } from '@/components/pixel/PixelText';
import { StartCard } from '@/components/common/StartCard';
import { CatResult } from '@/components/common/CatResult';
import { OutputOverlay } from '@/components/feedback/OutputOverlay';
import { createBlowState, MOUTH, stepBlow, type BlowState } from '@/games/blowBubbles/logic';
import { inputBus } from '@/input/bus';
import { useVoiceLevel } from '@/input/useInput';
import { useMicVoiceSource } from '@/input/sources/MicVoiceSource';
import { useOutput } from '@/output/useOutput';
import { useStore } from '@/state/store';

const DURATION = 45;

export function BlowBubblesScreen() {
  const stateRef = useRef<BlowState>(createBlowState(DURATION));
  const runningRef = useRef(false);
  const [status, setStatus] = useState<'intro' | 'playing' | 'over'>('intro');
  const [hud, setHud] = useState({ score: 0, combo: 0, sec: DURATION });
  const lastSec = useRef(DURATION);
  const out = useOutput();
  const goBack = useStore((s) => s.goBack);
  const addScore = useStore((s) => s.addScore);
  useMicVoiceSource(status === 'playing');

  const draw = useCallback((ctx: CanvasRenderingContext2D, dt: number) => {
    const s = stateRef.current;
    if (runningRef.current && s.status === 'playing') {
      for (const e of stepBlow(s, dt, inputBus.getSnapshot().voiceLevel)) {
        if (e === 'launch') out.bubble(4, 'rose');
        else if (e === 'hit') out.sound('pop');
        else if (e === 'milestone') { out.scent('rose'); out.servo('wave'); }
        else if (e === 'burst') out.shake();
        else if (e === 'over') {
          runningRef.current = false;
          addScore({ game: 'blowBubbles', name: '玩家', score: s.score });
          out.reward('好香！', `命中 ${s.score}`); out.bubble(10, 'rose');
          setStatus('over');
        }
      }
      const sec = Math.ceil(s.timeLeft);
      if (sec !== lastSec.current || hud.score !== s.score || hud.combo !== s.combo) {
        lastSec.current = sec; setHud({ score: s.score, combo: s.combo, sec });
      }
    }
    render(ctx, s);
  }, [out, addScore, hud.score, hud.combo]);

  const start = () => {
    stateRef.current = createBlowState(DURATION); lastSec.current = DURATION;
    setHud({ score: 0, combo: 0, sec: DURATION }); runningRef.current = true; setStatus('playing');
  };

  return (
    <PixelGameShell title="吹吹乐" tracks={['voice']} playing={status === 'playing'} hint='对着麦克风"呼——"吹气(或按住发声键)，泡泡越吹越大，松气放飞撞星，别吹爆'>
      <View style={StyleSheet.absoluteFill}><PixelCanvas width={PIX_W} height={PIX_H} onFrame={draw} /></View>
      <View style={styles.hud} pointerEvents="none">
        <PixelText bold color={palette.gold} size={15}>命中 {hud.score}</PixelText>
        {hud.combo >= 2 ? <PixelText bold color={palette.red} size={13}>x{hud.combo}</PixelText> : <View />}
        <PixelText color={palette.muted} size={13}>{hud.sec}s</PixelText>
      </View>
      <VoiceMeter />
      <OutputOverlay />
      {status !== 'playing' ? (
        <View style={styles.center} pointerEvents="box-none">
          {status === 'intro'
            ? <StartCard title="吹吹乐" desc="吹气放飞泡泡撞中漂浮目标，小目标更值钱。吹太猛会砰地爆掉！放飞会喷真实香泡泡。" onStart={start} />
            : <CatResult title="好香" score={stateRef.current.score} detail="命中" onReplay={start} onExit={goBack} mood="happy" />}
        </View>
      ) : null}
    </PixelGameShell>
  );
}

function VoiceMeter() {
  const v = useVoiceLevel();
  return (
    <View style={styles.meter} pointerEvents="none">
      <View style={{ width: `${Math.round(v * 100)}%`, height: '100%', backgroundColor: v > 0.85 ? palette.red : palette.blue }} />
    </View>
  );
}

function render(ctx: CanvasRenderingContext2D, s: BlowState) {
  ctx.fillStyle = palette.bg; ctx.fillRect(0, 0, PIX_W, PIX_H);
  // targets
  for (const t of s.targets) drawStar(ctx, Math.round(t.x), Math.round(t.y), t.r < 6 ? palette.red : palette.gold);
  // shots
  for (const shot of s.shots) drawCircle(ctx, Math.round(shot.x), Math.round(shot.y), Math.max(2, Math.round(shot.r)), palette.blue, palette.cream);
  // cat at bottom
  drawSprite(ctx, CAT, MOUTH.x - 7, 110, 1);
  // growing bubble at mouth
  if (s.size > 1) drawCircle(ctx, MOUTH.x, MOUTH.y - Math.round(s.size), Math.round(s.size), s.size > 22 ? palette.red : palette.blue, palette.cream);
}

const styles = StyleSheet.create({
  hud: { position: 'absolute', top: 8, left: 10, right: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  meter: { position: 'absolute', bottom: 8, left: 14, right: 14, height: 6, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 3, overflow: 'hidden' },
  center: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});
