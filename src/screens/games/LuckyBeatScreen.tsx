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
import { beatGrade, createBeatState, feverActive, isVisible, judgeBeat, noteScreenY, stepBeat, type BeatState, type Lane } from '@/games/luckyBeat/logic';
import { useKeyboardSource } from '@/input/sources/KeyboardSource';
import { useGesture } from '@/input/useInput';
import type { Gesture } from '@/input/types';
import { useOutput } from '@/output/useOutput';
import { useStore } from '@/state/store';
import { lerp } from '@/utils/math';

const DURATION = 40;
const JUDGE_Y = 104;
const TOP_Y = 8;
const LANES: Lane[] = ['L', 'B', 'R'];
const LANE_X: Record<Lane, number> = { L: 80, B: 120, R: 160 };
const LANE_COLOR: Record<Lane, string> = { L: palette.red, B: palette.gold, R: palette.blue };
const GESTURE_LANE: Partial<Record<Gesture, Lane>> = { armL: 'L', armR: 'R', armBoth: 'B', squat: 'B' };

export function LuckyBeatScreen() {
  const stateRef = useRef<BeatState>(createBeatState(DURATION));
  const runningRef = useRef(false);
  const fxRef = useRef(new Fx());
  const raise = useRef({ l: 0, r: 0 });
  const laneFlash = useRef<Record<Lane, number>>({ L: 0, B: 0, R: 0 });
  const [status, setStatus] = useState<'intro' | 'playing' | 'over'>('intro');
  const [hud, setHud] = useState({ score: 0, combo: 0, fever: 0 });
  const out = useOutput();
  const goBack = useStore((s) => s.goBack);
  const addScore = useStore((s) => s.addScore);
  useKeyboardSource(true);

  const onGesture = useCallback((g: Gesture) => {
    if (g === 'armL' || g === 'armBoth') raise.current.l = 1;
    if (g === 'armR' || g === 'armBoth') raise.current.r = 1;
    if (!runningRef.current) return;
    const lane = GESTURE_LANE[g];
    if (!lane) return;
    const fx = fxRef.current;
    const j = judgeBeat(stateRef.current, lane);
    if (j) {
      laneFlash.current[lane] = 0.22;
      const txt = j === 'perfect' ? '完美!' : '好';
      fx.pop(LANE_X[lane], JUDGE_Y - 10, txt, j === 'perfect' ? palette.gold : palette.green);
      fx.burst(LANE_X[lane], JUDGE_Y, LANE_COLOR[lane], j === 'perfect' ? 10 : 6);
      if (j === 'perfect') { fx.flash(palette.gold, 0.12); out.sound('perfect'); }
      const c = stateRef.current.combo;
      if (c > 0 && c % 10 === 0) { out.bubble(6); out.scent('rose'); out.servo('shake'); }
    } else {
      fx.pop(LANE_X[lane], JUDGE_Y - 10, 'Miss', palette.muted);
    }
  }, [out]);
  useGesture(onGesture);

  const draw = useCallback((ctx: CanvasRenderingContext2D, dt: number) => {
    const s = stateRef.current;
    const fx = fxRef.current;
    if (runningRef.current && s.status === 'playing') {
      const missed = stepBeat(s, dt);
      if (missed) { fx.shake(3); }
      if (hud.score !== s.score || hud.combo !== s.combo || Math.abs(hud.fever - s.fever) > 0.05) setHud({ score: s.score, combo: s.combo, fever: s.fever });
      // fever auto-celebration
      if (feverActive(s) && Math.random() < dt * 2) out.bubble(3, 'rose');
      if ((s.status as string) === 'over') {
        runningRef.current = false;
        addScore({ game: 'luckyBeat', name: '玩家', score: s.score });
        out.reward(`评级 ${beatGrade(s)}`, `得分 ${s.score}`); out.bubble(10); out.scent('rose');
        setStatus('over');
      }
    }
    raise.current.l = Math.max(0, raise.current.l - dt * 3);
    raise.current.r = Math.max(0, raise.current.r - dt * 3);
    for (const ln of LANES) laneFlash.current[ln] = Math.max(0, laneFlash.current[ln] - dt);
    fx.update(dt);
    render(ctx, s, fx, raise.current, laneFlash.current);
  }, [out, addScore, hud.score, hud.combo, hud.fever]);

  const start = () => { stateRef.current = createBeatState(DURATION); fxRef.current = new Fx(); setHud({ score: 0, combo: 0, fever: 0 }); runningRef.current = true; setStatus('playing'); };

  return (
    <PixelGameShell title="招财舞" tracks={['pose']} playing={status === 'playing'} hint="跟节拍做姿态：Q 左臂 · E 右臂 · W 双臂，连击攒满进入 FEVER 双倍！">
      <View style={StyleSheet.absoluteFill}><PixelCanvas width={PIX_W} height={PIX_H} onFrame={draw} /></View>
      <View style={styles.hud} pointerEvents="none">
        <PixelText bold color={palette.gold} size={16}>得分 {hud.score}</PixelText>
        {hud.combo >= 2 ? <PixelText bold color={hud.fever >= 0.8 ? palette.gold : palette.red} size={14}>{hud.fever >= 0.8 ? 'FEVER ' : ''}连击 x{hud.combo}</PixelText> : <View />}
      </View>
      {/* fever gauge */}
      <View style={styles.fever} pointerEvents="none">
        <View style={{ width: `${Math.round(hud.fever * 100)}%`, height: '100%', backgroundColor: hud.fever >= 0.8 ? palette.gold : palette.purple }} />
      </View>
      <OutputOverlay />
      {status !== 'playing' ? (
        <View style={styles.center} pointerEvents="box-none">
          {status === 'intro'
            ? <StartCard title="招财舞" desc="招财符落到判定线时做对应姿态：左臂/右臂/双臂。连击攒满 FEVER 槽，进入双倍得分！" onStart={start} />
            : <CatResult title={`评级 ${beatGrade(stateRef.current)}`} score={stateRef.current.score} detail={`连击 ${stateRef.current.maxCombo}`} onReplay={start} onExit={goBack} mood="cool" />}
        </View>
      ) : null}
    </PixelGameShell>
  );
}

