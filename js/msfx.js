// ---------- 音效：每個挑戰自己的合成音效（不用音檔）----------
let AC = null, MG = null;
export function ac() {
  if (!AC) { try { const C = window.AudioContext || window.webkitAudioContext; AC = new C(); MG = AC.createGain(); MG.gain.value = 0.7; MG.connect(AC.destination); } catch (e) { AC = null; } }
  if (AC && AC.state === 'suspended') AC.resume(); return AC;
}
export const muted = () => { try { return !!(window.SND && window.SND.muted && window.SND.muted()); } catch (e) { return false; } };
export function tone(type, f, t, dur, vol, f2) {
  if (muted()) return; const c = ac(); if (!c) return; const T = c.currentTime + t, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, T); if (f2) o.frequency.exponentialRampToValueAtTime(f2, T + dur);
  g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(vol, T + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, T + dur);
  o.connect(g); g.connect(MG); o.start(T); o.stop(T + dur + 0.05);
}
let NB = null;
export function noise(t, dur, vol, type, f, f2) {
  if (muted()) return; const c = ac(); if (!c) return;
  if (!NB) { NB = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const T = c.currentTime + t, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
  s.buffer = NB; s.loop = true; fl.type = type; fl.frequency.setValueAtTime(f, T); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, T + dur);
  g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(vol, T + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, T + dur);
  s.connect(fl); fl.connect(g); g.connect(MG); s.start(T, Math.random()); s.stop(T + dur + 0.05);
}
export const S = {
  paper() { noise(0, 0.09, 0.14, 'bandpass', 3000); tone('triangle', 660, 0, 0.09, 0.07, 990); },
  splash() { noise(0, 0.3, 0.22, 'lowpass', 900, 300); tone('sawtooth', 180, 0, 0.22, 0.08, 80); },
  thud() { tone('sine', 140, 0, 0.12, 0.22, 60); },
  coin() { tone('square', 1319, 0, 0.06, 0.05); tone('square', 1976, 0.05, 0.14, 0.05); },
  coinBig() { [1047, 1319, 1568, 2093].forEach((f, i) => tone('square', f, i * 0.06, 0.14, 0.05)); },
  whoosh() { noise(0, 0.16, 0.1, 'bandpass', 800, 2400); },
  crash() { noise(0, 0.38, 0.3, 'lowpass', 1200, 200); tone('sawtooth', 110, 0, 0.3, 0.15, 40); },
  win() { [660, 880, 1320].forEach((f, i) => tone('triangle', f, i * 0.07, 0.16, 0.09)); },
  lose() { tone('sawtooth', 300, 0, 0.35, 0.1, 120); },
  reveal() { tone('square', 520, 0, 0.05, 0.05); },
  ball() { tone('sine', 900, 0, 0.06, 0.14, 500); tone('triangle', 1568, 0.08, 0.45, 0.08); tone('triangle', 2093, 0.1, 0.35, 0.05); },
  stamp() { tone('sine', 200, 0, 0.1, 0.25, 90); noise(0, 0.05, 0.1, 'bandpass', 1500); },
  buzz() { tone('square', 130, 0, 0.25, 0.1); },
  fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, i * 0.11, 0.3, 0.1)); [523, 659, 784].forEach((f) => tone('sine', f, 0.5, 0.7, 0.06)); },
  sad() { [392, 349, 311, 262].forEach((f, i) => tone('triangle', f, i * 0.18, 0.4, 0.09)); },
  glassUp() { tone('sine', 2400, 0, 0.2, 0.04, 2800); },
  clink() { tone('sine', 3136, 0, 0.5, 0.07); tone('sine', 4186, 0.01, 0.4, 0.05); },
  munch() { noise(0, 0.06, 0.12, 'bandpass', 1800); noise(0.12, 0.06, 0.12, 'bandpass', 1500); },
  tick() { tone('square', 880, 0, 0.05, 0.05); },
};
export function engineStart() {   // 賽車引擎聲：低頻鋸齒波，速度越快音越高
  const c = ac(); if (!c || muted()) return { set() {}, stop() {} };
  const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = 60; g.gain.value = 0.035; o.connect(g); g.connect(MG); o.start();
  return { set(sp) { try { o.frequency.setTargetAtTime(52 + sp * 45, c.currentTime, 0.1); } catch (e) {} }, stop() { try { o.stop(); } catch (e) {} } };
}
// 小遊戲共用：連擊越高音越高、倒數、快門
S.combo = (n) => { const f = 523 * Math.pow(2, Math.min(14, n) / 12); tone('triangle', f, 0, 0.12, 0.1); tone('sine', f * 2, 0.02, 0.16, 0.05); };
S.count = () => tone('square', 440, 0, 0.12, 0.06);
S.go = () => { tone('square', 880, 0, 0.3, 0.07); tone('triangle', 1319, 0.02, 0.35, 0.06); };
S.shutter = () => { noise(0, 0.05, 0.3, 'highpass', 2500); noise(0.09, 0.08, 0.22, 'highpass', 1800); };
S.boost = () => { noise(0, 0.6, 0.18, 'bandpass', 500, 3500); tone('sawtooth', 220, 0, 0.5, 0.06, 880); };
S.throw = () => noise(0, 0.12, 0.05, 'bandpass', 1400, 700);
S.drum = () => { tone('sine', 170, 0, 0.13, 0.2, 80); };
S.slam = () => { tone('sine', 120, 0, 0.2, 0.3, 45); noise(0, 0.12, 0.16, 'lowpass', 1500, 400); };
