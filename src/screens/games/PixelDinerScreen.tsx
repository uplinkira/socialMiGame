import React, { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { PixelGameShell } from '@/components/common/PixelGameShell';
import { PixelCanvas } from '@/pixel/PixelCanvas';
import { CAT, drawSprite, px } from '@/pixel/sprites';
import { Fx } from '@/pixel/fx';
import { PIX_H, PIX_W } from '@/config/constants';
import { palette } from '@/theme/palette';
import { PixelText } from '@/components/pixel/PixelText';
import { StartCard } from '@/components/common/StartCard';
import { CatResult } from '@/components/common/CatResult';
import { OutputOverlay } from '@/components/feedback/OutputOverlay';
import { actDiner, createDinerState, SEATS, STATION_X, stepDiner, type DinerEvent, type DinerState } from '@/games/pixelDiner/logic';
import { MENU } from '@/games/pixelDiner/menu';
import { inputBus } from '@/input/bus';
import { useKeyboardSource } from '@/input/sources/KeyboardSource';
import { useGesture } from '@/input/useInput';
import type { Gesture } from '@/input/types';
import { useOutput } from '@/output/useOutput';
import { useStore } from '@/state/store';

const DURATION = 90;

export function PixelDinerScreen() {
  const stateRef = useRef<DinerState>(createDinerState(DURATION));
  const runningRef = useRef(false);
  const fxRef = useRef(new Fx());
  const [status, setStatus] = useState<'intro' | 'playing' | 'over'>('intro');
  const [hud, setHud] = useState({ score: 0, combo: 0, sec: DURATION });
  const lastSec = useRef(DURATION);
  const out = useOutput();
  const goBack = useStore((s) => s.goBack);
  const addScore = useStore((s) => s.addScore);
  useKeyboardSource(true);

  const handle = useCallback((evs: DinerEvent[]) => {
    const s = stateRef.current;
    const fx = fxRef.current;
    for (const e of evs) {
      if (e.type === 'pick') { fx.pop(e.x!, 96, '拿菜', MENU[e.dish!].color); out.sound('pick'); }
      else if (e.type === 'serve') {
        fx.pop(e.x!, 28, `+${e.tip}${e.perfect ? ' 完美' : ''}`, e.perfect ? palette.gold : palette.cream);
        fx.burst(e.x!, 36, MENU[e.dish ?? 0].color, e.perfect ? 12 : 7);
        fx.flash(palette.gold, e.perfect ? 0.2 : 0.12);
        out.scent(MENU[e.dish ?? 0].scent); out.sound('serve');
      }
      else if (e.type === 'leave') { fx.pop(e.x!, 28, '走了', palette.red); fx.shake(5); fx.flash(palette.red, 0.3); out.shake(); }
      else if (e.type === 'milestone') { out.bubble(6); out.servo('wave'); }
      else if (e.type === 'over') {
        runningRef.current = false;
        addScore({ game: 'pixelDiner', name: '玩家', score: s.score });
        out.reward('生意兴隆!', `营业额 ${s.score}`); out.bubble(10);
        setStatus('over');
      }
    }
  }, [out, addScore]);

  const onGesture = useCallback((g: Gesture) => {
    if (g === 'confirm' && runningRef.current) handle(actDiner(stateRef.current));
  }, [handle]);
  useGesture(onGesture);

  const draw = useCallback((ctx: CanvasRenderingContext2D, dt: number) => {
    const s = stateRef.current;
    const fx = fxRef.current;
    if (runningRef.current && s.status === 'playing') {
      handle(stepDiner(s, dt, inputBus.getSnapshot().x));
      const sec = Math.ceil(s.timeLeft);
      if (sec !== lastSec.current || hud.score !== s.score || hud.combo !== s.combo) { lastSec.current = sec; setHud({ score: s.score, combo: s.combo, sec }); }
    }
    fx.update(dt);
    render(ctx, s, fx);
  }, [handle, hud.score, hud.combo]);

  const start = () => { stateRef.current = createDinerState(DURATION); fxRef.current = new Fx(); lastSec.current = DURATION; setHud({ score: 0, combo: 0, sec: DURATION }); runningRef.current = true; setStatus('playing'); };

  return (
    <PixelGameShell title="像素餐厅" tracks={['position']} playing={status === 'playing'} hint="移动手/← →到同色站台，握拳(或稍停)=拿菜；端到想要它的客人处，握拳=上菜。耐心越高小费越多，连击 x2">
      <View style={StyleSheet.absoluteFill}><PixelCanvas width={PIX_W} height={PIX_H} onFrame={draw} /></View>
      <View style={styles.hud} pointerEvents="none">
        <PixelText bold color={palette.gold} size={16}>营业额 {hud.score}</PixelText>
        {hud.combo >= 2 ? <PixelText bold color={palette.red} size={13}>连击 x{hud.combo >= 3 ? 2 : 1}</PixelText> : <View />}
        <PixelText color={palette.muted} size={13}>{hud.sec}s</PixelText>
      </View>
      <OutputOverlay />
      {status !== 'playing' ? (
        <View style={styles.center} pointerEvents="box-none">
          {status === 'intro'
            ? <StartCard title="像素餐厅" desc="当招财小馆跑堂！先到同色站台拿菜，再端给想要它的客人。耐心越高小费越多，连续上菜连击翻倍。90 秒冲营业额。" onStart={start} />
            : <CatResult title="生意兴隆" score={stateRef.current.score} detail={`上菜 ${stateRef.current.served} · 跑单 ${stateRef.current.missed}`} onReplay={start} onExit={goBack} mood="happy" />}
        </View>
      ) : null}
    </PixelGameShell>
  );
}

function render(ctx: CanvasRenderingContext2D, s: DinerState, fx: Fx) {
  ctx.fillStyle = palette.bg; ctx.fillRect(0, 0, PIX_W, PIX_H);
  const [shx, shy] = fx.shakeXY();
  ctx.save();
  ctx.translate(shx, shy);

  // seats / customers (top)
  for (let i = 0; i < SEATS; i++) {
    const c = s.customers[i];
    const x = STATION_X[i];
    if (!c) continue;
    const ratio = Math.max(0, c.patience / c.maxPatience);
    // want bubble (dish color)
    px(ctx, palette.ink, x - 8, 8, 16, 14);
    px(ctx, MENU[c.dish].color, x - 7, 9, 14, 12);
    // customer body, mood by patience
    px(ctx, palette.ink, x - 10, 26, 20, 22);
    px(ctx, ratio > 0.4 ? palette.blue : palette.redDeep, x - 9, 27, 18, 20);
    // eyes (worried when low)
    px(ctx, palette.cream, x - 5, 33, 3, ratio > 0.4 ? 3 : 2);
    px(ctx, palette.cream, x + 2, 33, 3, ratio > 0.4 ? 3 : 2);
    // patience bar
    px(ctx, palette.line, x - 10, 50, 20, 3);
    px(ctx, ratio > 0.4 ? palette.green : palette.red, x - 10, 50, Math.round(20 * ratio), 3);
  }

  // counter + stations (mid)
  px(ctx, palette.panel, 14, 84, 212, 16);
  px(ctx, palette.goldDeep, 14, 84, 212, 2);
  STATION_X.forEach((sx, i) => {
    px(ctx, palette.ink, sx - 16, 82, 32, 14);
    px(ctx, MENU[i].color, sx - 15, 83, 30, 11);
    px(ctx, palette.cream, sx - 14, 86, 5, 5); // dish stub
  });

  // tray cat (bottom) + carried dish
  const tx = Math.round(s.trayX);
  px(ctx, palette.cream, tx - 12, 116, 24, 4);
  drawSprite(ctx, CAT, tx - 7, 102, 1);
  if (s.carrying !== null) {
    px(ctx, palette.ink, tx - 6, 92, 12, 12);
    px(ctx, MENU[s.carrying].color, tx - 5, 93, 10, 10);
  }

  fx.drawParticles(ctx);
  ctx.restore();
  fx.drawUi(ctx, PIX_W, PIX_H);
}

const styles = StyleSheet.create({
  hud: { position: 'absolute', top: 8, left: 12, right: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  center: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});
