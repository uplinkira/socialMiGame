import { useEffect } from 'react';
import { inputBus } from '../bus';
import type { Gesture } from '../types';
import { getCameraMode, type CameraMode } from '../cameraMode';
import { useStore } from '@/state/store';
import { Ema } from '@/utils/math';

const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35';
const WASM = `${CDN}/wasm`;
const M = 'https://storage.googleapis.com/mediapipe-models';
const URLS = {
  gesture: `${M}/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task`,
  pose: `${M}/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task`,
  face: `${M}/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
};
let visionPromise: Promise<any> | null = null;
const loadVision = (): Promise<any> => (visionPromise ??= (new Function('u', 'return import(u)') as (u: string) => Promise<any>)(CDN));

type ModelType = 'gesture' | 'pose' | 'face';
const modelFor = (m: CameraMode): ModelType => (m === 'pose' ? 'pose' : m === 'face' ? 'face' : 'gesture');
const GMAP: Record<string, Gesture> = { Closed_Fist: 'rock', Open_Palm: 'paper', Victory: 'scissors' };

// Always-on camera (mounted once at App root). Reads the current cameraMode and
// feeds the inputBus. The <video>/stream persist; only the model swaps per screen.
export function useGlobalCamera() {
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices) return;
    const setStatus = useStore.getState().setCamStatus;
    let stopped = false;
    let raf = 0;
    let stream: MediaStream | null = null;
    let vision: any = null;
    let detector: any = null;
    let modelType: ModelType | null = null;
    let swapping = false;
    let lastTs = -1;
    let lastG = ''; let lastGAt = 0;
    let lastConfirm = 0;
    let lastFace = ''; let lastFaceAt = 0;
    const armUp = { l: false, r: false };
    const emaX = new Ema(0.45, 0.5);
    const emaY = new Ema(0.45, 0.5);
    const video = document.createElement('video');
    video.autoplay = true; video.muted = true; (video as any).playsInline = true;

    const makeDetector = async (type: ModelType) => {
      const { FilesetResolver, GestureRecognizer, PoseLandmarker, FaceLandmarker } = vision;
      const fs = await FilesetResolver.forVisionTasks(WASM);
      const common = { runningMode: 'VIDEO' as const };
      if (type === 'gesture') return GestureRecognizer.createFromOptions(fs, { baseOptions: { modelAssetPath: URLS.gesture, delegate: 'GPU' }, numHands: 1, ...common });
      if (type === 'pose') return PoseLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: URLS.pose, delegate: 'GPU' }, numPoses: 1, ...common });
      return FaceLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: URLS.face, delegate: 'GPU' }, numFaces: 1, outputFaceBlendshapes: true, ...common });
    };

    const ensureModel = async (type: ModelType) => {
      if (modelType === type || swapping) return;
      swapping = true;
      try {
        const next = await makeDetector(type);
        if (stopped) { next?.close?.(); return; }
        detector?.close?.();
        detector = next; modelType = type;
      } catch { /* keep old */ } finally { swapping = false; }
    };

    const start = async () => {
      setStatus('loading');
      try {
        vision = await loadVision();
        await ensureModel('gesture');
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
        if (stopped) { stream.getTracks().forEach((t) => t.stop()); return; }
        video.srcObject = stream; await video.play();
        setStatus('on');
        raf = requestAnimationFrame(loop);
      } catch { setStatus('denied'); }
    };

    const loop = () => {
      if (stopped) return;
      const mode = getCameraMode();
      ensureModel(modelFor(mode));
      const now = performance.now();
      if (detector && !swapping && video.readyState >= 2 && now > lastTs) {
        lastTs = now;
        try { detect(mode, now); } catch { /* frame error */ }
      }
      raf = requestAnimationFrame(loop);
    };

    const detect = (mode: CameraMode, now: number) => {
      if (modelType === 'gesture') {
        const r = detector.recognizeForVideo(video, now);
        const lm = r.landmarks?.[0];
        if (lm) {
          inputBus.setAxis(emaX.push(1 - lm[9].x), emaY.push(lm[9].y));
          inputBus.setPresence(true);
          const name: string = r.gestures?.[0]?.[0]?.categoryName ?? '';
          if (mode === 'gesture') {
            const g = GMAP[name];
            if (g && (name !== lastG || now - lastGAt > 700)) { lastG = name; lastGAt = now; inputBus.emitGesture(g); }
            else if (!g) lastG = '';
          } else if (name === 'Closed_Fist' && now - lastConfirm > 650) {
            lastConfirm = now; inputBus.emitGesture('confirm');
          }
        } else {
          inputBus.setPresence(false);
        }
      } else if (modelType === 'pose') {
        const lm = detector.detectForVideo(video, now).landmarks?.[0];
        if (lm) {
          inputBus.setPresence(true);
          inputBus.setAxis(emaX.push(1 - (lm[0]?.x ?? 0.5)));
          // hysteresis: raise when clearly above shoulder, reset only when dropped back
          const lDiff = lm[11].y - lm[15].y; // +ve = wrist above shoulder
          const rDiff = lm[12].y - lm[16].y;
          const lUp = armUp.l ? lDiff > 0.02 : lDiff > 0.08;
          const rUp = armUp.r ? rDiff > 0.02 : rDiff > 0.08;
          if (lUp && rUp) { if (!(armUp.l && armUp.r)) inputBus.emitGesture('armBoth'); }
          else if (lUp && !armUp.l) inputBus.emitGesture('armL');
          else if (rUp && !armUp.r) inputBus.emitGesture('armR');
          armUp.l = lUp; armUp.r = rUp;
        } else inputBus.setPresence(false);
      } else {
        const cats = detector.detectForVideo(video, now).faceBlendshapes?.[0]?.categories as Array<{ categoryName: string; score: number }> | undefined;
        if (cats) {
          inputBus.setPresence(true);
          const s = (n: string) => cats.find((c) => c.categoryName === n)?.score ?? 0;
          // map facial blendshapes onto the 4 LED faces
          const scores: [Gesture, number][] = [
            ['happy', (s('mouthSmileLeft') + s('mouthSmileRight')) / 2], // 笑 → 开心
            ['cool', s('mouthPucker')],                                  // 噘/坏笑 → 得意
            ['hmm', (s('browDownLeft') + s('browDownRight')) / 2],       // 皱眉 → 疑惑
          ];
          scores.sort((a, b) => b[1] - a[1]);
          const [exp, val] = scores[0];
          const pick: Gesture = val > 0.38 ? exp : 'calm'; // 中性 → 平静
          if (pick !== lastFace || now - lastFaceAt > 700) { lastFace = pick; lastFaceAt = now; inputBus.emitGesture(pick); }
        } else inputBus.setPresence(false);
      }
    };

    start();
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
      try { detector?.close?.(); } catch { /* */ }
      video.srcObject = null;
      setStatus('off');
    };
  }, []);
}
