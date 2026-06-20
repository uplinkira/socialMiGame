import { useEffect } from 'react';
import { voiceBus } from '../voiceBus';
import { useStore } from '@/state/store';

// Always-on speech recognition via the browser Web Speech API (Chrome). Emits
// recognized phrases to voiceBus. Real device swaps to Whisper/board ASR (same bus).
export function useVoiceCommands() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const setStatus = useStore.getState().setVoiceStatus;
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setStatus('unsupported'); return; }

    const rec = new SR();
    rec.lang = 'zh-CN';
    rec.continuous = true;
    rec.interimResults = false;
    let stopped = false;

    rec.onresult = (e: any) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) voiceBus.emit(String(e.results[i][0].transcript || '').toLowerCase());
      }
    };
    rec.onerror = (e: any) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') setStatus('denied');
    };
    rec.onend = () => { if (!stopped) { try { rec.start(); } catch { /* already started */ } } };

    try { rec.start(); setStatus('on'); } catch { setStatus('off'); }

    return () => { stopped = true; try { rec.stop(); } catch { /* */ } setStatus('off'); };
  }, []);
}
