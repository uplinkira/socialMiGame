import React, { useEffect, useRef, useState } from 'react';
import { Pressable, TextInput, useWindowDimensions, View } from 'react-native';
import { palette } from '@/theme/palette';
import { PixelText } from '@/components/pixel/PixelText';
import { PixelPanel } from '@/components/pixel/PixelPanel';
import { PixelButton } from '@/components/pixel/PixelButton';
import { CatScreen } from '@/components/cat/CatScreen';
import { DwellButton } from '@/components/common/DwellButton';
import { useGesture } from '@/input/useInput';
import { useCameraMode } from '@/input/cameraMode';
import { voiceBus } from '@/input/voiceBus';
import type { Gesture } from '@/input/types';
import { useStore } from '@/state/store';

type View_ = 'menu' | 'teach' | 'score' | 'host' | 'dice';
// generic host phases (no game-specific scripted lines, avoids 侵权风险)
const PHASES = ['准备', '发身份', '轮流发言', '自由讨论', '投票', '结算'];
const NARRATION: Record<string, string> = {
  准备: '各就各位，我来当主持，规则我记好了。',
  发身份: '身份已秘密分配，我严守秘密、绝不泄露。',
  轮流发言: '请按顺序发言，我来计时与记录。',
  自由讨论: '自由讨论时间，我维持秩序。',
  投票: '开始投票，我统计票数。',
  结算: '本局结束，我公布结果！',
};

export function TabletopBuddyScreen() {
  const goBack = useStore((s) => s.goBack);
  const [view, setView] = useState<View_>('menu');
  useCameraMode('menu');

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <Pressable onPress={() => (view === 'menu' ? goBack() : setView('menu'))} hitSlop={12}>
          <PixelText color={palette.gold} size={15}>‹ 返回</PixelText>
        </Pressable>
        <PixelText bold color={palette.cream} size={18}>桌游搭子</PixelText>
        <View style={{ width: 60 }} />
      </View>

      <View style={{ flex: 1 }}>
        {view === 'menu' && <Menu onPick={setView} />}
        {view === 'teach' && <Teach />}
        {view === 'score' && <Scorekeeper />}
        {view === 'host' && <Host />}
        {view === 'dice' && <Dice />}
      </View>
    </View>
  );
}

function Menu({ onPick }: { onPick: (v: View_) => void }) {
  return (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
      <CatScreen width={300} mood="cool" />
      <View style={{ width: 320, gap: 12 }}>
        <TBtn label="教会客咪规则" onPress={() => onPick('teach')} primary />
        <TBtn label="当计分 / 计时官" onPress={() => onPick('score')} />
        <TBtn label="当主持" onPress={() => onPick('host')} />
        <TBtn label="投骰子（大屏）" onPress={() => onPick('dice')} />
      </View>
    </View>
  );
}

function Teach() {
  const [text, setText] = useState('');
  const [heard, setHeard] = useState('');
  const [learned, setLearned] = useState<string | null>(null);

  // live speech recognition while teaching the rules
  useEffect(() => voiceBus.subscribe((t) => setHeard((h) => (h + ' ' + t).trim().slice(-280))), []);

  const content = `${text} ${heard}`.trim();
  const learn = () => setLearned(content);

  return (
    <View style={{ flex: 1, flexDirection: 'row', gap: 16 }}>
      {/* left: speak or type */}
      <View style={{ flex: 1, gap: 10 }}>
        <PixelText color={palette.cream} size={14}>对会客咪说出规则（实时识别），或在下面打字：</PixelText>
        <PixelPanel color={palette.panel} style={{ minHeight: 70, gap: 4 }}>
          <PixelText color={palette.muted} size={11}>实时语音</PixelText>
          <PixelText color={palette.cream} size={14}>{heard || '（说话试试…）'}</PixelText>
        </PixelPanel>
        <TextInput
          value={text}
          onChangeText={setText}
          multiline
          placeholder="也可打字：例 5 人玩，每轮每人描述一个词，然后投票…"
          placeholderTextColor={palette.muted}
          style={{ minHeight: 70, backgroundColor: palette.panel, color: palette.cream, borderColor: palette.line, borderWidth: 2, borderRadius: 8, padding: 10, fontFamily: 'monospace' }}
        />
        <DwellButton onSelect={learn} style={{ alignSelf: 'flex-start', backgroundColor: palette.gold, borderColor: palette.ink, borderWidth: 2, borderRadius: 8, paddingVertical: 10, paddingHorizontal: 24, overflow: 'hidden' }} focusStyle={{ borderColor: palette.white }}>
          <PixelText bold color={palette.ink} size={16}>学会了</PixelText>
        </DwellButton>
      </View>
      {/* right: learned rule card (kept) */}
      <PixelPanel color={palette.panelLight} style={{ flex: 1, gap: 8 }}>
        {learned != null ? (
          <>
            <PixelText bold color={palette.gold} size={15}>咪已经大概学会规则，可以临时补位啦：</PixelText>
            <PixelText color={palette.cream} size={13}>{learned || '（再多讲讲规则～）'}</PixelText>
          </>
        ) : (
          <PixelText color={palette.muted} size={13}>讲完规则后点"学会了"，会客咪就记下这张规则卡。</PixelText>
        )}
      </PixelPanel>
    </View>
  );
}

