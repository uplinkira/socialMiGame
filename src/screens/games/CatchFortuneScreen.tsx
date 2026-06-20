import React, { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { PixelGameShell } from '@/components/common/PixelGameShell';
import { PixelCanvas } from '@/pixel/PixelCanvas';
import { CAT, drawBasket, drawCloud, drawFubag, drawIngot, drawSprite } from '@/pixel/sprites';
import { Fx } from '@/pixel/fx';
import { palette } from '@/theme/palette';
import { PixelText } from '@/components/pixel/PixelText';
import { StartCard } from '@/components/common/StartCard';
import { CatResult } from '@/components/common/CatResult';
import { OutputOverlay } from '@/components/feedback/OutputOverlay';
import { createCatchState, stepCatch, WORLD, type CatchState } from '@/games/catchFortune/logic';
import { inputBus } from '@/input/bus';
import { useKeyboardSource } from '@/input/sources/KeyboardSource';
import { useOutput } from '@/output/useOutput';
import { useStore } from '@/state/store';

const DURATION = 60;

export function CatchFortuneScreen() {
  const stateRef = useRef<CatchState>(createCatchState(DURATION));
  const runningRef = useRef(false);
  const fxRef = useRef(new Fx());
  const [status, setStatus] = useState<'intro' | 'playing' | 'over'>('intro');
  const [hud, setHud] = useState({ score: 0, combo: 0, lives: 3, sec: DURATION });
  const lastSec = useRef(DURATION);

  const out = useOutput();
  const goBack = useStore((s) => s.goBack);
  const addScore = useStore((s) => s.addScore);
  useKeyboardSource(true);

  const draw = useCallback((ctx: CanvasRenderingContext2D, dt: number) => {
    const s = stateRef.current;
    const fx = fxRef.current;
    if (runningRef.current && s.status === 'playing') {
      for (const e of stepCatch(s, dt, inputBus.getSnapshot().x)) {
        if (e.type === 'good') { fx.pop(e.x!, e.y!, `+${e.gain}`, palette.cream); fx.burst(e.x!, e.y!, palette.red, 6); }
        else if (e.type === 'gold') { fx.pop(e.x!, e.y!, `+${e.gain}`, palette.gold); fx.burst(e.x!, e.y!, palette.gold, 10); fx.flash(palette.gold, 0.18); out.sound('gold'); }
        else if (e.type === 'bad') { fx.burst(e.x!, e.y!, palette.red, 10, 90); fx.shake(5); fx.flash(palette.red, 0.4); out.shake(); }
        else if (e.type === 'milestone') { out.bubble(6); out.scent('citrus'); out.servo('wave'); }
        else if (e.type === 'over') {
          runningRef.current = false;
          addScore({ game: 'catchFortune', name: '玩家', score: s.score });
          out.reward('发财啦！', `招财值 ${s.score}`); out.bubble(12, 'rose');
          setStatus('over');
        }
      }
      const sec = Math.ceil(s.timeLeft);
      if (sec !== lastSec.current || hud.score !== s.score || hud.lives !== s.lives || hud.combo !== s.combo) {
        lastSec.current = sec;
        setHud({ score: s.score, combo: s.combo, lives: s.lives, sec });
      }
    }
    fx.update(dt);
    render(ctx, s, fx);
  }, [out, addScore, hud.score, hud.lives, hud.combo]);

  const start = () => {
    stateRef.current = createCatchState(DURATION);
    fxRef.current = new Fx();
    lastSec.current = DURATION;
    setHud({ score: 0, combo: 0, lives: 3, sec: DURATION });
    runningRef.current = true;
    setStatus('playing');
  };

  return (
    <PixelGameShell title="接财猫" tracks={['position']} playing={status === 'playing'} hint="移动身体/手 或 ← → 控制金箩筐：福袋+1 金元宝+3 连击x2，乌云扣命">
      <View style={StyleSheet.absoluteFill}>
        <PixelCanvas width={WORLD.W} height={WORLD.H} onFrame={draw} />
      </View>

      <View style={styles.hud} pointerEvents="none">
        <PixelText bold color={palette.gold} size={16}>招财 {hud.score}</PixelText>
        {hud.combo >= 2 ? <PixelText bold color={palette.red} size={14}>连击 x{hud.combo >= 4 ? 2 : 1} · {hud.combo}</PixelText> : <View />}
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={{ width: 12, height: 12, borderRadius: 2, backgroundColor: i < hud.lives ? palette.red : palette.line }} />
          ))}
        </View>
      </View>
      <View style={styles.timeWrap} pointerEvents="none">
        <View style={[styles.timeBar, { width: `${(hud.sec / DURATION) * 100}%` }]} />
      </View>

      <OutputOverlay />

      {status !== 'playing' ? (
        <View style={styles.center} pointerEvents="box-none">
          {status === 'intro' ? (
            <StartCard title="接财猫" desc="移动金箩筐接掉落物：福袋 +1、金元宝 +3，连续接中连击 x2，接到乌云扣一条命。60 秒冲招财值！" onStart={start} />
          ) : (
            <CatResult title="发财啦" score={stateRef.current.score} detail="招财值" onReplay={start} onExit={goBack} mood="happy" />
          )}
        </View>
      ) : null}
    </PixelGameShell>
  );
}

function render(ctx: CanvasRenderingContext2D, s: CatchState, fx: Fx) {
  // bg (no shake, fills edges)
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, WORLD.W, WORLD.H);

  const [sx, sy] = fx.shakeXY();
  ctx.save();
  ctx.translate(sx, sy);

  ctx.fillStyle = '#3A2230';
  for (let i = 0; i < 16; i++) ctx.fillRect((i * 31 + 7) % WORLD.W, (i * 13 + 8) % 58, 2, 2);
  ctx.fillStyle = palette.panel;
  ctx.fillRect(0, 120, WORLD.W, WORLD.H - 120);
  ctx.fillStyle = palette.goldDeep;
  ctx.fillRect(0, 119, WORLD.W, 1);

  for (const it of s.items) {
    if (it.type === 'fu') drawFubag(ctx, it.x, it.y);
    else if (it.type === 'gold') drawIngot(ctx, it.x, it.y);
    else drawCloud(ctx, it.x, it.y);
  }

  drawSprite(ctx, CAT, Math.round(s.basketX) - 7, 104, 1);
  drawBasket(ctx, s.basketX, WORLD.catchY, WORLD.basketW);

  fx.drawParticles(ctx);
  ctx.restore();

  fx.drawUi(ctx, WORLD.W, WORLD.H);
}

const styles = StyleSheet.create({
  hud: { position: 'absolute', top: 8, left: 12, right: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  timeWrap: { position: 'absolute', top: 32, left: 12, right: 12, height: 6, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 3, overflow: 'hidden' },
  timeBar: { height: '100%', backgroundColor: palette.green },
  center: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});
