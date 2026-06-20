//哈气咪 output vocabulary. Games emit these; a sink renders them.
// Today: UiEffectSink (on-screen animation). Future: HardwareBridgeSink → CatClaw
// servo.py / bubble_ctl.py / fog.py (see dev plan §8). Game code never changes.

export type OutputCommand =
  | { kind: 'bubble'; count?: number; scent?: string }
  | { kind: 'scent'; scent?: string }
  | { kind: 'servo'; move?: 'wave' | 'shake' }
  | { kind: 'reward'; title: string; sub?: string }
  | { kind: 'sound'; name: string }
  | { kind: 'shake' };

export type OutputKind = OutputCommand['kind'];