function Scorekeeper() {
  const [players, setPlayers] = useState<{ name: string; score: number }[]>([
    { name: '玩家1', score: 0 }, { name: '玩家2', score: 0 }, { name: '玩家3', score: 0 },
  ]);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const t = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => {
    if (running) t.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t.current);
  }, [running]);

  const bump = (i: number, d: number) => setPlayers((p) => p.map((pl, j) => (j === i ? { ...pl, score: pl.score + d } : pl)));

  return (
    <View style={{ gap: 12 }}>
      <PixelPanel style={{ alignItems: 'center', gap: 6 }}>
        <PixelText bold color={palette.gold} size={30}>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</PixelText>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <PixelButton small label={running ? '暂停' : '计时'} onPress={() => setRunning((r) => !r)} />
          <PixelButton small color={palette.panelLight} textColor={palette.cream} label="归零" onPress={() => { setRunning(false); setSeconds(0); }} />
        </View>
      </PixelPanel>
      {players.map((p, i) => (
        <PixelPanel key={i} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <PixelText color={palette.cream} size={15}>{p.name}</PixelText>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <PixelButton small color={palette.panelLight} textColor={palette.cream} label="−" onPress={() => bump(i, -1)} />
            <PixelText bold color={palette.gold} size={18}>{p.score}</PixelText>
            <PixelButton small label="＋" onPress={() => bump(i, 1)} />
          </View>
        </PixelPanel>
      ))}
      <PixelButton small color={palette.panelLight} textColor={palette.cream} label="+ 加一位玩家" onPress={() => setPlayers((p) => [...p, { name: `玩家${p.length + 1}`, score: 0 }])} />
    </View>
  );
}

function Host() {
  const [n, setN] = useState(5);
  const [dealt, setDealt] = useState(false);
  const [phase, setPhase] = useState(0);
  const cur = PHASES[phase];
  return (
    <View style={{ gap: 12, alignItems: 'center' }}>
      <CatScreen width={200} mood={cur === '结算' ? 'win' : 'hmm'} />
      <PixelPanel style={{ width: '100%', gap: 6 }}>
        <PixelText bold color={palette.gold} size={16}>当前阶段：{cur}</PixelText>
        <PixelText color={palette.cream} size={13}>{NARRATION[cur]}</PixelText>
      </PixelPanel>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <PixelText color={palette.cream} size={13}>人数</PixelText>
        <PixelButton small color={palette.panelLight} textColor={palette.cream} label="−" onPress={() => setN((v) => Math.max(3, v - 1))} />
        <PixelText bold color={palette.gold} size={16}>{n}</PixelText>
        <PixelButton small label="＋" onPress={() => setN((v) => Math.min(12, v + 1))} />
      </View>

      {!dealt ? (
        <PixelButton wide label="发身份（保密）" onPress={() => { setDealt(true); setPhase(0); }} />
      ) : (
        <>
          <PixelText color={palette.green} size={12}>已给 {n} 人秘密发好身份 · 我严守秘密不泄露</PixelText>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <PixelButton label="下一阶段 ▶" onPress={() => setPhase((p) => Math.min(PHASES.length - 1, p + 1))} />
            <PixelButton color={palette.panelLight} textColor={palette.cream} label="重开" onPress={() => { setDealt(false); setPhase(0); }} />
          </View>
        </>
      )}
    </View>
  );
}

function TBtn({ label, onPress, primary }: { label: string; onPress: () => void; primary?: boolean }) {
  return (
    <DwellButton
      onSelect={onPress}
      style={{ alignSelf: 'stretch', backgroundColor: primary ? palette.gold : palette.panelLight, borderColor: palette.ink, borderWidth: 2, borderRadius: 8, paddingVertical: 12, alignItems: 'center', overflow: 'hidden' }}
      focusStyle={{ borderColor: palette.white }}
    >
      <PixelText bold color={primary ? palette.ink : palette.cream} size={16}>{label}</PixelText>
    </DwellButton>
  );
}

const PIPS: Record<number, [number, number][]> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
};

function BigDie({ size, value, rolling }: { size: number; value: number; rolling: boolean }) {
  const pad = size * 0.18;
  const cell = (size - pad * 2) / 2;
  const pip = size * 0.13;
  return (
    <View style={{ width: size, height: size, backgroundColor: palette.cream, borderColor: palette.ink, borderWidth: Math.max(3, size * 0.025), borderRadius: size * 0.14, transform: [{ rotate: rolling ? '6deg' : '0deg' }] }}>
      {(PIPS[value] ?? []).map(([cx, cy], i) => (
        <View key={i} style={{ position: 'absolute', left: pad + cx * cell - pip / 2, top: pad + cy * cell - pip / 2, width: pip, height: pip, borderRadius: pip / 2, backgroundColor: palette.red }} />
      ))}
    </View>
  );
}

function Dice() {
  const { width, height } = useWindowDimensions();
  const size = Math.min(height * 0.6, width * 0.6, 460);
  const [val, setVal] = useState(1);
  const [rolling, setRolling] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  const roll = () => {
    if (timer.current) return;
    setRolling(true);
    let n = 0;
    timer.current = setInterval(() => {
      setVal(1 + Math.floor(Math.random() * 6));
      if (++n > 13) { clearInterval(timer.current); timer.current = undefined; setRolling(false); }
    }, 70);
  };
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  useGesture((g: Gesture) => { if (g === 'confirm') roll(); });

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <BigDie size={size} value={val} rolling={rolling} />
      <PixelText bold color={palette.gold} size={32}>{rolling ? '...' : `${val} 点`}</PixelText>
      <DwellButton
        onSelect={roll}
        style={{ backgroundColor: palette.gold, borderColor: palette.ink, borderWidth: 2, borderRadius: 8, paddingVertical: 12, paddingHorizontal: 30, overflow: 'hidden' }}
        focusStyle={{ borderColor: palette.white }}
      >
        <PixelText bold color={palette.ink} size={18}>摇骰子</PixelText>
      </DwellButton>
    </View>
  );
}
