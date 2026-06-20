// Normalized input vocabulary. Games consume these — never raw devices.
// Sources (keyboard / dev panel / mic / future webcam-CV) all map into this.

export type Gesture =
  // hand gestures (G3 猜拳, menu)
  | 'rock'
  | 'paper'
  | 'scissors'
  | 'confirm'
  | 'wave'
  // pose actions (G4 招财舞, G7)
  | 'armL'
  | 'armR'
  | 'armBoth'
  | 'squat'
  // expressions (G6) — match the 4 real LED faces (emoji_zhaoqimi)
  | 'happy'
  | 'calm'
  | 'cool'
  | 'hmm';

export type InputSnapshot = {
  x: number; // 0..1 horizontal position (体感位置)
  y: number; // 0..1 vertical position
  voiceLevel: number; // 0..1 麦克风音量 / 吹气强度
  present: boolean; // hand/body visible to camera (for the gesture cursor)
  v: number; // version counter (forces snapshot identity change)
};
