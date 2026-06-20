import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import { inputBus } from '@/input/bus';
import type { Gesture } from '@/input/types';
import type { InputTrack as MetaTrack } from '@/games/registry';
import { palette } from '@/theme/palette';
import { PixelText } from '@/components/pixel/PixelText';
import { PixelButton } from '@/components/pixel/PixelButton';
import { SliderBar } from '@/components/common/SliderBar';

// On-screen simulator for体感/语音/手势/表情 — lets every game be demoed on a
// computer with no camera (dev plan §5, the "电脑演示命门").
export function DevControls({ tracks }: { tracks: MetaTrack[] }) {
  const [x, setX] = useState(0.5);

  return (
    <View style={{ gap: 10 }}>
      <PixelText color={palette.muted} size={11}>模拟输入 · DevPanel</PixelText>

      {tracks.includes('position') && (
        <View>
          <PixelText color={palette.cream} size={12}>体感位置 (← → / 拖动)</PixelText>
          <SliderBar value={x} onChange={(v) => { setX(v); inputBus.setAxis(v); }} />
        </View>
      )}

      {tracks.includes('gesture') && (
        <Row label="手势 (J 石头 / K 布 / L 剪刀)">
          <G g="rock" label="石头" />
          <G g="paper" label="布" />
          <G g="scissors" label="剪刀" />
        </Row>
      )}

      {tracks.includes('pose') && (
        <Row label="体感姿态 (Q E W S)">
          <G g="armL" label="左臂" />
          <G g="armR" label="右臂" />
          <G g="armBoth" label="双臂" />
          <G g="squat" label="蹲" />
        </Row>
      )}

      {tracks.includes('expression') && (
        <Row label="表情">
          <G g="happy" label="笑" />
          <G g="surprised" label="惊" />
          <G g="pout" label="嘟" />
          <G g="angry" label="怒" />
        </Row>
      )}

      {tracks.includes('voice') && <VoiceButton />}
    </View>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View>
      <PixelText color={palette.cream} size={12}>{label}</PixelText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>{children}</View>
    </View>
  );
}

function G({ g, label }: { g: Gesture; label: string }) {
  return <PixelButton small color={palette.panelLight} textColor={palette.cream} label={label} onPress={() => inputBus.emitGesture(g)} />;
}

// Hold to ramp voice level (吹气/喊声). Release to fall back to 0.
function VoiceButton() {
  const raf = useRef(0);
  const lvl = useRef(0);
  const dir = useRef(0);
  const loop = () => {
    lvl.current = Math.max(0, Math.min(1, lvl.current + dir.current * 0.06));
    inputBus.setVoiceLevel(lvl.current);
    raf.current = requestAnimationFrame(loop);
  };
  const start = () => { dir.current = 1; cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(loop); };
  const stop = () => { dir.current = -1; setTimeout(() => cancelAnimationFrame(raf.current), 600); };
  return (
    <View>
      <PixelText color={palette.cream} size={12}>语音/吹气 (按住)</PixelText>
      <View
        style={{ marginTop: 6 }}
        onResponderRelease={stop}
        onStartShouldSetResponder={() => { start(); return true; }}
      >
        <PixelButton color={palette.blue} textColor={palette.white} label="按住发声" onPress={() => {}} />
      </View>
    </View>
  );
}