function render(ctx: CanvasRenderingContext2D, s: BeatState, fx: Fx, raise: { l: number; r: number }, flash: Record<Lane, number>) {
  const fever = feverActive(s);
  const pulse = 0.5 + 0.5 * Math.abs(Math.sin(s.songTime * Math.PI * 2)); // ~beat
  ctx.fillStyle = palette.bg; ctx.fillRect(0, 0, PIX_W, PIX_H);
  if (fever) { ctx.globalAlpha = 0.10 + pulse * 0.08; ctx.fillStyle = palette.gold; ctx.fillRect(0, 0, PIX_W, PIX_H); ctx.globalAlpha = 1; }

  const [shx, shy] = fx.shakeXY();
  ctx.save();
  ctx.translate(shx, shy);

  // lane guides (flash on hit)
  for (const ln of LANES) {
    ctx.globalAlpha = flash[ln] > 0 ? 0.9 : 1;
    px(ctx, flash[ln] > 0 ? LANE_COLOR[ln] : palette.panel, LANE_X[ln] - 12, TOP_Y, 24, JUDGE_Y - TOP_Y);
    ctx.globalAlpha = 1;
  }
  // judge line (glows with beat / fever)
  px(ctx, fever ? palette.gold : palette.cream, 60, JUDGE_Y - (pulse > 0.8 ? 1 : 0), 120, 2 + (pulse > 0.8 ? 1 : 0));

  // notes
  for (const n of s.notes) {
    if (n.judged || !isVisible(n, s.songTime)) continue;
    const y = noteScreenY(n, s.songTime, JUDGE_Y, TOP_Y);
    px(ctx, palette.ink, LANE_X[n.lane] - 12, Math.round(y) - 5, 24, 11);
    px(ctx, LANE_COLOR[n.lane], LANE_X[n.lane] - 11, Math.round(y) - 4, 22, 9);
  }

  // dancing cat (bobs on beat; bigger in fever)
  const cx = 120;
  const bob = Math.round(pulse * 2);
  drawSprite(ctx, CAT, cx - 7, 120 - bob, 1);
  px(ctx, palette.gold, cx - 13, Math.round(lerp(128, 110, raise.l)) - bob, 4, 4);
  px(ctx, palette.gold, cx + 9, Math.round(lerp(128, 110, raise.r)) - bob, 4, 4);

  fx.drawParticles(ctx);
  ctx.restore();
  fx.drawUi(ctx, PIX_W, PIX_H);
}

const styles = StyleSheet.create({
  hud: { position: 'absolute', top: 8, left: 12, right: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  fever: { position: 'absolute', top: 30, left: 12, right: 12, height: 6, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 3, overflow: 'hidden' },
  center: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});
