import React, { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { PixelGameShell } from '@/components/common/PixelGameShell';
import { PixelCanvas } from '@/pixel/PixelCanvas';
import { CAT_HAPPY, drawCircle, drawIngot, drawSprite } from '@/pixel/sprites';
import { PIX_H, PIX_W } from '@/config/constants';
import { palette } from '@/theme/palette';
import { PixelText } from '@/components/pixel/PixelText';
import { StartCard } from '@/components/common/StartCard';
import { CatResult } from '@/components/common/CatResult';
import { OutputOverlay } from '@/components/feedback/OutputOverlay';
import { createShoutState, shoutScore, stepShout, type ShoutState } from '@/games/shoutBoom/logic';
import { inputBus } from '@/input/bus';
import { useVoiceLevel } from '@/input/useInput';
import { useMicVoiceSource } from '@/input/sources/MicVoiceSource';
import { useOutput } from '@/output/useOutput';
import { useStore } from '@/state/store';

const DURATION = 30;
type Coin = { x: number; y: number; vy: number; active: boolean };

export function ShoutBoomScreen() {
  const stateRef = useRef<ShoutState>(createShoutState(DURATION));
  const runningRef = useRef(false);
  const coins = useRef<Coin[]>(Array.from({ length: 24 }, () => ({ x: 0, y: 0, vy: 0, active: false })));
  const [status, setStatus] = useState<'intro' | 'playing' | 'over'>('intro');
  const [hud, setHud] = useState({ booms: 0, sec: DURATION });
  const lastSec = useRef(DURATION);
  const out = useOutput();
  const goBack = useStore((s) => s.goBack);
  const addScore = useStore((s) => s.addScore);
  useMicVoiceSource(status === 'playing');

  const burst = () => {
    let n = 0;
    for (const c of coins.current) { if (c.active) continue; c.active = true; c.x = 12 + Math.random() * 216; c.y = -6 - Math.random() * 20; c.vy = 60 + Math.random() * 40; if (++n >= 12) break; }
  };

  const draw = useCallback((ctx: CanvasRenderingContext2D, dt: number) => {
    const s = stateRef.current;
    if (runningRef.current && s.status === 'playing') {
      for (const e of stepShout(s, dt, inputBus.getSnapshot().voiceLevel)) {
        if (e === 'boom') { burst(); out.bubble(10, 'rose'); out.scent('citrus'); out.servo('shake'); out.reward('恭喜发财！', '金币雨'); }
        else if (e === 'over') {
          runningRef.current = false;
          const sc = shoutScore(s); addScore({ game: 'shoutBoom', name: '玩家', score: sc });
          out.reward('收工！', `招财值 ${sc}`); setStatus('over');
        }
      }
      const sec = Math.ceil(s.timeLeft);
      if (sec !== lastSec.current || hud.booms !== s.booms) { lastSec.current = sec; setHud({ booms: s.booms, sec }); }
    }
    // coins always animate
    for (const c of coins.current) { if (!c.active) continue; c.y += c.vy * dt; if (c.y > 140) c.active = false; }
    render(ctx, s, coins.current);
  }, [out, addScore, hud.booms]);

  const start = () => {
    stateRef.current = createShoutState(DURATION); lastSec.current = DURATION; coins.current.forEach((c) => (c.active = false));
    setHud({ booms: 0, sec: DURATION }); runningRef.current = true; setStatus('playing');
  };

  return (
    <PixelGameShell title="大声招财" tracks={['voice']} playing={status === 'playing'} hint='对着麦克风大喊"恭喜发财"(或按住发声键)，越响金气球越大，喊爆它就金币雨'>
      <View style={StyleSheet.absoluteFill}><PixelCanvas width={PIX_W} height={PIX_H} onFrame={draw} /></View>
      <View style={styles.hud} pointerEvents="none">
        <PixelText bold color={palette.gold} size={15}>爆发 {hud.booms}</PixelText>
        <PixelText color={palette.muted} size={13}>{hud.sec}s</PixelText>
      </View>
      <ChargeMeter />
      <OutputOverlay />
      {status !== 'playing' ? (
        <View style={styles.center} pointerEvents="box-none">
          {status === 'intro'
            ? <StartCard title="大声招财" desc="对着麦克风大喊，把金气球喊到爆，触发香氛烟花与金币雨！人越多越响越快。" onStart={start} />
            : <CatResult title="恭喜发财" score={shoutScore(stateRef.current)} detail={`爆发 ${stateRef.current.booms} 次`} onReplay={start} onExit={goBack} mood="cool" />}
        </View>
      ) : null}
    </PixelGameShell>
  );
}

function ChargeMeter() {
  const v = useVoiceLevel();
  return (
    <View style={styles.meter} pointerEvents="none">
      <View style={{ width: `${Math.round(v * 100)}%`, height: '100%', backgroundColor: palette.gold }} />
    </View>
  );
}

function render(ctx: CanvasRenderingContext2D, s: ShoutState, coins: Coin[]) {
  ctx.fillStyle = palette.bg; ctx.fillRect(0, 0, PIX_W, PIX_H);
  // balloon
  const r = Math.round(10 + s.charge * 24);
  drawCircle(ctx, 120, 48, r, s.charge > 0.85 ? palette.red : palette.gold, palette.cream);
  // string
  ctx.fillStyle = palette.line; ctx.fillRect(119, 48 + r, 2, 40);
  // coins
  for (const c of coins) if (c.active) drawIngot(ctx, c.x, c.y);
  // cat
  drawSprite(ctx, CAT_HAPPY, 113, 108, 1);
}

const styles = StyleSheet.create({
  hud: { position: 'absolute', top: 8, left: 10, right: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  meter: { position: 'absolute', bottom: 8, left: 14, right: 14, height: 6, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 3, overflow: 'hidden' },
  center: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});
