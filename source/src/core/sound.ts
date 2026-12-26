/** Cloches et sons doux, entièrement synthétisés : aucun enregistrement extérieur. */
let ctx: AudioContext | null = null;
export const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25]; // do ré mi sol la do
export function bell(freq: number, at = 0, on = true) {
  if (!on) return;
  try {
    ctx ??= new (window.AudioContext || (window as any).webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + at;
    for (const [m, g, d] of [[0.5, 0.25, 2.2], [1, 0.4, 1.8], [2, 0.18, 1.1], [2.4, 0.12, 0.8], [3, 0.08, 0.5]]) {
      const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = freq * m;
      a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g * 0.35, t + 0.008); a.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(a).connect(ctx.destination); o.start(t); o.stop(t + d + 0.05);
    }
  } catch { /* le jeu reste entièrement visuel */ }
}
