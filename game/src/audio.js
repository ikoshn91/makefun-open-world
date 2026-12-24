// Bunyi WebAudio sederhana — dibuat setelah interaksi pertama pemain.
let ctx = null;
export function unlockAudio(){
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, dur, type = 'sine', gain = 0.12, when = 0){
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(ctx.destination); osc.start(t); osc.stop(t + dur);
}
export const sfx = {
  click(){ tone(660, 0.08, 'triangle'); },
  pickup(){ tone(523, 0.12, 'triangle'); tone(784, 0.16, 'triangle', 0.12, 0.09); },
  deliver(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.13, i * 0.1)); },
  splash(){ tone(220, 0.25, 'sine', 0.08); tone(180, 0.3, 'sine', 0.06, 0.08); },
  win(){ [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.14, i * 0.14)); },
};
