// Tiny synthesized sound effects; no audio files, no network.
let ctx = null;
let muted = false;
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
function tone(freq, dur = 0.12, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}
export const sfx = {
  play: () => tone(520, 0.09, 'triangle', 0.06, 240),
  hit: () => tone(160, 0.14, 'square', 0.05, -90),
  ward: () => tone(340, 0.12, 'sine', 0.06, 120),
  coin: () => { tone(880, 0.08, 'sine', 0.05); setTimeout(() => tone(1320, 0.1, 'sine', 0.05), 70); },
  hurt: () => tone(110, 0.2, 'sawtooth', 0.06, -50),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.07), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.07), i * 170)),
  click: () => tone(700, 0.05, 'sine', 0.04),
};
