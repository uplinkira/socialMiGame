// Recognized speech phrases fan out to subscribers (gesture-mapper + navigator).
class VoiceBus {
  private listeners = new Set<(text: string) => void>();
  subscribe(cb: (text: string) => void): () => void {
    this.listeners.add(cb);
    return () => { this.listeners.delete(cb); };
  }
  emit(text: string): void {
    const t = text.trim();
    if (t) this.listeners.forEach((l) => l(t));
  }
}
export const voiceBus = new VoiceBus();
