import { useEffect } from 'react';
import { Platform } from 'react-native';
import { inputBus } from '../bus';

// Web microphone → voiceLevel (0..1) via Web Audio RMS. Used by 吹吹乐 / 大声招财.
// If permission is denied, the DevControls "按住发声" button still drives voiceLevel.
export function useMicVoiceSource(enabled = true) {
  useEffect(() => {
    if (!enabled || Platform.OS !== 'web' || typeof navigator === 'undefined' || !navigator.mediaDevices) {
      return;
    }
    let ctx: AudioContext | null = null;
    let raf = 0;
    let stream: MediaStream | null = null;
    let stopped = false;

    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((s) => {
        if (stopped) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        const AC = window.AudioContext || (window as any).webkitAudioContext;
        ctx = new AC();
        const src = ctx.createMediaStreamSource(s);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        src.connect(analyser);
        const buf = new Uint8Array(analyser.fftSize);

        const tick = () => {
          analyser.getByteTimeDomainData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i++) {
            const v = (buf[i] - 128) / 128;
            sum += v * v;
          }
          const rms = Math.sqrt(sum / buf.length);
          // map rms (~0..0.35) to 0..1 with sensitivity
          inputBus.setVoiceLevel(Math.min(1, rms * 3.2));
          raf = requestAnimationFrame(tick);
        };
        tick();
      })
      .catch(() => {
        // mic denied — silent fallback to DevControls
      });

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
      ctx?.close().catch(() => {});
    };
  }, [enabled]);
}
